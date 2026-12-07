import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeroEmbers } from '../components/HeroEmbers';
import { BoltIcon, BoxIcon, DiceIcon, ShieldIcon, TruckIcon } from '../components/Icons';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { PRODUCTS_MAP } from '../data/products';

const POPULAR_IDS = ['carcassonne', 'catan', 'mars'];

export function HomePage() {
  const { showToast } = useShop();
  const heroRef = useRef(null);
  const badgeRef = useRef(null);
  const pictureRef = useRef(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    document.title = 'Ход конём — интернет-магазин настольных игр в Москве и по РФ';
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    function handleMove(e) {
      const rect = hero.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      if (badgeRef.current) {
        badgeRef.current.style.transform = `rotate(-7deg) translate3d(${(-dx * 12).toFixed(1)}px, ${(-dy * 10).toFixed(1)}px, 0)`;
      }
      if (pictureRef.current) {
        pictureRef.current.style.transform = `translate3d(${(dx * 14).toFixed(1)}px, ${(dy * 10).toFixed(1)}px, 0)`;
      }
    }

    function handleLeave() {
      if (badgeRef.current) badgeRef.current.style.transform = '';
      if (pictureRef.current) pictureRef.current.style.transform = '';
    }

    hero.addEventListener('mousemove', handleMove);
    hero.addEventListener('mouseleave', handleLeave);
    return () => {
      hero.removeEventListener('mousemove', handleMove);
      hero.removeEventListener('mouseleave', handleLeave);
    };
  }, []);

  function handleNewsletterSubmit(e) {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    showToast('Спасибо за подписку! Промокод KNIGHT2026 активирован.');
    setNewsletterEmail('');
  }

  return (
    <>
      <section className="hero" ref={heroRef}>
        <HeroEmbers heroRef={heroRef} />
        <div className="hero__content">
          <div className="hero__badge" aria-hidden="true" ref={badgeRef}>
            <svg className="hero__crown-svg" width="60" height="42" viewBox="0 0 60 42" fill="none">
              <path d="M6 14L1 11" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M8 22L2 23" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M52 11L58 8" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M54 18L59 19" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M49 26L55 29" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M12 30L16 12L24 22L31 6L37 22L45 12L49 30" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12 30C24 33 37 33 49 30" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
              <path d="M18 35C27 37 36 37 44 35" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M22 39C28 40.5 34 40.5 40 39" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>

          <h1 className="hero__title">
            <span className="hero__title-line">Ход</span>
            <span className="hero__title-line hero__title-line--second">конём</span>
            <svg className="hero__swoosh" viewBox="0 0 260 20" fill="none" aria-hidden="true">
              <path d="M3 13C45 18 135 20 255 4C175 14 75 16 3 13Z" fill="#f59e0b" />
            </svg>
          </h1>

          <p className="hero__subtitle">Настольные игры для больших и маленьких побед!</p>

          <div className="hero__actions">
            <Link className="button button--primary hero__cta-btn" to="/catalog">
              Перейти в каталог <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="hero__features" aria-label="Преимущества магазина">
            <div className="hero__feature">
              <div className="hero__feature-icon" aria-hidden="true">
                <DiceIcon size={20} />
              </div>
              <span className="hero__feature-text">
                Огромный<br />выбор игр
              </span>
            </div>

            <div className="hero__feature">
              <div className="hero__feature-icon" aria-hidden="true">
                <TruckIcon size={20} />
              </div>
              <span className="hero__feature-text">
                Быстрая<br />доставка
              </span>
            </div>

            <div className="hero__feature">
              <div className="hero__feature-icon" aria-hidden="true">
                <ShieldIcon size={20} />
              </div>
              <span className="hero__feature-text">
                Гарантия<br />качества
              </span>
            </div>
          </div>
        </div>

        <picture className="hero__picture" ref={pictureRef}>
          <source media="(min-width: 1200px)" srcSet="images/hero-desktop.jpg" />
          <source media="(min-width: 768px)" srcSet="images/hero-tablet.jpg" />
          <img
            src="images/hero-mobile.jpg"
            alt="Резной деревянный шахматный конь в золотой короне, кубики и настольные игры"
            width="600"
            height="450"
            className="hero__image"
          />
        </picture>
      </section>

      <section className="section category-chips-section" aria-label="Быстрый выбор категорий">
        <h2 className="section__title">Популярные категории</h2>
        <div className="category-chips">
          <Link className="category-chip" to="/catalog?category=popular">Популярные хиты</Link>
          <Link className="category-chip" to="/catalog?category=new">Свежие новинки</Link>
          <Link className="category-chip" to="/catalog?category=discount">Акции и скидки</Link>
          <Link className="category-chip" to="/catalog?q=стратег">Стратегии</Link>
          <Link className="category-chip" to="/catalog?q=вечерин">Для вечеринок</Link>
          <Link className="category-chip" to="/catalog?q=кооператив">Кооперативные</Link>
          <Link className="category-chip" to="/catalog?q=фантаст">Фантастика</Link>
        </div>
      </section>

      <section className="section" id="advantages">
        <h2 className="section__title">Преимущества магазина</h2>
        <ul className="advantages-list">
          <li>более 500 популярных и редких настольных изданий в наличии;</li>
          <li>только оригинальные сертифицированные коробки от официальных издателей;</li>
          <li>быстрая курьерская доставка по городу и отправка по всей России;</li>
          <li>бесплатные консультации гейм-мастеров по подбору игр.</li>
        </ul>
      </section>

      <section className="section" id="popular">
        <h2 className="section__title">Популярные товары</h2>
        <div className="products-grid">
          {POPULAR_IDS.map((id) => {
            const prod = PRODUCTS_MAP[id];
            return (
              <ProductCard
                key={prod.id}
                product={prod}
                descriptionOverride={prod.homeDesc || prod.shortDesc}
              />
            );
          })}
        </div>
      </section>

      <section className="section promo-banner">
        <div className="promo-banner__content">
          <span className="promo-banner__badge">Хит сезона со скидкой</span>
          <h2 className="promo-banner__title">Каркассон. Королевский подарок</h2>
          <p className="promo-banner__text">
            Большой подарочный набор: базовая игра и 4 официальных расширения («Таверны и соборы», «Купцы и зодчие», «Аббат», «Река») в одной коробке.
            Идеальный выбор для подарка и тёплых семейных вечеров.
          </p>
          <div className="promo-banner__price">
            <span className="promo-banner__current-price">3 990 руб.</span>
            <s className="promo-banner__old-price">4 990 руб.</s>
            <span className="promo-banner__discount">Экономия 1000 ₽ (-20%)</span>
          </div>
          <div className="promo-banner__actions">
            <Link className="button button--primary" to="/order?add=carcassonne&bundle=extended">
              Оформить заказ
            </Link>
            <Link className="button button--secondary" to="/product/carcassonne">
              Подробнее об игре
            </Link>
          </div>
        </div>
      </section>

      <section className="section trust-section" aria-label="Гарантии магазина">
        <h2 className="section__title">Почему выбирают «Ход конём»</h2>
        <div className="trust-grid">
          <article className="trust-card">
            <div className="trust-card__icon" aria-hidden="true">
              <ShieldIcon />
            </div>
            <h3 className="trust-card__title">100% Оригиналы</h3>
            <p className="trust-card__desc">
              Сотрудничаем напрямую с официальными издательствами Hobby World, GaGa Games, Crowd Games и Лавка Игр.
            </p>
          </article>
          <article className="trust-card">
            <div className="trust-card__icon" aria-hidden="true">
              <BoxIcon />
            </div>
            <h3 className="trust-card__title">Бронебойная упаковка</h3>
            <p className="trust-card__desc">
              Упаковываем каждую коробку в 3 слоя воздушно-пузырьковой плёнки с защитными картонными уголками.
            </p>
          </article>
          <article className="trust-card">
            <div className="trust-card__icon" aria-hidden="true">
              <BoltIcon />
            </div>
            <h3 className="trust-card__title">Быстрая доставка</h3>
            <p className="trust-card__desc">
              Курьером в день заказа по Москве. Доставка СДЭК, Boxberry и Почтой России во все регионы за 1–3 дня.
            </p>
          </article>
          <article className="trust-card">
            <div className="trust-card__icon" aria-hidden="true">
              <DiceIcon />
            </div>
            <h3 className="trust-card__title">Клуб и игротеки</h3>
            <p className="trust-card__desc">
              Большая игротека в шоуруме на Дмитровской. Приходите пробовать новинки перед покупкой бесплатно.
            </p>
          </article>
        </div>
      </section>

      <section className="section reviews" id="reviews">
        <h2 className="section__title">Отзывы покупателей</h2>
        <p className="reviews__summary">Средняя оценка магазина: 4.9 из 5 на основе 480 проверенных отзывов.</p>

        <div className="reviews__list">
          <article className="review-card">
            <p className="review-card__text">
              «Превосходный магазин! Заказывал Каркассон и Колонизаторов: коробки упакованы идеально, уголки целые, доставка по Москве на следующий день.»
            </p>
            <p className="review-card__author">Константин Смирнов, г. Москва</p>
            <span className="review-card__rating" role="img" aria-label="Оценка 5 из 5">★★★★★</span>
          </article>

          <article className="review-card">
            <p className="review-card__text">
              «Ребята из клуба помогли разобраться в правилах "Покорения Марса", после чего сразу взяли коробку домой. Спасибо за экспертность и тёплую атмосферу!»
            </p>
            <p className="review-card__author">Елена и Дмитрий, г. Мытищи</p>
            <span className="review-card__rating" role="img" aria-label="Оценка 5 из 5">★★★★★</span>
          </article>

          <article className="review-card">
            <p className="review-card__text">
              «Очень удобный каталог с реальными фильтрами. Отправили СДЭКом в Екатеринбург за 2 дня. Однозначно лучший профильный магазин настолок.»
            </p>
            <p className="review-card__author">Артём Васильев, г. Екатеринбург</p>
            <span className="review-card__rating" role="img" aria-label="Оценка 5 из 5">★★★★★</span>
          </article>
        </div>
      </section>

      <section className="section faq" id="faq">
        <h2 className="section__title">Частые вопросы</h2>

        <details className="faq__item">
          <summary className="faq__question">Как пошагово оформить заявку или заказ?</summary>
          <div className="faq__answer">
            <p>Процесс оформления полностью оптимизирован и занимает не более двух минут:</p>
            <ol>
              <li>
                <strong>Выбор товара:</strong> перейдите в каталог или выберите позицию из блока «Популярные товары», после чего нажмите кнопку <em>«В корзину»</em>.
              </li>
              <li>
                <strong>Заполнение контактных данных:</strong> на странице оформления укажите ваше имя, контактный телефон и актуальный e-mail.
              </li>
              <li>
                <strong>Дополнительные пожелания:</strong> укажите способ получения, комментарий для курьера или примените промокод <code>KNIGHT2026</code>.
              </li>
              <li>
                <strong>Подтверждение:</strong> после отправки формы системе присваивается уникальный номер заявки, а заказ сохраняется в истории профиля.
              </li>
            </ol>
          </div>
        </details>

        <details className="faq__item">
          <summary className="faq__question">В какие сроки обрабатываются входящие заявки?</summary>
          <div className="faq__answer">
            <p>Наш отдел клиентского сервиса работает ежедневно с 09:00 до 21:00 без перерывов и выходных:</p>
            <ul>
              <li><strong>В рабочее время:</strong> менеджер связывается с вами в течение 15–30 минут после фиксации заявки.</li>
              <li><strong>В вечернее и ночное время:</strong> заявки, отправленные после 21:00, обрабатываются на следующий день с 09:00 до 10:00.</li>
              <li><strong>Срочные заказы:</strong> вы можете позвонить напрямую на горячую линию в разделе «Контакты».</li>
            </ul>
          </div>
        </details>

        <details className="faq__item">
          <summary className="faq__question">Какие варианты оплаты предусмотрены для клиентов?</summary>
          <div className="faq__answer">
            <p>Мы поддерживаем все современные и безопасные способы расчётов:</p>
            <ul>
              <li><strong>Оплата картой онлайн:</strong> банковские карты МИР, Visa и MasterCard через защищённый платёжный шлюз.</li>
              <li><strong>Система быстрых платежей (СБП):</strong> мгновенная оплата по QR-коду без комиссии.</li>
              <li><strong>Оплата при получении:</strong> наличными либо картой курьеру или в шоуруме после осмотра коробки.</li>
            </ul>
          </div>
        </details>

        <details className="faq__item">
          <summary className="faq__question">Как устроена доставка и какие действуют условия самовывоза?</summary>
          <div className="faq__answer">
            <p>Предлагаем несколько гибких сценариев получения покупки:</p>
            <ul>
              <li><strong>Курьерская доставка до двери:</strong> бесплатна при сумме заказа от 3 500 руб., срок по Москве — 1–2 дня.</li>
              <li><strong>Экспресс-доставка:</strong> привезём в день заказа за 3–4 часа.</li>
              <li><strong>Самовывоз из шоурума:</strong> бесплатно в день заказа с Большой Новодмитровской, 36.</li>
            </ul>
          </div>
        </details>

        <details className="faq__item">
          <summary className="faq__question">Каковы гарантийные обязательства и порядок возврата товара?</summary>
          <div className="faq__answer">
            <p>
              Возврат товара надлежащего качества возможен в течение 14 календарных дней при сохранении товарного вида и заводской плёнки. Если в коробке не хватает компонента, заменим бесплатно за наш счёт.
            </p>
          </div>
        </details>
      </section>

      <aside className="aside-info">
        <h2>Клуб настольных игр и игротеки</h2>
        <p>
          Каждые выходные в нашем шоуруме проходят открытые игротеки. Приходите знакомиться с новинками, изучать правила с опытными мастерами и находить компанию для увлекательных партий.
        </p>
      </aside>

      <section className="section newsletter-section">
        <div className="newsletter-card">
          <div className="newsletter-card__content">
            <h2 className="newsletter-card__title">Вступайте в клуб настольщиков «Ход конём»</h2>
            <p className="newsletter-card__text">
              Получите 500 бонусных баллов на первый заказ, закрытые распродажи и анонсы бесплатных игротек.
            </p>
          </div>
          <form className="newsletter-card__form" onSubmit={handleNewsletterSubmit}>
            <label className="visually-hidden" htmlFor="newsletter-email">
              Электронная почта для получения промокода
            </label>
            <input
              className="newsletter-card__input"
              id="newsletter-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Ваш e-mail для скидки"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              required
            />
            <button className="button button--primary" type="submit">
              Получить 500 ₽
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
