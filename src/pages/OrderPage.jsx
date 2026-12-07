import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatRub, formatShortRub, PRODUCTS, PRODUCTS_MAP } from '../data/products';

const FREE_SHIPPING_THRESHOLD = 3500;
const PROMO_CODE = 'KNIGHT2026';

const DELIVERY_OPTIONS = [
  {
    value: 'pickup',
    price: 0,
    name: '🏢 Самовывоз',
    desc: 'Шоурум Дизайн-завод, сегодня',
    priceText: '0 ₽',
    summaryLabel: 'Самовывоз из шоурума'
  },
  {
    value: 'courier',
    price: 350,
    name: '🚚 Курьер по Москве',
    desc: 'До двери за 1–2 дня',
    priceText: '350 ₽',
    summaryLabel: 'Курьер по Москве'
  },
  {
    value: 'express',
    price: 650,
    name: '⚡ Экспресс-доставка',
    desc: 'День-в-день за 3–4 часа',
    priceText: '650 ₽',
    summaryLabel: 'Экспресс-доставка'
  }
];

const ADDONS = [
  {
    value: 'sleeves',
    price: 290,
    label: '🛡️ Премиум протекторы для карт (100 шт., плотные 100 мкм)',
    priceText: '+290 ₽'
  },
  {
    value: 'gift-wrap',
    price: 350,
    label: '🎁 Крафтовая подарочная упаковка с сургучной печатью',
    priceText: '+350 ₽'
  },
  {
    value: 'express-pack',
    price: 190,
    label: '⚡ Приоритетная комплектация заказа вне очереди',
    priceText: '+190 ₽'
  }
];

function formatPhoneMask(rawValue) {
  const digits = rawValue.replace(/\D/g, '');
  if (!digits) return '';
  const startsWithCountry = digits[0] === '7' || digits[0] === '8';
  const rest = startsWithCountry ? digits.slice(1, 11) : digits.slice(0, 10);
  if (rest.length === 0) {
    return digits.length === 1 && !rawValue.includes('(') ? '+7' : '';
  }
  let formatted = `+7 (${rest.slice(0, 3)}`;
  if (rest.length > 3) formatted += `) ${rest.slice(3, 6)}`;
  if (rest.length > 6) formatted += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) formatted += `-${rest.slice(8, 10)}`;
  return formatted;
}

export function OrderPage() {
  const {
    cart,
    addToCart,
    updateCartItemQty,
    removeCartItem,
    clearCart,
    getItemUnitPrice,
    setLastOrder,
    showToast
  } = useShop();

  const [searchParams, setSearchParams] = useSearchParams();
  const processedAddRef = useRef('');
  const formRef = useRef(null);
  const cartStepRef = useRef(null);
  const successRef = useRef(null);

  const [quickProductId, setQuickProductId] = useState(PRODUCTS[0]?.id || 'carcassonne');
  const [quickBundle, setQuickBundle] = useState('standard');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup');
  const [address, setAddress] = useState('');
  const [comment, setComment] = useState('');
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [agreement, setAgreement] = useState(false);

  const [promoInput, setPromoInput] = useState('');
  const [activePromo, setActivePromo] = useState('');
  const [promoStatus, setPromoStatus] = useState({ visible: false, error: false, text: '' });
  const [submittedOrder, setSubmittedOrder] = useState(null);

  useEffect(() => {
    document.title = 'Оформление заказа — Ход конём';
  }, []);

  // Обработка прямого параметра ?add=<id>&bundle=<bundle> (например, из промо-баннера)
  useEffect(() => {
    const addId = searchParams.get('add');
    const addBundle = searchParams.get('bundle') || 'standard';
    if (!addId || !PRODUCTS_MAP[addId]) return;

    const addKey = `${addId}:${addBundle}:${searchParams.toString()}`;
    if (processedAddRef.current === addKey) return;
    processedAddRef.current = addKey;

    addToCart(addId, 1, addBundle);
    const next = new URLSearchParams(searchParams);
    next.delete('add');
    next.delete('bundle');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, addToCart]);

  const selectedQuickProduct = PRODUCTS_MAP[quickProductId] || PRODUCTS[0];

  const {
    itemsSubtotal,
    promoDiscount,
    courierFreeApplied,
    deliveryCost,
    addonsCost,
    grandTotal
  } = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + getItemUnitPrice(item) * Number(item.qty || 1), 0);
    const selectedOption = DELIVERY_OPTIONS.find((opt) => opt.value === deliveryMethod) || DELIVERY_OPTIONS[0];
    let shipping = selectedOption.price;
    const isFreeCourier = deliveryMethod === 'courier' && subtotal >= FREE_SHIPPING_THRESHOLD;
    if (isFreeCourier) shipping = 0;

    const addonsTotal = selectedAddons.reduce((sum, key) => {
      const addon = ADDONS.find((item) => item.value === key);
      return sum + (addon ? addon.price : 0);
    }, 0);

    const discount = activePromo === PROMO_CODE ? Math.round(subtotal * 0.1) : 0;
    const total = cart.length > 0 ? Math.max(0, subtotal - discount + shipping + addonsTotal) : 0;

    return {
      itemsSubtotal: subtotal,
      promoDiscount: discount,
      courierFreeApplied: isFreeCourier,
      deliveryCost: shipping,
      addonsCost: addonsTotal,
      grandTotal: total
    };
  }, [cart, deliveryMethod, selectedAddons, activePromo, getItemUnitPrice]);

  function handleAddonToggle(value) {
    setSelectedAddons((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  }

  function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (code === PROMO_CODE) {
      setActivePromo(PROMO_CODE);
      setPromoStatus({
        visible: true,
        error: false,
        text: 'Промокод KNIGHT2026 активирован: скидка 10% на игры!'
      });
      showToast('Промокод KNIGHT2026 (-10%) успешно применён!');
    } else if (!code) {
      setActivePromo('');
      setPromoStatus({ visible: false, error: false, text: '' });
    } else {
      setActivePromo('');
      setPromoStatus({
        visible: true,
        error: true,
        text: 'Промокод не найден. Попробуйте KNIGHT2026 (-10%).'
      });
    }
  }

  function handleSubmit(e) {
    e.preventDefault();

    if (cart.length === 0) {
      showToast('Выберите хотя бы одну игру перед подтверждением заказа!');
      cartStepRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (formRef.current && !formRef.current.checkValidity()) {
      formRef.current.reportValidity();
      return;
    }

    const orderNumber = `#ХК-${Math.floor(1000 + Math.random() * 9000)}`;
    const itemNames = cart
      .map((it) => {
        const p = PRODUCTS_MAP[it.id];
        return `«${p ? p.title : it.id}» × ${it.qty}`;
      })
      .join(', ');

    const deliveryOption = DELIVERY_OPTIONS.find((opt) => opt.value === deliveryMethod) || DELIVERY_OPTIONS[0];
    const deliveryLabel = deliveryOption.summaryLabel;
    const customerEmail = email.trim() || 'указанный e-mail';

    setLastOrder({
      id: orderNumber,
      status: 'Оформлен',
      details: `${itemNames} • ${formatRub(grandTotal)} (${deliveryLabel})`
    });

    clearCart();
    showToast(`Заказ ${orderNumber} успешно принят!`);
    setSubmittedOrder({
      id: orderNumber,
      itemNames,
      grandTotal,
      deliveryLabel,
      email: customerEmail
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  let deliveryDisplay = '0 руб. (Бесплатно)';
  if (deliveryMethod !== 'pickup') {
    deliveryDisplay = courierFreeApplied
      ? '0 руб. (Бесплатно от 3 500 ₽)'
      : formatRub(deliveryCost);
  }

  let shippingHintText = 'Бесплатная доставка курьером при сумме заказа от 3 500 руб.';
  let shippingHintSuccess = false;
  if (itemsSubtotal > 0) {
    if (deliveryMethod === 'pickup') {
      shippingHintText = 'Выбран бесплатный самовывоз из шоурума. Курьер также бесплатен от 3 500 руб.';
    } else if (itemsSubtotal < FREE_SHIPPING_THRESHOLD) {
      shippingHintText = `Добавьте игр ещё на ${formatRub(FREE_SHIPPING_THRESHOLD - itemsSubtotal)} для бесплатной курьерской доставки.`;
    } else {
      shippingHintText = 'Бесплатная доставка курьером по Москве активирована!';
      shippingHintSuccess = true;
    }
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Заявка</span>
      </nav>

      <section className="section">
        <h1>Оформление заявки</h1>
        <p>
          Заполните контактные данные для подтверждения доставки. Менеджер службы заботы свяжется с вами в течение 15 минут для подтверждения брони и удобного интервала приезда курьера.
        </p>

        <div className="order-checkout-layout">
          {submittedOrder && (
            <div
              ref={successRef}
              id="order-page-success"
              className="newsletter-card"
              style={{ gridColumn: '1 / -1', marginBottom: 24, borderColor: 'var(--color-success)', backgroundColor: '#1a2215' }}
            >
              <div>
                <h3 id="order-success-title" style={{ color: '#6ee7b7', marginTop: 0, fontSize: 20 }}>
                  Заказ {submittedOrder.id} успешно принят!
                </h3>
                <p id="order-success-details" style={{ margin: '0 0 8px', color: '#d1fae5', fontSize: 15 }}>
                  Состав: {submittedOrder.itemNames}. Итого к оплате: {formatRub(submittedOrder.grandTotal)} ({submittedOrder.deliveryLabel}). Чек отправлен на {submittedOrder.email}.
                </p>
              </div>
              <Link className="button button--primary" to="/catalog" style={{ justifySelf: 'start' }}>
                Вернуться в каталог
              </Link>
            </div>
          )}

          {!submittedOrder && (
            <form ref={formRef} className="order-form order-form--page" onSubmit={handleSubmit}>
              {/* Шаг 1: Состав заказа и выбор товаров */}
              <section ref={cartStepRef} className="checkout-step" id="checkout-cart-step" aria-labelledby="step-cart-title">
                <div className="checkout-step__header">
                  <span className="checkout-step__number">1</span>
                  <h2 className="checkout-step__title" id="step-cart-title">Выбранные игры в заказе</h2>
                </div>

                {cart.length > 0 ? (
                  <div className="checkout-cart-list" id="checkout-cart-list">
                    {cart.map((item, idx) => {
                      const product = PRODUCTS_MAP[item.id];
                      if (!product) return null;
                      const unitPrice = getItemUnitPrice(item);
                      const lineTotal = unitPrice * item.qty;
                      const editionText =
                        item.bundle === 'extended'
                          ? product.extendedName || 'Расширенное издание'
                          : 'Базовое издание';

                      return (
                        <div key={`${item.id}-${item.bundle}`} className="checkout-cart-item" data-index={idx}>
                          <img
                            className="checkout-cart-item__thumb"
                            src={product.image}
                            alt={product.title}
                            width="56"
                            height="56"
                          />
                          <div className="checkout-cart-item__info">
                            <Link className="checkout-cart-item__title" to={`/product/${product.id}`}>
                              {product.title}
                            </Link>
                            <div className="checkout-cart-item__meta">
                              {editionText} · {formatRub(unitPrice)} / шт.
                            </div>
                          </div>
                          <div className="checkout-cart-item__controls">
                            <div className="checkout-cart-qty" role="group" aria-label={`Количество ${product.title}`}>
                              <button
                                type="button"
                                className="checkout-cart-qty__btn"
                                aria-label="Уменьшить количество"
                                onClick={() => updateCartItemQty(idx, -1)}
                              >
                                −
                              </button>
                              <span className="checkout-cart-qty__val">{item.qty}</span>
                              <button
                                type="button"
                                className="checkout-cart-qty__btn"
                                aria-label="Увеличить количество"
                                onClick={() => updateCartItemQty(idx, 1)}
                              >
                                +
                              </button>
                            </div>
                            <span className="checkout-cart-item__total">{formatRub(lineTotal)}</span>
                            <button
                              type="button"
                              className="checkout-cart-remove"
                              aria-label={`Удалить ${product.title} из заказа`}
                              title="Удалить"
                              onClick={() => removeCartItem(idx)}
                            >
                              ×
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="checkout-cart-empty" id="checkout-cart-empty">
                    <p style={{ margin: '0 0 10px' }}>
                      Корзина пока пуста. Выберите игру ниже или перейдите в{' '}
                      <Link to="/catalog">каталог игр</Link>.
                    </p>
                  </div>
                )}

                <div className="checkout-quick-add">
                  <label className="order-form__label" htmlFor="quick-add-product">
                    Добавить игру в заказ
                  </label>
                  <div className="checkout-quick-add__row">
                    <select
                      className="order-form__select checkout-quick-add__select"
                      id="quick-add-product"
                      aria-label="Выберите настольную игру"
                      value={quickProductId}
                      onChange={(e) => setQuickProductId(e.target.value)}
                    >
                      {PRODUCTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} — {formatRub(p.price)}
                        </option>
                      ))}
                    </select>
                    <select
                      className="order-form__select checkout-quick-add__bundle"
                      id="quick-add-bundle"
                      aria-label="Выберите комплектацию"
                      value={quickBundle}
                      onChange={(e) => setQuickBundle(e.target.value)}
                    >
                      <option value="standard">
                        Базовое • {formatShortRub(selectedQuickProduct?.price || 0)}
                      </option>
                      <option value="extended">
                        С доп. (+{formatShortRub(selectedQuickProduct?.extendedAdd || 0)})
                      </option>
                    </select>
                    <button
                      className="button button--primary checkout-quick-add__btn"
                      type="button"
                      id="quick-add-btn"
                      onClick={() => addToCart(quickProductId, 1, quickBundle)}
                    >
                      + Добавить
                    </button>
                  </div>
                </div>
              </section>

              {/* Шаг 2: Контактные данные покупателя */}
              <section className="checkout-step" aria-labelledby="step-contacts-title">
                <div className="checkout-step__header">
                  <span className="checkout-step__number">2</span>
                  <h2 className="checkout-step__title" id="step-contacts-title">Контактные данные покупателя</h2>
                </div>
                <div className="order-fields-grid">
                  <div className="order-form__field">
                    <label className="order-form__label" htmlFor="order-name">Имя покупателя</label>
                    <input
                      className="order-form__input"
                      id="order-name"
                      name="name"
                      type="text"
                      placeholder="Например, Михаил"
                      minLength={2}
                      autoComplete="given-name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

                  <div className="order-form__field">
                    <label className="order-form__label" htmlFor="order-phone">Номер телефона</label>
                    <input
                      className="order-form__input"
                      id="order-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      placeholder="+7 (900) 000-00-00"
                      pattern="^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$"
                      required
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneMask(e.target.value))}
                    />
                    <small className="order-form__hint">
                      Формат: +7 (900) 000-00-00 (курьер звонит за 1 час)
                    </small>
                  </div>

                  <div className="order-form__field order-form__field--full">
                    <label className="order-form__label" htmlFor="order-email">Электронная почта (e-mail)</label>
                    <input
                      className="order-form__input"
                      id="order-email"
                      name="email"
                      type="email"
                      placeholder="example@mail.ru"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                    <small className="order-form__hint">
                      На этот адрес отправим электронный кассовый чек и трек-номер посылки
                    </small>
                  </div>
                </div>
              </section>

              {/* Шаг 3: Способ получения заказа */}
              <section className="checkout-step" aria-labelledby="step-delivery-title">
                <div className="checkout-step__header">
                  <span className="checkout-step__number">3</span>
                  <h2 className="checkout-step__title" id="step-delivery-title">Способ получения заказа</h2>
                </div>

                <div className="delivery-calc__grid" role="radiogroup" aria-label="Выбор способа получения">
                  {DELIVERY_OPTIONS.map((opt) => {
                    const isActive = deliveryMethod === opt.value;
                    return (
                      <label
                        key={opt.value}
                        className={`delivery-calc__option${isActive ? ' delivery-calc__option--active' : ''}`}
                      >
                        <input
                          type="radio"
                          name="delivery-method"
                          value={opt.value}
                          checked={isActive}
                          onChange={() => setDeliveryMethod(opt.value)}
                        />
                        <div>
                          <div className="delivery-calc__option-name">{opt.name}</div>
                          <div className="delivery-calc__option-desc">{opt.desc}</div>
                        </div>
                        <div className="delivery-calc__option-price">{opt.priceText}</div>
                      </label>
                    );
                  })}
                </div>

                {deliveryMethod === 'pickup' ? (
                  <div className="checkout-pickup-info" id="checkout-pickup-info" style={{ display: 'flex' }}>
                    <div className="checkout-pickup-info__icon" aria-hidden="true">📍</div>
                    <div>
                      <span className="checkout-pickup-info__badge">Бесплатно • Готовность через 15 минут</span>
                      <p className="checkout-pickup-info__text">
                        <strong>Шоурум «Ход конём»:</strong> г. Москва, ул. Большая Новодмитровская, д. 36, стр. 2 (Дизайн-завод, вход со стороны центральной площади).
                      </p>
                      <p className="checkout-pickup-info__subtext">
                        🕒 Ежедневно с 10:00 до 22:00. В шоуруме можно распаковать и осмотреть игру перед оплатой.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="checkout-address-box" id="checkout-address-box" style={{ display: 'flex' }}>
                    <div className="order-form__field">
                      <label className="order-form__label" htmlFor="order-address">
                        Адрес доставки <span className="order-form__required-mark">*</span>
                      </label>
                      <input
                        className="order-form__input"
                        id="order-address"
                        name="address"
                        type="text"
                        placeholder="Город, улица, номер дома, подъезд, этаж, квартира/офис"
                        autoComplete="street-address"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                      />
                      <small className="order-form__hint">Курьер свяжется с вами за 1 час до прибытия</small>
                    </div>
                    <div className="order-form__field">
                      <label className="order-form__label" htmlFor="order-comment">
                        Комментарий для курьера (домофон, шлагбаум, время)
                      </label>
                      <textarea
                        className="order-form__textarea order-form__textarea--short"
                        id="order-comment"
                        name="comment"
                        rows={2}
                        placeholder="Например: код домофона #1423, шлагбаум открывается звонком, удобнее после 18:00"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* Шаг 4: Дополнительные опции к заказу */}
              <section className="checkout-step" aria-labelledby="step-addons-title">
                <div className="checkout-step__header">
                  <span className="checkout-step__number">4</span>
                  <h2 className="checkout-step__title" id="step-addons-title">Дополнительные опции к заказу</h2>
                </div>

                <div className="delivery-calc__addons">
                  {ADDONS.map((addon) => (
                    <label key={addon.value} className="delivery-calc__addon-label">
                      <span className="delivery-calc__addon-text">
                        <input
                          type="checkbox"
                          name="delivery-addon"
                          value={addon.value}
                          checked={selectedAddons.includes(addon.value)}
                          onChange={() => handleAddonToggle(addon.value)}
                        />
                        {addon.label}
                      </span>
                      <span className="delivery-calc__addon-price">{addon.priceText}</span>
                    </label>
                  ))}
                </div>
              </section>

              {/* Шаг 5: Подтверждение заказа */}
              <section className="checkout-step" aria-labelledby="step-submit-title">
                <div className="checkout-step__header">
                  <span className="checkout-step__number">5</span>
                  <h2 className="checkout-step__title" id="step-submit-title">Подтверждение и оформление</h2>
                </div>

                <div className="order-form__field order-form__field--checkbox">
                  <label>
                    <input
                      className="order-form__input order-form__input--checkbox"
                      id="order-agreement"
                      name="agreement"
                      type="checkbox"
                      required
                      checked={agreement}
                      onChange={(e) => setAgreement(e.target.checked)}
                    />
                    Я согласен на обработку персональных данных и подтверждаю ознакомление с условиями оферты
                  </label>
                </div>

                <div className="checkout-submit-wrap">
                  <button
                    className="button button--primary order-submit-btn"
                    type="submit"
                    id="order-submit-btn"
                    data-has-items={cart.length > 0 ? 'true' : 'false'}
                  >
                    <span>Подтвердить заказ • </span>
                    <span id="btn-total-val">{formatRub(grandTotal)}</span>
                  </button>
                  <p className="order-guarantee-note">
                    🔒 Оплата при получении картой или наличными после осмотра игры • Бесплатная отмена в 1 клик
                  </p>
                </div>
              </section>
            </form>
          )}

          {/* Сводка заказа интернет-магазина */}
          <aside className="order-summary-box" aria-label="Содержимое заказа">
            <h2 className="order-summary-box__title">Ваш заказ</h2>

            <div className="order-summary-items" id="summary-items-list">
              {cart.length === 0 ? (
                <div className="order-summary-item-row">
                  <span className="order-summary-item-name" style={{ color: 'var(--color-muted)' }}>
                    Корзина пуста — выберите игру
                  </span>
                  <span className="order-summary-item-price">0 руб.</span>
                </div>
              ) : (
                cart.map((item) => {
                  const product = PRODUCTS_MAP[item.id];
                  if (!product) return null;
                  const unitPrice = getItemUnitPrice(item);
                  const editionTag = item.bundle === 'extended' ? ` (${product.extendedName || 'с доп.'})` : '';
                  return (
                    <div key={`${item.id}-${item.bundle}`} className="order-summary-item-row">
                      <span className="order-summary-item-name">
                        <strong>{product.title}</strong>
                        {editionTag} × {item.qty}
                      </span>
                      <span className="order-summary-item-price">{formatRub(unitPrice * item.qty)}</span>
                    </div>
                  );
                })
              )}
            </div>

            <div className="order-promo-box">
              <label className="order-form__label" htmlFor="promo-code-input" style={{ fontSize: 13 }}>
                Промокод на скидку
              </label>
              <div className="order-promo-form">
                <input
                  className="order-form__input order-promo-input"
                  id="promo-code-input"
                  type="text"
                  placeholder="KNIGHT2026"
                  autoComplete="off"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      applyPromo();
                    }
                  }}
                />
                <button
                  className="button button--secondary order-promo-btn"
                  type="button"
                  id="apply-promo-btn"
                  onClick={applyPromo}
                >
                  Применить
                </button>
              </div>
              {promoStatus.visible && (
                <p
                  className={`order-promo-msg${promoStatus.error ? ' order-promo-msg--error' : ''}`}
                  id="promo-status-msg"
                >
                  {promoStatus.text}
                </p>
              )}
            </div>

            {promoDiscount > 0 && (
              <div className="order-summary-row" id="summary-promo-row" style={{ display: 'flex' }}>
                <span>Скидка по промокоду (-10%)</span>
                <span id="summary-promo-val" style={{ color: 'var(--color-success)' }}>
                  -{formatRub(promoDiscount)}
                </span>
              </div>
            )}

            <div className="order-summary-row">
              <span>Фирменные протекторы (в подарок)</span>
              <span style={{ color: 'var(--color-success)' }}>0 руб.</span>
            </div>

            <div className="order-summary-row">
              <span>Доставка</span>
              <span id="summary-delivery-val" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                {deliveryDisplay}
              </span>
            </div>

            {addonsCost > 0 && (
              <div className="order-summary-row" id="summary-addons-row" style={{ display: 'flex' }}>
                <span>Доп. услуги</span>
                <span id="summary-addons-val" style={{ color: 'var(--color-primary)', fontWeight: 700 }}>
                  +{formatRub(addonsCost)}
                </span>
              </div>
            )}

            <div className="order-summary-row order-summary-row--total">
              <span>Итого к оплате:</span>
              <span id="summary-total-val">{formatRub(grandTotal)}</span>
            </div>

            <p
              id="summary-shipping-hint"
              style={{
                margin: '10px 0 0',
                fontSize: 12,
                color: shippingHintSuccess ? 'var(--color-success)' : 'var(--color-muted)'
              }}
            >
              {shippingHintText}
            </p>

            <div style={{ marginTop: 20, fontSize: 13, color: 'var(--color-muted)', lineHeight: 1.6 }}>
              <p>
                🛡️ <strong>Гарантия 100% оригинала:</strong> сертифицированное издание от официального издательства.
              </p>
              <p>
                📦 <strong>Бронебойная упаковка:</strong> коробка приедет без малейших повреждений.
              </p>
              <p>
                🔒 <strong>Безопасный расчёт:</strong> оплата курьеру или при получении картой/наличными после проверки.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
