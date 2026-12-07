import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { UserIcon } from './Icons';

export function ProfileModal() {
  const dialogRef = useRef(null);
  const navigate = useNavigate();
  const { isProfileOpen, closeProfile, wishlistCount, lastOrder } = useShop();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isProfileOpen) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isProfileOpen]);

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
      closeProfile();
    }
  }

  function handleGoWishlist() {
    closeProfile();
    navigate('/catalog?filter=wishlist');
  }

  const orderId = lastOrder?.id || '№ХК-8492';
  const orderStatus = lastOrder?.status || 'Доставлен';
  const orderDetails =
    lastOrder?.details || '«Покорение Марса», «Кодовые имена» • 5 480 ₽ (оплачен картой онлайн)';

  return (
    <dialog
      ref={dialogRef}
      className="profile-dialog"
      id="profile-dialog"
      aria-labelledby="profile-user-name"
      onCancel={closeProfile}
      onClick={handleBackdropClick}
    >
      <div className="profile-dialog__header">
        <div className="profile-dialog__user-wrap">
          <div className="profile-dialog__avatar" aria-hidden="true">
            <UserIcon size={28} />
          </div>
          <div>
            <h3 className="profile-dialog__name" id="profile-user-name">
              Александр Волков
            </h3>
            <span className="profile-dialog__badge">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
              Магистр настолок
            </span>
          </div>
        </div>
        <button
          className="profile-dialog__close"
          type="button"
          aria-label="Закрыть профиль"
          onClick={closeProfile}
        >
          ×
        </button>
      </div>

      <div className="profile-dialog__stat-box">
        <div className="profile-stat-item">
          <span className="profile-stat-item__value">500 ₽</span>
          <span className="profile-stat-item__label">Бонусный счёт</span>
        </div>
        <div className="profile-stat-item">
          <span className="profile-stat-item__value">7%</span>
          <span className="profile-stat-item__label">Клубная скидка</span>
        </div>
        <div className="profile-stat-item">
          <span className="profile-stat-item__value">{wishlistCount}</span>
          <span className="profile-stat-item__label">В вишлисте</span>
        </div>
      </div>

      <h4 className="profile-dialog__section-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
        Последний заказ
      </h4>
      <div className="profile-order-card">
        <div className="profile-order-card__header">
          <span className="profile-order-card__id">Заказ {orderId}</span>
          <span className="profile-order-card__status">{orderStatus}</span>
        </div>
        <p className="profile-order-card__details">{orderDetails}</p>
      </div>

      <h4 className="profile-dialog__section-title">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        Основной адрес доставки
      </h4>
      <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--color-muted)' }}>
        г. Москва, ул. Арбат, д. 24, кв. 12 (домофон 12В)
      </p>

      <div className="profile-dialog__footer">
        <button
          className="button button--secondary"
          type="button"
          style={{ flex: 1, textAlign: 'center' }}
          onClick={handleGoWishlist}
        >
          Мой вишлист
        </button>
        <button
          className="button button--primary"
          type="button"
          style={{ flex: 1 }}
          onClick={closeProfile}
        >
          Готово
        </button>
      </div>
    </dialog>
  );
}
