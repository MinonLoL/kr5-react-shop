import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BoxIcon, DiceIcon, ShieldIcon, TruckIcon } from '../components/Icons';

const FAQ_ITEMS = [
  {
    q: 'Можно ли прийти в клуб одному и без знания правил?',
    a: 'Да! На открытых игротеках по четвергам и выходным в зале всегда работают гейм-мастера. Они подберут компанию по уровню опыта и объяснят правила любой игры за 10–15 минут.'
  },
  {
    q: 'Как работает бесплатная доставка и самовывоз?',
    a: 'Самовывоз из нашего шоурума на Дизайн-заводе всегда бесплатный — заказ собирается за 15 минут. Курьерская доставка по Москве бесплатна при сумме заказа от 3 500 ₽.'
  },
  {
    q: 'Все ли игры в магазине оригинальные?',
    a: 'Мы сотрудничаем напрямую с официальными российскими и зарубежными издательствами. Каждая коробка поставляется в заводской плёнке и с полной комплектацией.'
  },
  {
    q: 'Можно ли осмотреть коробку перед оплатой?',
    a: 'Да, при самовывозе в шоуруме и при получении у курьера вы можете проверить целостность коробки и пломб до оплаты картой, через СБП или наличными.'
  },
  {
    q: 'Как воспользоваться промокодом KNIGHT2026?',
    a: 'Добавьте нужные игры в корзину и перейдите по кнопке корзины на страницу оформления заявки — введите KNIGHT2026 в поле «Промокод на скидку», и итоговая сумма сразу уменьшится на 10%.'
  }
];

export function AboutPage() {
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    document.title = 'О нас и клубе «Ход конём» — настольные игры в Москве';
  }, []);

  return (
    <>
      <nav className="breadcrumbs" aria-label="Хлебные крошки">
        <Link className="breadcrumbs__link" to="/">Главная</Link>
        <span className="breadcrumbs__current">О нас</span>
      </nav>

      <section className="section">
        <h1>О магазине и клубе «Ход конём»</h1>
        <p>
          «Ход конём» — это место, где настольные игры выбирают с душой. Мы открыли первый шоурум в Москве в 2019 году,
          чтобы собрать под одной крышей лучшие мировые хиты, уютный клуб для живых партий и команду увлечённых
          гейм-мастеров, готовых подсказать идеальную коробку для любого вечера.
        </p>

        <div className="about-actions">
          <Link className="button button--primary" to="/catalog">
            Перейти в каталог
          </Link>
          <Link className="button button--secondary" to="/contacts">
            Контакты шоурума
          </Link>
        </div>

        <div className="trust-grid" aria-label="Показатели магазина и клуба">
          <article className="trust-card">
            <span className="trust-card__icon"><BoxIcon size={26} /></span>
            <h2 className="trust-card__title">500+ игр в наличии</h2>
            <p className="trust-card__desc">
              Семейные, карточные, детективные, компанейские и глубокие евростратегии на полках шоурума.
            </p>
          </article>

          <article className="trust-card">
            <span className="trust-card__icon"><DiceIcon size={26} /></span>
            <h2 className="trust-card__title">12 столов в клубе</h2>
            <p className="trust-card__desc">
              Более 120 открытых коробок в клубной библиотеке — можно попробовать игру перед покупкой.
            </p>
          </article>

          <article className="trust-card">
            <span className="trust-card__icon"><ShieldIcon size={26} /></span>
            <h2 className="trust-card__title">Прямые поставки</h2>
            <p className="trust-card__desc">
              Только сертифицированные оригинальные издания от проверенных издательств без подделок.
            </p>
          </article>

          <article className="trust-card">
            <span className="trust-card__icon"><TruckIcon size={26} /></span>
            <h2 className="trust-card__title">Быстрая доставка</h2>
            <p className="trust-card__desc">
              Бережная упаковка в плотный картон, курьер по Москве от 1 дня и самовывоз за 15 минут.
            </p>
          </article>
        </div>
      </section>

      <section className="section" aria-labelledby="about-club-title">
        <h2 className="section__title" id="about-club-title">Как устроен наш шоурум и клуб</h2>
        <div className="contacts-grid">
          <article className="contact-card">
            <h3 className="contact-card__title">🎲 Открытые игротеки</h3>
            <p>
              Три раза в неделю мы превращаем второй этаж на Дизайн-заводе в живой клуб.
              В четверг вечером собираются любители быстрых пати-игр, а по выходным идут долгие турнирные и сюжетные партии.
            </p>
            <p>
              <strong>График клуба:</strong> Чт (18:00–22:00), Сб–Вс (12:00–21:00).
            </p>
          </article>

          <article className="contact-card">
            <h3 className="contact-card__title">🧭 Помощь в подборе</h3>
            <p>
              Не нужно часами изучать обзоры — расскажите консультанту, сколько будет человек, какой у компании опыт
              и сколько времени есть на партию. Мы предложим 2–3 точных варианта и покажем компоненты вживую.
            </p>
            <p>
              А если выбираете онлайн, в <Link to="/catalog">каталоге</Link> есть фильтр и кубик случайного выбора.
            </p>
          </article>

          <article className="contact-card">
            <h3 className="contact-card__title">🎁 Подарки под ключ</h3>
            <p>
              Подберём игру на день рождения, новоселье или корпоративный вечер, укомплектуем плотными протекторами
              и оформим в фирменную крафтовую обёртку с сургучной печатью.
            </p>
            <p>
              Оформление подарочной упаковки доступно прямо в корзине при заказе.
            </p>
          </article>
        </div>

        <div className="route-box">
          <h3>Как проходит ваш визит в «Ход конём»</h3>
          <ol className="route-steps">
            <li><strong>Выбираете стол и игру:</strong> берёте любую коробку с клубного стеллажа или приносите свою.</li>
            <li><strong>Осваиваете правила за 10 минут:</strong> мастер объяснит базовые механики без долгого чтения буклетов.</li>
            <li><strong>Наслаждаетесь партией:</strong> удобные большие столы, мягкое освещение и тёплый чай для гостей.</li>
            <li><strong>Забираете хит домой со скидкой:</strong> по промокоду <code>KNIGHT2026</code> действует скидка 10% на заказ.</li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="about-faq-title">
        <h2 className="section__title" id="about-faq-title">Частые вопросы</h2>
        <div className="faq-list">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className={`faq-item${isOpen ? ' faq-item--open' : ''}`}>
                <button
                  type="button"
                  className="faq-question"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                >
                  <span>{item.q}</span>
                  <span className="faq-chevron" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div className="faq-answer">
                    <p>{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <aside className="aside-info">
        <h2>Готовы выбрать следующую игру?</h2>
        <p>
          Загляните в наш каталог новинок и проверенных хитов или перейдите в корзину, чтобы оформить доставку.
        </p>
        <div className="about-actions" style={{ marginBottom: 0 }}>
          <Link className="button button--primary" to="/catalog">Открыть каталог</Link>
          <Link className="button button--secondary" to="/order">Перейти к заявке</Link>
        </div>
      </aside>
    </>
  );
}
