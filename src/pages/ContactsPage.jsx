import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';

export function ContactsPage() {
  useEffect(() => {
    document.title = 'Контакты и шоурум — Ход конём';
  }, []);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">Контакты</span>
      </nav>

      <section className="section">
        <h1>Контакты магазина и клуба «Ход конём»</h1>
        <p>
          Мы всегда рады проконсультировать вас по выбору настольных игр, помочь с оформлением заказа,
          а также приглашаем в наш просторный клуб игротек для партий в любимые хиты и горячие новинки.
        </p>

        <div className="contacts-grid">
          <article className="contact-card">
            <h2 className="contact-card__title">📞 Отдел продаж</h2>
            <p>Консультации по ассортименту, наличию и статусу доставки заказов:</p>
            <p>
              <strong>Телефон:</strong> <a href="tel:+74957774520">+7 (495) 777-45-20</a><br />
              <strong>Электронная почта:</strong> <a href="mailto:info@hod-konem.ru">info@hod-konem.ru</a><br />
              <strong>Режим работы:</strong> ежедневно с 10:00 до 22:00
            </p>
          </article>

          <article className="contact-card">
            <h2 className="contact-card__title">🎲 Клуб игротек</h2>
            <p>Бронирование столов, расписание открытых турниров и игротек:</p>
            <p>
              <strong>Телефон:</strong> <a href="tel:+74957774521">+7 (495) 777-45-21</a><br />
              <strong>Электронная почта:</strong> <a href="mailto:club@hod-konem.ru">club@hod-konem.ru</a><br />
              <strong>Игротеки:</strong> Четверг (18:00–22:00), Суббота и Воскресенье (12:00–21:00)
            </p>
          </article>

          <article className="contact-card">
            <h2 className="contact-card__title">📍 Шоурум в Москве</h2>
            <p>Флагманский магазин, пункт выдачи заказов и клуб настолок:</p>
            <p>
              <strong>Адрес:</strong> г. Москва, ул. Большая Новодмитровская, д. 36, стр. 2<br />
              <strong>Ориентир:</strong> Дизайн-завод, вход №4, 2 этаж<br />
              <strong>Метро:</strong> «Дмитровская» (5 минут пешком)
            </p>
          </article>
        </div>

        <section className="section" aria-label="Яндекс Карта с адресом магазина">
          <h2 className="section__title">Флагманский шоурум на Яндекс Картах</h2>
          <p>
            Наш адрес: <strong>г. Москва, ул. Большая Новодмитровская, д. 36, стр. 2</strong> (территория Дизайн-завода, вход №4, 2 этаж).
          </p>

          <div className="map-container">
            <iframe
              src="https://yandex.ru/map-widget/v1/?ll=37.585500%2C55.805200&z=16&pt=37.585500,55.805200,pm2rdm"
              width="100%"
              height="450"
              frameBorder="0"
              allowFullScreen
              title="Яндекс Карта: Магазин настольных игр Ход конём, Москва, ул. Большая Новодмитровская, 36"
            />
          </div>

          <div style={{ marginTop: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <a
              className="button button--primary"
              href="https://yandex.ru/maps/?text=%D0%9C%D0%BE%D1%81%D0%BA%D0%B2%D0%B0%2C+%D0%91%D0%BE%D0%BB%D1%8C%D1%88%D0%B0%D1%8F+%D0%9D%D0%BE%D0%B2%D0%BE%D0%B4%D0%BC%D0%B8%D1%82%D1%80%D0%BE%D0%B2%D1%81%D0%BA%D0%B0%D1%8F+%D0%B4%D0%BE%D0%BC+36+%D1%81%D1%82%D1%80%D0%BE%D0%B5%D0%BD%D0%B8%D0%B5+2"
              target="_blank"
              rel="noopener noreferrer"
            >
              📍 Построить маршрут в Яндекс Картах
            </a>
          </div>
        </section>

        <div className="route-box">
          <h2>Как добраться до магазина «Ход конём»</h2>
          <ol className="route-steps">
            <li><strong>От станции метро «Дмитровская» (выход №4):</strong> пройти прямо 50 метров по Бутырской улице до пересечения с Новодмитровской улицей.</li>
            <li><strong>Пеший маршрут (около 350 метров):</strong> повернуть направо на Большую Новодмитровскую улицу и двигаться прямо вдоль арт-пространства Дизайн-завод.</li>
            <li><strong>Вход в магазин:</strong> войдите через арку на территорию Дизайн-завода, корпус 2, вход №4 со стороны главной площади. Поднимитесь по лестнице на 2 этаж к вывеске «Ход конём».</li>
            <li><strong>Для автомобилистов:</strong> городская парковка на Большой Новодмитровской улице либо гостевой паркинг на территории Дизайн-завода со стороны улицы Складочной.</li>
          </ol>
        </div>

        <div className="aside-info">
          <h2>Реквизиты организации</h2>
          <p>
            <strong>ООО «Ход Конём Ритейл»</strong><br />
            ОГРН: 1247700123456 · ИНН: 7715987654 · КПП: 771501001<br />
            Юридический адрес: 127015, г. Москва, ул. Большая Новодмитровская, д. 36, стр. 2, пом. 12<br />
            Расчётный счёт: 40702810900000123456 в АО «Тинькофф Банк» · БИК: 044525974
          </p>
        </div>
      </section>

      <section className="section" id="feedback">
        <h2 className="section__title">Обратная связь и заявка</h2>
        <p>Остались вопросы по наличию конкретного издания или хотите оформить заказ? Перейдите к форме оформления заявки.</p>
        <Link className="button button--primary" to="/order">
          Перейти к оформлению заказа
        </Link>
      </section>
    </>
  );
}
