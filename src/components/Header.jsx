import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { CartIcon, ChessKnightIcon, HeartIcon, SearchIcon, UserIcon } from './Icons';

export function Header() {
  const headerRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { cartCount, wishlistCount, openProfile, openSearch, showToast } = useShop();

  const prevCartRef = useRef(cartCount);
  const prevWishlistRef = useRef(wishlistCount);
  const [cartPopTick, setCartPopTick] = useState(0);
  const [wishlistPopTick, setWishlistPopTick] = useState(0);

  useEffect(() => {
    if (cartCount > prevCartRef.current) {
      setCartPopTick((t) => t + 1);
    }
    prevCartRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    if (wishlistCount > prevWishlistRef.current) {
      setWishlistPopTick((t) => t + 1);
    }
    prevWishlistRef.current = wishlistCount;
  }, [wishlistCount]);

  useEffect(() => {
    function syncHeaderHeight() {
      if (headerRef.current) {
        document.documentElement.style.setProperty('--header-height', `${headerRef.current.offsetHeight}px`);
      }
    }
    syncHeaderHeight();
    window.addEventListener('resize', syncHeaderHeight, { passive: true });
    return () => window.removeEventListener('resize', syncHeaderHeight);
  }, []);

  function handleWishlistClick() {
    if (location.pathname === '/catalog') {
      const currentParams = new URLSearchParams(location.search);
      const isWishlist = currentParams.get('filter') === 'wishlist';
      if (isWishlist) {
        currentParams.delete('filter');
        showToast('Показан весь каталог');
      } else {
        currentParams.set('filter', 'wishlist');
        showToast('Показаны только товары из вашего избранного');
      }
      const nextSearch = currentParams.toString();
      navigate(`/catalog${nextSearch ? `?${nextSearch}` : ''}`);
      return;
    }

    if (wishlistCount === 0) {
      showToast('В избранном пока нет товаров. Добавьте понравившиеся в каталоге!');
    } else {
      navigate('/catalog?filter=wishlist');
    }
  }

  return (
    <header className="site-header" id="top" ref={headerRef}>
      <div className="site-header__inner">
        <Link className="site-header__logo" to="/">
          <ChessKnightIcon />
          <span className="site-header__logo-text">
            <span className="site-header__brand">Ход конём</span>
            <span className="site-header__tagline">Магазин настольных игр</span>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Основная навигация">
          <ul className="site-nav__list">
            <li className="site-nav__item">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
              >
                Главная
              </NavLink>
            </li>
            <li className="site-nav__item">
              <NavLink
                to="/catalog"
                className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
              >
                Каталог
              </NavLink>
            </li>
            <li className="site-nav__item">
              <NavLink
                to="/about"
                className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
              >
                О нас
              </NavLink>
            </li>
            <li className="site-nav__item">
              <NavLink
                to="/contacts"
                className={({ isActive }) => `site-nav__link${isActive ? ' site-nav__link--active' : ''}`}
              >
                Контакты
              </NavLink>
            </li>
          </ul>
        </nav>

        <div className="site-header__actions">
          <button
            className="header-action-icon"
            type="button"
            aria-label="Поиск по всему сайту"
            title="Поиск по сайту"
            onClick={openSearch}
          >
            <SearchIcon />
          </button>
          <button
            className="header-action-icon header-action-icon--wishlist"
            type="button"
            aria-label="Избранное"
            title="Избранные игры"
            onClick={handleWishlistClick}
          >
            <HeartIcon />
            {wishlistCount > 0 && (
              <span
                key={`wl-${wishlistPopTick}`}
                className={`header-wishlist-badge${wishlistPopTick > 0 ? ' header-badge-pop' : ''}`}
              >
                {wishlistCount}
              </span>
            )}
          </button>
          <button
            className="header-action-icon header-action-icon--profile"
            type="button"
            aria-label="Личный кабинет"
            title="Личный кабинет"
            onClick={openProfile}
          >
            <UserIcon />
          </button>
          <Link
            className="header-action-icon header-action-icon--cart"
            to="/order"
            aria-label={`Корзина и заявка: ${cartCount} шт.`}
            title="Корзина — перейти к заявке"
          >
            <CartIcon />
            {cartCount > 0 && (
              <span
                key={`cart-${cartPopTick}`}
                className={`header-cart-badge${cartPopTick > 0 ? ' header-badge-pop' : ''}`}
                aria-hidden="true"
              >
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
