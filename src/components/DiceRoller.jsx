import React, { useRef, useState } from 'react';
import { useShop } from '../context/ShopContext';

const FACE_ROTATIONS = {
  1: [0, 0],
  2: [0, -90],
  3: [-90, 0],
  4: [90, 0],
  5: [0, 90],
  6: [0, 180]
};

export function DiceRoller({ visibleProducts, onPickProduct }) {
  const { showToast } = useShop();
  const [transform, setTransform] = useState('rotateX(-20deg) rotateY(28deg)');
  const [statusInfo, setStatusInfo] = useState(null);
  const [busy, setBusy] = useState(false);
  const spinCountRef = useRef(0);
  const lastPickedIdRef = useRef(null);

  function handleRoll() {
    if (busy) return;
    if (!visibleProducts || visibleProducts.length === 0) {
      showToast('Нет видимых игр для выбора — сбросьте фильтры!');
      return;
    }

    setBusy(true);
    onPickProduct(null);

    const rolled = Math.floor(Math.random() * 6) + 1;
    spinCountRef.current += 1;
    const [rx, ry] = FACE_ROTATIONS[rolled];
    const extraSpin = spinCountRef.current * 720;
    setTransform(`rotateX(${rx + extraSpin}deg) rotateY(${ry + extraSpin}deg)`);

    let pool = visibleProducts;
    if (visibleProducts.length > 1 && lastPickedIdRef.current) {
      pool = visibleProducts.filter((p) => p.id !== lastPickedIdRef.current);
    }
    const picked = pool[Math.floor(Math.random() * pool.length)];
    lastPickedIdRef.current = picked.id;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    setTimeout(() => {
      onPickProduct(picked.id);
      setStatusInfo({ rolled, title: picked.title });
      showToast(`Кубик выбросил ${rolled}: игра вечера — «${picked.title}»!`);
      setBusy(false);
    }, reduced ? 50 : 880);
  }

  return (
    <div className="dice-roller-card" id="dice-roller">
      <div className="dice-roller-card__main">
        <div className="dice-scene" aria-hidden="true">
          <div className="dice-3d" id="dice-3d" style={{ transform }}>
            <div className="dice-face dice-face--1">
              <span className="dice-pip" style={{ gridArea: '2 / 2' }} />
            </div>
            <div className="dice-face dice-face--2">
              <span className="dice-pip" style={{ gridArea: '1 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 3' }} />
            </div>
            <div className="dice-face dice-face--3">
              <span className="dice-pip" style={{ gridArea: '1 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '2 / 2' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 3' }} />
            </div>
            <div className="dice-face dice-face--4">
              <span className="dice-pip" style={{ gridArea: '1 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '1 / 3' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 3' }} />
            </div>
            <div className="dice-face dice-face--5">
              <span className="dice-pip" style={{ gridArea: '1 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '1 / 3' }} />
              <span className="dice-pip" style={{ gridArea: '2 / 2' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 3' }} />
            </div>
            <div className="dice-face dice-face--6">
              <span className="dice-pip" style={{ gridArea: '1 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '1 / 3' }} />
              <span className="dice-pip" style={{ gridArea: '2 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '2 / 3' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 1' }} />
              <span className="dice-pip" style={{ gridArea: '3 / 3' }} />
            </div>
          </div>
        </div>

        <div>
          <h3 className="dice-roller-card__title">Не знаете, во что сыграть сегодня?</h3>
          <p className="dice-roller-card__status" aria-live="polite">
            {statusInfo ? (
              <>
                Выпало <strong>{statusInfo.rolled}</strong> — кости выбрали: <strong>«{statusInfo.title}»</strong>
              </>
            ) : (
              'Бросьте золотой кубик — выберем игру вечера из доступных в каталоге.'
            )}
          </p>
        </div>
      </div>

      <button
        className="button button--primary dice-roller-card__btn"
        type="button"
        disabled={busy}
        onClick={handleRoll}
      >
        Бросить кубик
      </button>
    </div>
  );
}
