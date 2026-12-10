import React from 'react';
import { useShop } from '../context/ShopContext';
import { PRODUCTS_MAP } from '../data/products';
import { ScaleIcon } from './Icons';

export function CompareBar() {
  const { compareIds, removeFromCompare, clearCompare, openCompare } = useShop();

  if (compareIds.length === 0) return null;

  const items = compareIds.map((id) => PRODUCTS_MAP[id]).filter(Boolean);
  if (items.length === 0) return null;

  return (
    <aside className="compare-bar" aria-label="Панель сравнения настольных игр">
      <div className="compare-bar__inner">
        <div className="compare-bar__info">
          <span className="compare-bar__title">
            <ScaleIcon size={18} />
            Сравнение ({items.length}/3):
          </span>
          <div className="compare-bar__chips">
            {items.map((item) => (
              <span key={item.id} className="compare-chip">
                <span className="compare-chip__name">{item.title}</span>
                <button
                  type="button"
                  className="compare-chip__remove"
                  aria-label={`Убрать ${item.title} из сравнения`}
                  onClick={() => removeFromCompare(item.id)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="compare-bar__actions">
          <button type="button" className="button button--secondary compare-bar__clear" onClick={clearCompare}>
            Очистить
          </button>
          <button
            type="button"
            className="button button--primary compare-bar__open"
            onClick={openCompare}
          >
            Сравнить
          </button>
        </div>
      </div>
    </aside>
  );
}
