import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatRub, PRODUCTS } from '../data/products';
import { SearchIcon } from './Icons';

const SITE_ENTRIES = [
  {
    id: 'page-home',
    title: 'Главная страница магазина',
    section: 'Страница',
    to: '/',
    description: 'Популярные хиты, промо-баннер, преимущества «Ход конём» и подписка на скидку.',
    keywords: 'главная новинки хиты подписка рассылка преимущества'
  },
  {
    id: 'page-catalog',
    title: 'Каталог настольных игр',
    section: 'Страница',
    to: '/catalog',
    description: 'Все 9 настольных игр с фильтрами по категориям и цене, сортировкой и 3D-кубиком.',
    keywords: 'каталог все игры фильтры цена кубик судьбы случайная игра избранное'
  },
  {
    id: 'page-about',
    title: 'О нас и клубе «Ход конём»',
    section: 'Страница',
    to: '/about',
    description: 'История магазина, 12 игровых столов, открытые игротеки, подбор подарков и частые вопросы.',
    keywords: 'о нас о магазине клуб игротеки столы расписание подарки упаковка faq вопросы'
  },
  {
    id: 'page-order',
    title: 'Корзина и оформление заявки',
    section: 'Страница',
    to: '/order',
    description: 'Оформление заказа: самовывоз, курьер, экспресс-доставка, протекторы и промокод KNIGHT2026.',
    keywords: 'заявка корзина заказ купить доставка самовывоз курьер экспресс протекторы оплата'
  },
  {
    id: 'page-contacts',
    title: 'Контакты, шоурум и схема проезда',
    section: 'Страница',
    to: '/contacts',
    description: 'г. Москва, ул. Большая Новодмитровская, 36, стр. 2 (Дизайн-завод, м. Дмитровская), телефоны и Яндекс Карта.',
    keywords: 'контакты адрес шоурум дизайн-завод новодмитровская дмитровская телефон почта карта реквизиты ооо'
  },
  {
    id: 'topic-promo',
    title: 'Промокод KNIGHT2026 на скидку 10%',
    section: 'Акция',
    to: '/order',
    description: 'Применяется на странице оформления заявки и уменьшает стоимость выбранных игр на 10%.',
    keywords: 'промокод скидка акция knight2026 -10% выгода'
  },
  {
    id: 'topic-delivery',
    title: 'Бесплатная доставка от 3 500 ₽ и самовывоз',
    section: 'Доставка',
    to: '/order',
    description: 'Самовывоз из шоурума за 15 минут бесплатно; курьер по Москве бесплатен от 3 500 ₽.',
    keywords: 'бесплатная доставка 3500 самовывоз 15 минут курьер москва осмотр оплата'
  },
  {
    id: 'topic-club',
    title: 'Открытые игротеки в клубе',
    section: 'Клуб и FAQ',
    to: '/about',
    description: 'Четверг (18:00–22:00), Суббота и Воскресенье (12:00–21:00). Мастера объясняют правила за 10 минут.',
    keywords: 'игротека поиграть клуб вечер четверг суббота воскресенье правила новичок один'
  }
];

const QUICK_SUGGESTIONS = ['Каркассон', 'KNIGHT2026', 'игротеки', 'доставка', 'Дизайн-завод', '2 игрока'];

export function SearchModal() {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isSearchOpen, closeSearch, addToCart } = useShop();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isSearchOpen) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isSearchOpen]);

  function handleBackdropClick(e) {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const rect = dialog.getBoundingClientRect();
    const isInside =
      rect.top <= e.clientY &&
      e.clientY <= rect.top + rect.height &&
      rect.left <= e.clientX &&
      e.clientX <= rect.left + rect.width;
    if (!isInside) {
      closeSearch();
    }
  }

  const normalizedQuery = query.trim().toLowerCase();

  const matchedProducts = useMemo(() => {
    if (!normalizedQuery) return [];
    return PRODUCTS.filter((product) => {
      const hay = `${product.title} ${product.categoryLabel} ${product.shortDesc} ${product.fullDesc} ${product.publisher} ${product.players} ${product.sku}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  const matchedEntries = useMemo(() => {
    if (!normalizedQuery) return SITE_ENTRIES.slice(0, 5);
    return SITE_ENTRIES.filter((entry) => {
      const hay = `${entry.title} ${entry.section} ${entry.description} ${entry.keywords}`.toLowerCase();
      return hay.includes(normalizedQuery);
    });
  }, [normalizedQuery]);

  function goTo(to) {
    closeSearch();
    navigate(to);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!normalizedQuery) return;
    if (matchedProducts.length > 0) {
      goTo(`/product/${matchedProducts[0].id}`);
    } else if (matchedEntries.length > 0) {
      goTo(matchedEntries[0].to);
    } else {
      goTo(`/catalog?q=${encodeURIComponent(query.trim())}`);
    }
  }

  const hasQuery = normalizedQuery.length > 0;
  const hasAnyResults = matchedProducts.length > 0 || matchedEntries.length > 0;

  return (
    <dialog
      ref={dialogRef}
      className="profile-dialog shop-modal search-dialog"
      id="site-search-dialog"
      aria-labelledby="site-search-title"
      onCancel={closeSearch}
      onClick={handleBackdropClick}
    >
      <div className="profile-dialog__header" style={{ marginBottom: 14 }}>
        <div className="profile-dialog__user-wrap">
          <div className="profile-dialog__avatar" aria-hidden="true">
            <SearchIcon size={22} />
          </div>
          <div>
            <h3 className="profile-dialog__name" id="site-search-title">
              Поиск по всему сайту
            </h3>
            <span className="profile-dialog__badge">
              Игры, страницы, акции, контакты и FAQ
            </span>
          </div>
        </div>
        <button
          className="profile-dialog__close"
          type="button"
          aria-label="Закрыть поиск"
          onClick={closeSearch}
        >
          ×
        </button>
      </div>

      <form className="search-modal__form" onSubmit={handleSubmit} role="search">
        <input
          ref={inputRef}
          type="search"
          className="order-form__input search-modal__input"
          placeholder="Введите название игры, промокод, адрес или тему..."
          aria-label="Поисковый запрос по сайту"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query && (
          <button
            type="button"
            className="button button--secondary search-modal__clear"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            Сбросить
          </button>
        )}
      </form>

      <div className="search-modal__chips" aria-label="Быстрые подсказки">
        {QUICK_SUGGESTIONS.map((chip) => (
          <button
            key={chip}
            type="button"
            className={`search-chip${normalizedQuery === chip.toLowerCase() ? ' search-chip--active' : ''}`}
            onClick={() => setQuery(chip)}
          >
            {chip}
          </button>
        ))}
      </div>

      <div className="search-modal__results">
        {hasQuery && !hasAnyResults && (
          <div className="search-modal__empty">
            <p>По запросу «{query.trim()}» ничего не найдено.</p>
            <button
              type="button"
              className="button button--secondary"
              onClick={() => setQuery('')}
            >
              Очистить запрос
            </button>
          </div>
        )}

        {matchedProducts.length > 0 && (
          <div className="search-group">
            <h4 className="search-group__title">Настольные игры ({matchedProducts.length})</h4>
            <div className="search-group__list">
              {matchedProducts.map((product) => (
                <div key={product.id} className="search-result-item">
                  <img
                    src={product.image}
                    alt={product.title}
                    width="56"
                    height="42"
                    className="search-result-item__img"
                  />
                  <div className="search-result-item__info">
                    <button
                      type="button"
                      className="search-result-item__title"
                      onClick={() => goTo(`/product/${product.id}`)}
                    >
                      {product.title}
                    </button>
                    <p className="search-result-item__meta">
                      {product.categoryLabel} · {product.players} · {formatRub(product.price)}
                    </p>
                  </div>
                  <div className="search-result-item__actions">
                    <button
                      type="button"
                      className="button button--primary search-result-item__btn"
                      onClick={() => addToCart(product.id, 1, 'standard')}
                    >
                      В корзину
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {matchedEntries.length > 0 && (
          <div className="search-group">
            <h4 className="search-group__title">
              {hasQuery ? `Страницы и разделы (${matchedEntries.length})` : 'Разделы сайта'}
            </h4>
            <div className="search-group__list">
              {matchedEntries.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="search-page-item"
                  onClick={() => goTo(entry.to)}
                >
                  <div className="search-page-item__top">
                    <span className="search-page-item__title">{entry.title}</span>
                    <span className="search-page-item__tag">{entry.section}</span>
                  </div>
                  <p className="search-page-item__desc">{entry.description}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {hasQuery && matchedProducts.length > 0 && (
        <div className="profile-dialog__footer" style={{ marginTop: 14 }}>
          <button
            type="button"
            className="button button--secondary"
            onClick={() => goTo(`/catalog?q=${encodeURIComponent(query.trim())}`)}
          >
            Показать игры в каталоге →
          </button>
        </div>
      )}
    </dialog>
  );
}
