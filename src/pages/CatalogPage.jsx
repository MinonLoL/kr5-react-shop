import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DiceRoller } from '../components/DiceRoller';
import { SearchIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { formatShortRub, PRODUCTS } from '../data/products';

const MAX_SLIDER_PRICE = 6000;

export function CatalogPage() {
  const { wishlist } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [dicePickedId, setDicePickedId] = useState(null);
  const cardRefs = useRef({});

  const initialCat = searchParams.get('category');
  const [categories, setCategories] = useState(() => (initialCat ? [initialCat] : []));
  const [priceRange, setPriceRange] = useState(MAX_SLIDER_PRICE);
  const [priceFrom, setPriceFrom] = useState('');
  const [priceTo, setPriceTo] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [sortMode, setSortMode] = useState('default');
  const [query, setQuery] = useState(() => searchParams.get('q') || '');

  const filterOnlyWishlist = searchParams.get('filter') === 'wishlist';

  useEffect(() => {
    document.title = 'Каталог настольных игр — Ход конём';
  }, []);

  // Синхронизация URL query параметров при переходах по чипам с главной / шапки
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramQ = searchParams.get('q');
    if (paramCat) setCategories([paramCat]);
    if (paramQ !== null) setQuery(paramQ);
  }, [searchParams]);

  function toggleCategory(value) {
    setCategories((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  }

  function handleSliderChange(e) {
    const val = Number(e.target.value);
    setPriceRange(val);
    setPriceTo(String(val));
  }

  function handlePriceToChange(e) {
    const raw = e.target.value;
    setPriceTo(raw);
    const num = Number(raw);
    if (!Number.isNaN(num) && raw !== '') {
      setPriceRange(Math.min(Math.max(num, 900), MAX_SLIDER_PRICE));
    }
  }

  function handleReset() {
    setCategories([]);
    setPriceRange(MAX_SLIDER_PRICE);
    setPriceFrom('');
    setPriceTo('');
    setOnlyInStock(false);
    setSortMode('default');
    setQuery('');
    setDicePickedId(null);
    if (filterOnlyWishlist || searchParams.get('category') || searchParams.get('q')) {
      setSearchParams({});
    }
  }

  function clearWishlistFilter() {
    const next = new URLSearchParams(searchParams);
    next.delete('filter');
    setSearchParams(next);
  }

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minPrice = priceFrom === '' ? NaN : parseFloat(priceFrom);
    const maxPrice = priceTo === '' ? NaN : parseFloat(priceTo);

    const list = PRODUCTS.filter((product) => {
      if (filterOnlyWishlist && !wishlist.includes(product.id)) return false;

      if (q) {
        const hay = `${product.title} ${product.shortDesc} ${product.categoryLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (categories.length > 0 && !categories.some((c) => product.categories.includes(c))) {
        return false;
      }

      if (!Number.isNaN(minPrice) && product.price < minPrice) return false;
      if (!Number.isNaN(maxPrice) && product.price > maxPrice) return false;
      if (onlyInStock && !product.inStock) return false;

      return true;
    });

    const sorted = [...list];
    if (sortMode === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    if (sortMode === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    if (sortMode === 'rating-desc') sorted.sort((a, b) => b.rating - a.rating);
    return sorted;
  }, [categories, filterOnlyWishlist, onlyInStock, priceFrom, priceTo, query, sortMode, wishlist]);

  function handleDicePick(pickedId) {
    setDicePickedId(pickedId);
    if (pickedId && cardRefs.current[pickedId]) {
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      cardRefs.current[pickedId].scrollIntoView({
        behavior: reduced ? 'auto' : 'smooth',
        block: 'center'
      });
    }
  }

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Каталог</span>
      </nav>

      <section className="section">
        <h1>Каталог настольных игр</h1>
        <p>
          В нашей коллекции собраны лучшие мировые издания: от лёгких семейных игр и весёлых пати-геймов
          до масштабных тактических и экономических стратегий. Используйте фильтры для быстрого подбора по цене и наличию.
        </p>
      </section>

      <section className="catalog-layout">
        <aside className="catalog-filters" aria-labelledby="filters-title">
          <button
            className="catalog-filters-toggle"
            type="button"
            aria-expanded={filtersOpen}
            aria-controls="catalog-filters-form"
            onClick={() => setFiltersOpen((v) => !v)}
          >
            <span>Фильтры каталога</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          <h2 className="catalog-filters__title" id="filters-title">Фильтры</h2>

          <form
            className={`catalog-filters__form${filtersOpen ? '' : ' is-collapsed'}`}
            id="catalog-filters-form"
            onSubmit={(e) => e.preventDefault()}
          >
            <fieldset className="catalog-filters__group">
              <legend className="catalog-filters__legend">Категория</legend>
              <label className="catalog-filters__label">
                <input
                  className="catalog-filters__input"
                  type="checkbox"
                  checked={categories.includes('popular')}
                  onChange={() => toggleCategory('popular')}
                />
                Популярные хиты
              </label>
              <label className="catalog-filters__label">
                <input
                  className="catalog-filters__input"
                  type="checkbox"
                  checked={categories.includes('new')}
                  onChange={() => toggleCategory('new')}
                />
                Свежие новинки
              </label>
              <label className="catalog-filters__label">
                <input
                  className="catalog-filters__input"
                  type="checkbox"
                  checked={categories.includes('discount')}
                  onChange={() => toggleCategory('discount')}
                />
                Акции и скидки
              </label>
            </fieldset>

            <fieldset className="catalog-filters__group">
              <legend className="catalog-filters__legend">Цена, руб.</legend>
              <div className="catalog-filters__slider-wrap">
                <div className="catalog-filters__range-header">
                  <span style={{ fontSize: '13px', color: 'var(--color-muted)' }}>Макс. цена:</span>
                  <span className="catalog-filters__range-val">{formatShortRub(priceRange)}</span>
                </div>
                <input
                  className="catalog-filters__range-slider"
                  type="range"
                  min="900"
                  max={MAX_SLIDER_PRICE}
                  step="100"
                  value={priceRange}
                  onChange={handleSliderChange}
                  aria-label="Ползунок максимальной цены"
                />
              </div>
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <div style={{ flex: 1 }}>
                  <label className="catalog-filters__label" htmlFor="price-from" style={{ fontSize: '12px', marginBottom: '2px' }}>
                    От
                  </label>
                  <input
                    className="catalog-filters__input"
                    id="price-from"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={priceFrom}
                    onChange={(e) => setPriceFrom(e.target.value)}
                    style={{ padding: '6px 10px', minHeight: '38px' }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="catalog-filters__label" htmlFor="price-to" style={{ fontSize: '12px', marginBottom: '2px' }}>
                    До
                  </label>
                  <input
                    className="catalog-filters__input"
                    id="price-to"
                    type="number"
                    min="0"
                    placeholder="6000"
                    value={priceTo}
                    onChange={handlePriceToChange}
                    style={{ padding: '6px 10px', minHeight: '38px' }}
                  />
                </div>
              </div>
            </fieldset>

            <fieldset className="catalog-filters__group">
              <legend className="catalog-filters__legend">Наличие</legend>
              <label className="catalog-filters__label">
                <input
                  className="catalog-filters__input"
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                />
                Только в наличии
              </label>
            </fieldset>

            <div className="catalog-filters__actions">
              <button className="button button--primary" type="submit">
                Применить
              </button>
              <button className="button button--secondary" type="button" onClick={handleReset}>
                Сбросить
              </button>
            </div>
          </form>
        </aside>

        <section className="catalog-products">
          <h2 className="section__title">Список товаров</h2>

          <DiceRoller visibleProducts={filteredProducts} onPickProduct={handleDicePick} />

          <div className="catalog-search">
            <SearchIcon size={18} className="catalog-search__icon" />
            <label className="visually-hidden" htmlFor="catalog-search">
              Поиск игр по названию или жанру
            </label>
            <input
              className="catalog-search__input"
              id="catalog-search"
              type="search"
              placeholder="Поиск по названию, жанру или описанию..."
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          {filterOnlyWishlist && (
            <div className="catalog-active-filters">
              <button className="catalog-active-chip" type="button" onClick={clearWishlistFilter}>
                <span>Только избранное</span>
                <span aria-hidden="true">×</span>
              </button>
            </div>
          )}

          <div className="catalog-toolbar">
            <p className="catalog-toolbar__count" aria-live="polite">
              {filterOnlyWishlist
                ? `В избранном показано: ${filteredProducts.length} из ${PRODUCTS.length}`
                : `Показано товаров: ${filteredProducts.length} из ${PRODUCTS.length}`}
            </p>
            <div className="catalog-toolbar__sort">
              <label htmlFor="catalog-sort">Сортировка:</label>
              <select
                className="catalog-toolbar__select"
                id="catalog-sort"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value)}
              >
                <option value="default">По умолчанию</option>
                <option value="price-asc">Сначала дешевле</option>
                <option value="price-desc">Сначала дороже</option>
                <option value="rating-desc">По рейтингу</option>
              </select>
            </div>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="products-grid" id="catalog-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isDicePicked={dicePickedId === product.id}
                  cardRef={(el) => {
                    cardRefs.current[product.id] = el;
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="catalog-empty">
              <p style={{ margin: 0 }}>
                По заданным условиям игр не найдено. Попробуйте изменить поиск или сбросить фильтры.
              </p>
              <button className="button button--secondary" type="button" onClick={handleReset}>
                Сбросить фильтры
              </button>
            </div>
          )}
        </section>
      </section>

      <section className="section">
        <h2 className="section__title">Сравнение ключевых хитов</h2>

        <div className="table-wrapper">
          <table className="product-table product-table--compare">
            <caption>Сравнение параметров популярных игр</caption>
            <thead>
              <tr>
                <th className="product-table__cell product-table__cell--head" scope="col">Характеристика</th>
                <th className="product-table__cell product-table__cell--head" scope="col">Каркассон</th>
                <th className="product-table__cell product-table__cell--head" scope="col">Колонизаторы</th>
                <th className="product-table__cell product-table__cell--head" scope="col">Покорение Марса</th>
              </tr>
            </thead>
            <tbody>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Цена</th>
                <td className="product-table__cell product-table__cell--accent">1990 руб.</td>
                <td className="product-table__cell">3490 руб.</td>
                <td className="product-table__cell">4990 руб.</td>
              </tr>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Жанр</th>
                <td className="product-table__cell product-table__cell--accent">Семейная стратегия</td>
                <td className="product-table__cell">Экономическая стратегия</td>
                <td className="product-table__cell">Научная фантастика</td>
              </tr>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Число игроков</th>
                <td className="product-table__cell product-table__cell--accent">2–5 человек</td>
                <td className="product-table__cell">3–4 человека</td>
                <td className="product-table__cell">1–5 человек</td>
              </tr>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Время партии</th>
                <td className="product-table__cell product-table__cell--accent">35–45 минут</td>
                <td className="product-table__cell">60–90 минут</td>
                <td className="product-table__cell">90–120 минут</td>
              </tr>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Сложность освоения</th>
                <td className="product-table__cell product-table__cell--accent">Низкая (10 мин)</td>
                <td className="product-table__cell">Средняя (20 мин)</td>
                <td className="product-table__cell">Высокая (45 мин)</td>
              </tr>
              <tr className="product-table__row">
                <th className="product-table__cell" scope="row">Идеально для</th>
                <td className="product-table__cell product-table__cell--accent">Семьи и новичков</td>
                <td className="product-table__cell">Любителей торговли</td>
                <td className="product-table__cell">Опытных стратегов</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <div className="aside-info">
          <h2>Как выбрать настольную игру: советы гейм-мастеров «Ход конём»</h2>
          <p>
            Если вы выбираете игру впервые, обратите внимание на так называемые <strong>гейтвеи</strong> («Каркассон», «Колонизаторы») — у них простые интуитивные правила, понятные за 10 минут, но высокий уровень стратегической глубины. Для вечеринок и больших компаний лучше подойдут словесные игры на ассоциации («Кодовые имена», «Имаджинариум»).
          </p>
          <p>
            Нужна индивидуальная рекомендация? Свяжитесь с нами на странице <Link to="/contacts">Контакты</Link> или приходите на открытые игротеки в наш шоурум на Дизайн-заводе!
          </p>
        </div>
      </section>
    </>
  );
}
