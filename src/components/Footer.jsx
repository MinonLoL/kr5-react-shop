import React from 'react';
import { Link } from 'react-router-dom';
import { ChessKnightIcon } from './Icons';

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__col">
            <p className="site-footer__brand">
              <ChessKnightIcon className="site-footer__brand-icon" size={24} />
              Ход конём
            </p>
            <p className="site-footer__tagline">
              Флагманский магазин настольных игр и клуб любителей настолок в Москве.
            </p>
            <p className="site-footer__info">
              📍 г. Москва, ул. Большая Новодмитровская, 36, стр. 2<br />
              🕒 Ежедневно с 10:00 до 22:00<br />
              📞 <a href="tel:+74957774520">+7 (495) 777-45-20</a><br />
              ✉️ <a href="mailto:info@hod-konem.ru">info@hod-konem.ru</a>
            </p>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__title">Каталог игр</h3>
            <ul className="site-footer__links">
              <li><Link to="/catalog?q=стратег">Семейные стратегии</Link></li>
              <li><Link to="/catalog?q=вечерин">Игры для вечеринок</Link></li>
              <li><Link to="/catalog?q=карточ">Карточные игры и филлеры</Link></li>
              <li><Link to="/catalog?category=popular">Популярные хиты</Link></li>
              <li><Link to="/catalog?category=new">Новинки и предзаказы</Link></li>
              <li><Link to="/catalog?category=discount">Акции и скидки</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__title">Покупателям</h3>
            <ul className="site-footer__links">
              <li><Link to="/catalog">Каталог товаров</Link></li>
              <li><Link to="/order">Оформление заявки</Link></li>
              <li><Link to="/contacts">Контакты и шоурум</Link></li>
              <li><Link to="/contacts">Схема проезда на карте</Link></li>
            </ul>
          </div>

          <div className="site-footer__col">
            <h3 className="site-footer__title">Безопасная оплата</h3>
            <p className="site-footer__desc">Принимаем все популярные и безопасные способы расчётов без комиссии:</p>
            <div className="payment-badges" aria-label="Способы оплаты">
              <span className="payment-badge" title="Платёжная система МИР">
                <svg width="34" height="18" viewBox="0 0 48 24" fill="none" aria-hidden="true">
                  <rect width="48" height="24" rx="4" fill="#0083ca" />
                  <path d="M8 7h3.5l3 6.5 3-6.5h3.5v10h-3v-5.5l-2.5 5.5h-2L11 11.5V17H8V7z" fill="#ffffff" />
                  <path d="M23 7h3v10h-3V7zm8 0h4.5c2.5 0 4 1.5 4 3.5s-1.5 3.5-4 3.5H34v3h-3V7zm3 4.5h1.5c.8 0 1.5-.4 1.5-1s-.7-1-1.5-1H34v2z" fill="#4bae4f" />
                </svg>
                МИР
              </span>
              <span className="payment-badge" title="Система быстрых платежей">
                <svg width="20" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 18l6-12 4 4-6 10-4-2z" fill="#0079C2" />
                  <path d="M14 6l6 6-4 4-4-4 2-6z" fill="#FFCC00" />
                  <path d="M8 20l4-2 6-8-2-2-8 12z" fill="#E41F26" />
                </svg>
                СБП
              </span>
              <span className="payment-badge" title="Visa">
                <svg width="34" height="18" viewBox="0 0 48 24" fill="none" aria-hidden="true">
                  <rect width="48" height="24" rx="4" fill="#1434cb" />
                  <path d="M16 17l2.5-10h2.5L18.5 17H16zm10.5-9.8c-.5-.2-1.3-.4-2.3-.4-2.5 0-4.3 1.3-4.3 3.2 0 1.4 1.3 2.2 2.2 2.7 1 .5 1.3.8 1.3 1.2 0 .7-.8 1-1.6 1-.9 0-1.5-.1-2.3-.5l-.3-.2-.3 1.9c.5.2 1.5.4 2.5.4 2.7 0 4.5-1.3 4.5-3.3 0-1.1-.7-2-2.2-2.7-.9-.5-1.5-.8-1.5-1.3 0-.4.5-.9 1.5-.9.8 0 1.4.2 1.8.4l.2.1.3-1.6zm6.8-.2h-2c-.6 0-1 .2-1.3.9L26 17h2.6l.5-1.5h3.2l.3 1.5h2.3l-2-10zm-2.5 6.6l1-2.8.6 2.8h-1.6zM13.7 7H11l-3.5 10h2.6l.5-1.5h.3c.3.5 1.2 1.5 2.8 1.5 2.4 0 4.3-2 4.3-5 0-3.3-2.1-5-4.3-5z" fill="#ffffff" />
                </svg>
                Visa
              </span>
              <span className="payment-badge" title="MasterCard">
                <svg width="28" height="18" viewBox="0 0 36 24" fill="none" aria-hidden="true">
                  <rect width="36" height="24" rx="4" fill="#252525" />
                  <circle cx="14" cy="12" r="7" fill="#eb001b" />
                  <circle cx="22" cy="12" r="7" fill="#f79e1b" fillOpacity="0.9" />
                </svg>
                MasterCard
              </span>
              <span className="payment-badge" title="Оплата при получении курьеру">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                При получении
              </span>
            </div>
            <p className="site-footer__security">🔒 256-bit SSL шифрование данных</p>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p>&copy; 2026 Ход конём. Все права защищены. Цены на сайте носят информационный характер и не являются публичной офертой.</p>
        </div>
      </div>
    </footer>
  );
}
