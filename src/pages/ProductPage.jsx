import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AgeIcon, HeartIcon, PlayersIcon, TimeIcon } from '../components/Icons';
import { useShop } from '../context/ShopContext';
import { formatRub, PRODUCTS, PRODUCTS_MAP } from '../data/products';

const RATING_HINTS = {
  1: '1 из 5 (Плохо)',
  2: '2 из 5 (Так себе)',
  3: '3 из 5 (Нормально)',
  4: '4 из 5 (Хорошо)',
  5: '5 из 5 (Отлично)'
};

function readStoredReviews(prodId) {
  try {
    return JSON.parse(localStorage.getItem(`hk_reviews_${prodId}`) || '[]');
  } catch {
    return [];
  }
}

export function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInWishlist, toggleWishlist, showToast } = useShop();

  const product = PRODUCTS_MAP[id] || PRODUCTS_MAP.carcassonne;
  const [bundle, setBundle] = useState('standard');
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const [storedReviews, setStoredReviews] = useState(() => readStoredReviews(product.id));
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewAuthor, setReviewAuthor] = useState('');
  const [reviewText, setReviewText] = useState('');

  useEffect(() => {
    document.title = `${product.title} — настольная игра в магазине «Ход конём»`;
    setBundle('standard');
    setQty(1);
    setAddedFeedback(false);
    setStoredReviews(readStoredReviews(product.id));
    setRatingVal(5);
    setReviewAuthor('');
    setReviewText('');
  }, [product.id, product.title]);

  const fav = isInWishlist(product.id);
  const maxQty = product.maxQty || 14;
  const unitPrice = product.price + (bundle === 'extended' ? Number(product.extendedAdd || 0) : 0);
  const totalPrice = unitPrice * qty;

  const hasDiscount = Boolean(product.oldPrice && product.oldPrice > product.price);
  const oldUnit = hasDiscount ? product.oldPrice + (bundle === 'extended' ? Number(product.extendedAdd || 0) : 0) : 0;
  const oldTotal = oldUnit * qty;
  const savings = hasDiscount ? oldTotal - totalPrice : 0;
  const savingsPct = hasDiscount ? Math.round(((oldUnit - unitPrice) / oldUnit) * 100) : 0;

  function handleAddCart() {
    addToCart(product.id, qty, bundle);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  }

  function handleBuyNow() {
    addToCart(product.id, qty, bundle);
    navigate('/order');
  }

  function handleReviewSubmit(e) {
    e.preventDefault();
    const author = reviewAuthor.trim();
    const text = reviewText.trim();
    if (!author || !text) {
      showToast('Пожалуйста, заполните все поля отзыва');
      return;
    }

    const nextRev = {
      author,
      rating: ratingVal,
      text: `«${text}»`,
      isNew: true
    };
    const updated = [nextRev, ...storedReviews];
    setStoredReviews(updated);
    try {
      localStorage.setItem(`hk_reviews_${product.id}`, JSON.stringify(updated));
    } catch {
      // Игнорируем
    }

    setReviewAuthor('');
    setReviewText('');
    setRatingVal(5);
    showToast('Спасибо за отзыв! Он успешно опубликован.');
  }

  const allReviews = [...storedReviews, ...(product.reviews || [])];
  const otherGames = PRODUCTS.filter((item) => item.id !== product.id).slice(0, 4);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <Link className="breadcrumbs__link" to="/catalog">Каталог</Link>
        <span className="breadcrumbs__current">{product.title}</span>
      </nav>

      <section className="product section">
        <img
          className="product__image"
          src={product.image}
          alt={product.alt}
          width="640"
          height="480"
        />

        <div className="product__info">
          <p className="product__category">
            Категория: {product.categoryLabel.toLowerCase()} · Артикул: {product.sku} · Издатель: {product.publisher}
          </p>
          <h1 className="product__title">{product.title}</h1>

          <ul className="product-card__features" aria-label="Параметры настольной игры">
            <li><PlayersIcon /> {product.players}</li>
            <li><AgeIcon /> {product.age}</li>
            <li><TimeIcon /> {product.duration}</li>
          </ul>

          <p className="product__rating">
            <span role="img" aria-label={`Оценка ${product.rating} из 5`}>★★★★★</span>{' '}
            {product.rating} · {product.reviewsCount} проверенных отзывов покупателей
          </p>

          <p className="product__price">
            <span>{formatRub(totalPrice)}</span>{' '}
            {hasDiscount && (
              <>
                <s className="product__old-price">{formatRub(oldTotal)}</s>{' '}
                <span className="product__save">Экономия {formatRub(savings)} (-{savingsPct}%)</span>
              </>
            )}
          </p>

          <p className={`product__stock ${product.inStock ? 'product__stock--in' : 'product__stock--order'}`}>
            {product.stockText}
          </p>

          <p className="product__description">{product.fullDesc}</p>

          <fieldset className="product__options">
            <legend>Комплектация издания</legend>
            <label className="product__option">
              <input
                type="radio"
                name="bundle"
                value="standard"
                checked={bundle === 'standard'}
                onChange={() => setBundle('standard')}
              />
              <span>{product.standardLabel}</span>
            </label>
            <label className="product__option">
              <input
                type="radio"
                name="bundle"
                value="extended"
                checked={bundle === 'extended'}
                onChange={() => setBundle('extended')}
              />
              <span>{product.extendedLabel}</span>
            </label>
          </fieldset>

          <div className="product__buy">
            <div className="product__quantity-wrapper">
              <label className="product__quantity-label" htmlFor="quantity">Количество</label>
              <div className="stepper" role="group" aria-label="Выбор количества товара">
                <button
                  type="button"
                  className="stepper__btn stepper__btn--decrease"
                  aria-label="Уменьшить количество"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <input
                  className="stepper__input"
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="1"
                  max={maxQty}
                  value={qty}
                  readOnly
                />
                <button
                  type="button"
                  className="stepper__btn stepper__btn--increase"
                  aria-label="Увеличить количество"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            <button className="button button--primary" type="button" onClick={handleAddCart}>
              {addedFeedback ? 'Добавлено в корзину ✓' : 'В корзину'}
            </button>

            <button className="button button--secondary" type="button" onClick={handleBuyNow}>
              Купить сейчас
            </button>

            <button
              className={`button button--secondary${fav ? ' product-card__favorite--active' : ''}`}
              type="button"
              id="product-page-fav-btn"
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
              onClick={() => toggleWishlist(product.id, product.title)}
            >
              <HeartIcon size={18} />
              <span>{fav ? 'В избранном ❤️' : 'В избранное'}</span>
            </button>

            <Link className="button button--secondary" to="/catalog">
              ← В каталог
            </Link>
          </div>

          <ul className="product__perks">
            <li>Быстрая курьерская доставка за 1–2 дня</li>
            <li>Пакет фирменных протекторов для карт в подарок</li>
            <li>Гарантия комплектности всех фишек и тайлов</li>
            <li>Возврат в течение 14 дней без лишних вопросов</li>
          </ul>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Об игре и механике</h2>
        <p>{product.fullDesc}</p>
        <ul>
          {product.highlights.map((h, i) => (
            <li key={i}>
              <strong>{h.title}</strong> {h.text}
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="table-wrapper">
          <table className="product-table">
            <caption>Характеристики настольной игры «{product.title}»</caption>
            <thead>
              <tr>
                <th className="product-table__cell product-table__cell--head" scope="col">Параметр</th>
                <th className="product-table__cell product-table__cell--head" scope="col">Значение</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th className="product-table__cell" scope="row">Жанр</th>
                <td className="product-table__cell">{product.specs.genre}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Возраст игроков</th>
                <td className="product-table__cell">{product.specs.age}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Количество игроков</th>
                <td className="product-table__cell">{product.specs.players}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Время партии</th>
                <td className="product-table__cell">{product.specs.duration}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Язык правил и компонентов</th>
                <td className="product-table__cell">{product.specs.language}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Содержимое коробки</th>
                <td className="product-table__cell">{product.specs.contents}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Размеры коробки</th>
                <td className="product-table__cell">{product.specs.boxSize}</td>
              </tr>
              <tr>
                <th className="product-table__cell" scope="row">Вес с упаковкой</th>
                <td className="product-table__cell">{product.specs.weight}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2 className="section__title">Доставка и гарантия</h2>
        <dl className="product-info-list">
          <dt>Курьерская доставка</dt>
          <dd>По Москве и области на следующий день. Курьер привозит заказ в 3-часовой интервал с предварительным звонком.</dd>
          <dt>Пункты выдачи (СДЭК / Боксберри)</dt>
          <dd>Более 15 000 пунктов по всей России. Срок доставки 1–4 рабочих дня. Оплата при осмотре.</dd>
          <dt>Самовывоз из шоурума</dt>
          <dd>Бесплатно из флагманского магазина «Ход конём» (Москва, Дизайн-завод) в день заказа.</dd>
          <dt>Гарантия качества</dt>
          <dd>Официальная гарантия производителя. Если в коробке не хватает детали — заменим за наш счёт экспресс-доставкой.</dd>
        </dl>
      </section>

      <section className="section reviews">
        <h2 className="section__title">Отзывы покупателей</h2>
        <p className="reviews__summary">
          Средняя оценка: {product.rating} из 5. Показаны реальные отзывы владельцев игры «{product.title}»
          {storedReviews.length > 0 ? ' (включая ваш отзыв).' : '.'}
        </p>

        <div className="reviews__list">
          {allReviews.map((rev, idx) => (
            <article key={idx} className={`review-card${rev.isNew ? ' review-card--new' : ''}`}>
              <p className="review-card__text">{rev.text}</p>
              <p className="review-card__author">
                {rev.author}
                {rev.isNew && (
                  <span style={{ fontSize: '11px', color: 'var(--color-accent-gold)', fontWeight: 'normal', marginLeft: '6px' }}>
                    Только что
                  </span>
                )}
              </p>
              <span className="review-card__rating" role="img" aria-label={`Оценка ${rev.rating} из 5`}>
                {'★'.repeat(rev.rating)}{'☆'.repeat(5 - rev.rating)}
              </span>
            </article>
          ))}
        </div>

        <div className="review-form-card" id="add-review-section">
          <h3 className="review-form-card__title">Оставить свой отзыв об игре</h3>
          <p style={{ margin: '0 0 14px', fontSize: '14px', color: 'var(--color-muted)' }}>
            Поделитесь впечатлениями о качестве компонентов и игровом процессе «{product.title}»
          </p>
          <form className="review-form" onSubmit={handleReviewSubmit}>
            <div style={{ marginBottom: '14px' }}>
              <label className="order-form__label" style={{ display: 'block', marginBottom: '6px' }}>
                Ваша оценка:
              </label>
              <div className="star-rating" role="radiogroup" aria-label="Рейтинг игры">
                {[1, 2, 3, 4, 5].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className={`star-rating__star${val <= ratingVal ? ' star-rating__star--active' : ''}`}
                    aria-label={`${val} звезд`}
                    aria-checked={val === ratingVal}
                    onClick={() => setRatingVal(val)}
                  >
                    ★
                  </button>
                ))}
                <span className="star-rating__hint">{RATING_HINTS[ratingVal]}</span>
              </div>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <label className="order-form__label" htmlFor="review-author" style={{ display: 'block', marginBottom: '6px' }}>
                Ваше имя и город
              </label>
              <input
                className="order-form__input"
                type="text"
                id="review-author"
                placeholder="Например: Денис, г. Москва"
                value={reviewAuthor}
                onChange={(e) => setReviewAuthor(e.target.value)}
                required
                style={{ width: '100%', maxWidth: '400px', padding: '10px 14px', background: '#201710', color: '#ffffff', border: '1.5px solid rgba(229, 169, 60, 0.35)', borderRadius: 'var(--radius-sm)' }}
              />
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label className="order-form__label" htmlFor="review-text" style={{ display: 'block', marginBottom: '6px' }}>
                Текст отзыва
              </label>
              <textarea
                className="order-form__textarea"
                id="review-text"
                rows={3}
                placeholder="Расскажите о впечатлениях, качестве фишек и карточек, играх с друзьями..."
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                required
                style={{ width: '100%', padding: '10px 14px', background: '#201710', color: '#ffffff', border: '1.5px solid rgba(229, 169, 60, 0.35)', borderRadius: 'var(--radius-sm)' }}
              />
            </div>

            <button className="button button--primary" type="submit" style={{ padding: '10px 24px', fontWeight: 700 }}>
              Опубликовать отзыв
            </button>
          </form>
        </div>
      </section>

      <section className="section" aria-labelledby="other-games-title">
        <h2 className="section__title" id="other-games-title">Другие настольные игры каталога</h2>
        <div className="product-switch-grid">
          {otherGames.map((item) => (
            <Link key={item.id} className="product-mini-card" to={`/product/${item.id}`}>
              <img
                className="product-mini-card__img"
                src={item.image}
                alt={item.title}
                width="320"
                height="240"
                loading="lazy"
              />
              <p className="product-mini-card__title">{item.title}</p>
              <p className="product-mini-card__price">{formatRub(item.price)}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
