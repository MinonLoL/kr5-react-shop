import React from 'react';

export function AnnouncementBar() {
  return (
    <aside className="top-announcement" aria-label="Специальные предложения и доставка">
      <div className="top-announcement__inner">
        <span>🎲 Бесплатная доставка заказов от 3500 ₽ | Отправка по всей РФ</span>
        <span className="top-announcement__promo">
          Скидка 10% на первый заказ по промокоду <strong>KNIGHT2026</strong>
        </span>
        <a className="top-announcement__phone" href="tel:+74957774520">
          +7 (495) 777-45-20
        </a>
      </div>
    </aside>
  );
}
