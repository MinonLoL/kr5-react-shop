import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { AgeIcon, EyeIcon, HeartIcon, PlayersIcon, ScaleIcon, TimeIcon } from './Icons';

export function ProductCard({ product, descriptionOverride, isDicePicked = false, cardRef }) {
  const {
    addToCart,
    isInWishlist,
    toggleWishlist,
    isInCompare,
    toggleCompare,
    openQuickView
  } = useShop();
  const [addedFlash, setAddedFlash] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const fav = isInWishlist(product.id);
  const compared = isInCompare(product.id);
  const badgeClass =
    product.badge?.type === 'new'
      ? 'product-card__badge product-card__badge--new'
      : 'product-card__badge';

  const cardTypeClass =
    product.badge?.type === 'discount'
      ? ' product-card--discount'
      : product.badge?.type === 'new'
        ? ' product-card--new'
        : '';

  function handleAddCart() {
    addToCart(product.id, 1, 'standard');
    setAddedFlash(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setAddedFlash(false), 1200);
  }

  return (
    <article
      ref={cardRef}
      className={`product-card${cardTypeClass}${isDicePicked ? ' product-card--dice-picked is-revealed' : ''}`}
      data-product={product.id}
    >
      {product.badge && <span className={badgeClass}>{product.badge.text}</span>}

      <button
        className={`product-card__favorite${fav ? ' product-card__favorite--active' : ''}`}
        type="button"
        aria-label={fav ? 'Удалить из избранного' : 'Добавить в избранное'}
        aria-pressed={fav}
        title={fav ? 'Удалить из избранного' : 'Добавить в избранное'}
        onClick={() => toggleWishlist(product.id, product.title)}
      >
        <HeartIcon size={18} />
      </button>

      <button
        className={`product-card__compare${compared ? ' product-card__compare--active' : ''}`}
        type="button"
        aria-label={compared ? 'Убрать из сравнения' : 'Добавить к сравнению'}
        aria-pressed={compared}
        title={compared ? 'Убрать из сравнения' : 'Сравнить игру'}
        onClick={() => toggleCompare(product.id, product.title)}
      >
        <ScaleIcon size={17} />
      </button>

      <Link
        to={`/product/${product.id}`}
        className="product-card__image-link"
        aria-label={`Карточка товара: ${product.title}`}
      >
        <img
          src={product.image}
          alt={`Настольная игра ${product.title}`}
          width="640"
          height="480"
          loading="lazy"
          className="product-card__image"
        />
      </Link>

      <h3 className="product-card__title">
        <Link to={`/product/${product.id}`}>{product.title}</Link>
      </h3>

      <p className="product-card__rating">
        <span role="img" aria-label="Оценка 5 из 5">★★★★★</span> {product.shortReviewsLabel}
      </p>

      <p className="product-card__description">{descriptionOverride || product.shortDesc}</p>

      <ul className="product-card__features">
        <li>
          <PlayersIcon /> {product.players}
        </li>
        <li>
          <AgeIcon /> {product.age}
        </li>
        <li>
          <TimeIcon /> {product.duration}
        </li>
      </ul>

      <p className={`product-card__stock ${product.inStock ? 'product-card__stock--in' : 'product-card__stock--order'}`}>
        {product.stockShort}
      </p>

      <p className="product-card__price">
        {product.price} руб.
        {product.oldPrice && <s className="product-card__old-price">{product.oldPrice} руб.</s>}
      </p>

      <div className="product-card__actions">
        <button
          className="button button--primary product-card__button"
          type="button"
          onClick={handleAddCart}
        >
          {addedFlash ? 'В корзине ✓' : 'В корзину'}
        </button>
        <button
          className="button button--secondary product-card__quick-btn"
          type="button"
          aria-label={`Быстрый просмотр: ${product.title}`}
          title="Быстрый просмотр"
          onClick={() => openQuickView(product.id)}
        >
          <EyeIcon size={18} />
        </button>
        <Link className="button button--secondary product-card__details-link" to={`/product/${product.id}`}>
          Подробнее
        </Link>
      </div>
    </article>
  );
}
