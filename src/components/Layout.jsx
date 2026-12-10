import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { AnnouncementBar } from './AnnouncementBar';
import { CompareBar } from './CompareBar';
import { CompareModal } from './CompareModal';
import { Footer } from './Footer';
import { Header } from './Header';
import { ArrowUpIcon } from './Icons';
import { ProfileModal } from './ProfileModal';
import { QuickViewModal } from './QuickViewModal';
import { SearchModal } from './SearchModal';

export function Layout({ children }) {
  const { pathname } = useLocation();
  const { toast } = useShop();
  const [scrollRatio, setScrollRatio] = useState(0);
  const [showToTop, setShowToTop] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    let rafId = null;
    function updateScroll() {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      setScrollRatio(ratio);
      setShowToTop(window.scrollY > 280);
      document.querySelectorAll('.reveal-ready:not(.is-revealed)').forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight + 40) {
          el.classList.add('is-revealed');
        }
      });
      rafId = null;
    }

    function onScroll() {
      if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  // Каскадное появление и 3D-тильт/блик карточек на активном маршруте
  useEffect(() => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    let observer = null;
    const revealEls = document.querySelectorAll(
      '.product-card, .trust-card, .review-card, .checkout-step, .contact-card, .promo-banner, .newsletter-card'
    );

    if (!reduced && 'IntersectionObserver' in window && revealEls.length > 0) {
      observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight + 40) {
              entry.target.classList.add('is-revealed');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.02, rootMargin: '40px 0px 40px 0px' }
      );

      const parentCounts = new WeakMap();
      revealEls.forEach((el) => {
        const parent = el.parentElement;
        const idx = parent ? parentCounts.get(parent) || 0 : 0;
        if (parent) parentCounts.set(parent, idx + 1);
        el.style.setProperty('--reveal-delay', `${Math.min(idx * 45, 240)}ms`);
        el.classList.add('reveal-ready');
        if (el.getBoundingClientRect().top < window.innerHeight + 40) {
          el.classList.add('is-revealed');
        } else {
          observer.observe(el);
        }
      });
    }

    const cleanups = [];
    if (!reduced && finePointer) {
      document.querySelectorAll('.product-card, .promo-banner, .trust-card').forEach((card) => {
        const isTiltCard = card.classList.contains('product-card');

        function handleMove(e) {
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty('--mx', `${x.toFixed(1)}px`);
          card.style.setProperty('--my', `${y.toFixed(1)}px`);
          if (isTiltCard) {
            const rx = ((0.5 - y / rect.height) * 7).toFixed(2);
            const ry = ((x / rect.width - 0.5) * 8).toFixed(2);
            card.style.setProperty('--rx', `${rx}deg`);
            card.style.setProperty('--ry', `${ry}deg`);
            card.classList.add('is-tilting');
          }
        }

        function handleLeave() {
          if (isTiltCard) {
            card.classList.remove('is-tilting');
            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');
          }
        }

        card.addEventListener('mousemove', handleMove);
        card.addEventListener('mouseleave', handleLeave);
        cleanups.push(() => {
          card.removeEventListener('mousemove', handleMove);
          card.removeEventListener('mouseleave', handleLeave);
        });
      });
    }

    return () => {
      if (observer) observer.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [pathname]);

  function handleScrollTop(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Перейти к содержимому
      </a>
      <div
        className="scroll-progress-bar"
        aria-hidden="true"
        style={{ transform: `scaleX(${scrollRatio})` }}
      />
      <AnnouncementBar />
      <Header />
      <main id="main-content">
        <div className="page-transition" key={pathname}>
          {children}
        </div>
      </main>
      <Footer />

      <a
        className={`to-top${showToTop ? ' to-top--visible' : ''}`}
        href="#top"
        onClick={handleScrollTop}
        aria-label="Вернуться наверх страницы"
        title="Наверх"
      >
        <ArrowUpIcon />
        <span className="to-top__text">Наверх</span>
      </a>

      <CompareBar />
      <CompareModal />
      <QuickViewModal />
      <SearchModal />
      <ProfileModal />

      <div
        id="shop-toast"
        className={`shop-toast${toast.visible ? ' shop-toast--visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toast.message}
      </div>
    </>
  );
}
