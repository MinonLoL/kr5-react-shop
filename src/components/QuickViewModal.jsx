import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatRub, PRODUCTS_MAP } from '../data/products';
import { AgeIcon, PlayersIcon, ScaleIcon, TimeIcon } from './Icons';

export function QuickViewModal() {
  const dialogRef = useRef(null);
  const {
    quickViewId,
    closeQuickView,
    addToCart,
    isInCompare,
    toggleCompare
  } = useShop();

  const product = quickViewId ? PRODUCTS_MAP[quickViewId] : null;
  const [bundle, setBundle] = useState('standard');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setBundle('standard');
    setQty(1);
  }, [quickViewId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (product) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [product]);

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
      closeQuickView();
    }
  }

  if (!product) {
    return <dialog ref={dialogRef} className="profile-dialog shop-modal" id="quick-view-dialog" />;
  }

  const maxQty = product.maxQty || 14;
  const unitPrice = product.price + (bundle === 'extended' ? Number(product.extendedAdd || 0) : 0);
  const totalPrice = unitPrice * qty;
  const compared = isInCompare(product.id);

  function handleAdd() {
    addToCart(product.id, qty, bundle);
    closeQuickView();
  }

  return (
    <dialog
      ref={dialogRef}
      className="profile-dialog shop-modal"
      id="quick-view-dialog"
      aria-labelledby="quick-view-title"
      onCancel={closeQuickView}
      onClick={handleBackdropClick}
    >
      <div className="profile-dialog__header">
        <div>
          <span className="quick-view__category">{product.categoryLabel} · {product.sku}</span>
          <h3 className="profile-dialog__name" id="quick-view-title" style={{ marginTop: 4 }}>
            {product.title}
          </h3>
        </div>
        <button
          className="profile-dialog__close"
          type="button"
          aria-label="Закрыть быстрый просмотр"
          onClick={closeQuickView}
        >
          ×
        </button>
      </div>

      <div className="quick-view-grid">
        <div className="quick-view__media">
          <img
            src={product.image}
            alt={product.alt}
            width="480"
            height="360"
            className="quick-view__img"
          />
          <p className={`product-card__stock ${product.inStock ? 'product-card__stock--in' : 'product-card__stock--order'}`} style={{ marginTop: 10 }}>
            {product.stockShort}
          </p>
        </div>

        <div className="quick-view__body">
          <p className="product-card__rating" style={{ marginTop: 0 }}>
            <span role="img" aria-label="Рейтинг">★★★★★</span> {product.shortReviewsLabel}
          </p>
          <p className="quick-view__desc">{product.shortDesc}</p>

          <ul className="product-card__features" style={{ marginBottom: 14 }}>
            <li><PlayersIcon /> {product.players}</li>
            <li><AgeIcon /> {product.age}</li>
            <li><TimeIcon /> {product.duration}</li>
          </ul>

          <div className="quick-view__bundles">
            <label className={`quick-view__bundle${bundle === 'standard' ? ' quick-view__bundle--active' : ''}`}>
              <input
                type="radio"
                name="qv-bundle"
                value="standard"
                checked={bundle === 'standard'}
                onChange={() => setBundle('standard')}
              />
              <span>Базовое издание</span>
              <strong>{formatRub(product.price)}</strong>
            </label>
            <label className={`quick-view__bundle${bundle === 'extended' ? ' quick-view__bundle--active' : ''}`}>
              <input
                type="radio"
                name="qv-bundle"
                value="extended"
                checked={bundle === 'extended'}
                onChange={() => setBundle('extended')}
              />
              <span>{product.extendedName}</span>
              <strong>+{formatRub(product.extendedAdd)}</strong>
            </label>
          </div>

          <div className="quick-view__buy-row">
            <div className="checkout-cart-qty" role="group" aria-label="Количество">
              <button
                type="button"
                className="checkout-cart-qty__btn"
                aria-label="Уменьшить количество"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span className="checkout-cart-qty__val">{qty}</span>
              <button
                type="button"
                className="checkout-cart-qty__btn"
                aria-label="Увеличить количество"
                onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
              >
                +
              </button>
            </div>
            <button type="button" className="button button--primary" style={{ flex: 1 }} onClick={handleAdd}>
              В корзину • {formatRub(totalPrice)}
            </button>
          </div>

          <div className="quick-view__links">
            <button
              type="button"
              className="button button--secondary"
              onClick={() => toggleCompare(product.id, product.title)}
            >
              <ScaleIcon size={16} />
              {compared ? 'В сравнении ✓' : 'Сравнить'}
            </button>
            <Link
              to={`/product/${product.id}`}
              className="button button--secondary"
              onClick={closeQuickView}
            >
              Полная карточка →
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
