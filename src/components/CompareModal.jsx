import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { formatRub, PRODUCTS_MAP } from '../data/products';
import { ScaleIcon } from './Icons';

export function CompareModal() {
  const dialogRef = useRef(null);
  const {
    compareIds,
    isCompareOpen,
    closeCompare,
    removeFromCompare,
    clearCompare,
    addToCart
  } = useShop();

  const items = compareIds.map((id) => PRODUCTS_MAP[id]).filter(Boolean);

  useEffect(() => {
    if (isCompareOpen && items.length === 0) {
      closeCompare();
    }
  }, [isCompareOpen, items.length, closeCompare]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isCompareOpen && items.length > 0) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isCompareOpen, items.length]);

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
      closeCompare();
    }
  }

  const minPrice = items.length > 1 ? Math.min(...items.map((p) => p.price)) : null;
  const maxRating = items.length > 1 ? Math.max(...items.map((p) => p.rating)) : null;

  return (
    <dialog
      ref={dialogRef}
      className="profile-dialog shop-modal shop-modal--wide"
      id="compare-dialog"
      aria-labelledby="compare-modal-title"
      onCancel={closeCompare}
      onClick={handleBackdropClick}
    >
      <div className="profile-dialog__header">
        <div className="profile-dialog__user-wrap">
          <div className="profile-dialog__avatar" aria-hidden="true">
            <ScaleIcon size={24} />
          </div>
          <div>
            <h3 className="profile-dialog__name" id="compare-modal-title">
              Сравнение настольных игр
            </h3>
            <span className="profile-dialog__badge">
              Выбрано игр: {items.length} из 3
            </span>
          </div>
        </div>
        <button
          className="profile-dialog__close"
          type="button"
          aria-label="Закрыть сравнение"
          onClick={closeCompare}
        >
          ×
        </button>
      </div>

      {items.length > 0 && (
        <div className="table-wrapper">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Параметр</th>
                {items.map((item) => (
                  <th key={item.id}>
                    <div className="compare-col-head">
                      <img src={item.image} alt={item.title} width="84" height="64" className="compare-col-head__img" />
                      <Link to={`/product/${item.id}`} className="compare-col-head__title" onClick={closeCompare}>
                        {item.title}
                      </Link>
                      <button
                        type="button"
                        className="compare-col-head__remove"
                        onClick={() => removeFromCompare(item.id)}
                      >
                        Убрать
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Цена</th>
                {items.map((item) => (
                  <td key={item.id}>
                    <strong className="compare-price">{formatRub(item.price)}</strong>
                    {item.oldPrice && <s className="compare-old-price">{formatRub(item.oldPrice)}</s>}
                    {minPrice !== null && item.price === minPrice && (
                      <span className="compare-best-tag">Лучшая цена</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Рейтинг</th>
                {items.map((item) => (
                  <td key={item.id}>
                    ★ {item.rating} ({item.reviewsCount} отз.)
                    {maxRating !== null && item.rating === maxRating && (
                      <span className="compare-best-tag">Топ рейтинг</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <th>Категория</th>
                {items.map((item) => (
                  <td key={item.id}>{item.categoryLabel}</td>
                ))}
              </tr>
              <tr>
                <th>Игроки</th>
                {items.map((item) => (
                  <td key={item.id}>{item.players}</td>
                ))}
              </tr>
              <tr>
                <th>Возраст</th>
                {items.map((item) => (
                  <td key={item.id}>{item.age}</td>
                ))}
              </tr>
              <tr>
                <th>Время партии</th>
                {items.map((item) => (
                  <td key={item.id}>{item.duration}</td>
                ))}
              </tr>
              <tr>
                <th>Издательство</th>
                {items.map((item) => (
                  <td key={item.id}>{item.publisher}</td>
                ))}
              </tr>
              <tr>
                <th>Наличие</th>
                {items.map((item) => (
                  <td key={item.id}>{item.stockShort}</td>
                ))}
              </tr>
              <tr>
                <th>Расширенная версия</th>
                {items.map((item) => (
                  <td key={item.id}>
                    {item.extendedName} (+{formatRub(item.extendedAdd)})
                  </td>
                ))}
              </tr>
              <tr>
                <th>Покупка</th>
                {items.map((item) => (
                  <td key={item.id}>
                    <button
                      type="button"
                      className="button button--primary compare-buy-btn"
                      onClick={() => addToCart(item.id, 1, 'standard')}
                    >
                      В корзину
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div className="profile-dialog__footer">
        <button type="button" className="button button--secondary" onClick={clearCompare}>
          Очистить список
        </button>
        <button type="button" className="button button--primary" onClick={closeCompare}>
          Закрыть
        </button>
      </div>
    </dialog>
  );
}
