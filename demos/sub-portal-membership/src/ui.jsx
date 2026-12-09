import React, {useEffect, useRef} from 'react';
import {Icon} from './icons.jsx';
import {useMembership} from './state.jsx';
import {useRoute} from './shell/router.jsx';

/** North Bloom header, as in the shop: mono nav, serif logo, search / account / cart. */
export function Header() {
  const {cart} = useMembership();
  const {path} = useRoute();
  return (
    <header className="nb-header">
      <nav className="nb-nav" aria-label="Main">
        <span>SHOP</span>
        <span>BEST SELLERS</span>
        <span>FIND YOUR ROUTINE</span>
        <span>ABOUT US</span>
        <a href="#/membership" className={path === '/membership' ? 'is-here' : ''} aria-current={path === '/membership' ? 'page' : undefined}>
          THE CREW
        </a>
      </nav>
      <a className="nb-logo" href="#/portal" aria-label="north bloom">
        north bloom
      </a>
      <div className="nb-tools">
        <Icon name="search" size={20} />
        <a className="nb-avatar" href="#/portal" aria-label="Your account: manage subscriptions" title="Manage subscriptions">
          M
        </a>
        <span className="nb-cart" aria-label={`Cart, ${cart} items`}>
          <Icon name="bag" size={20} />
          {cart ? <b>{cart}</b> : null}
        </span>
      </div>
    </header>
  );
}

/** One live region that is always in the page; its text changes (never hidden/shown) so it is announced. */
export function Notice({children}) {
  const {notice} = useMembership();
  return (
    <div className="nb-notice-wrap" role="status" aria-live="polite">
      {notice ? (
        <p className="nb-notice">
          <Icon name="check" size={16} /> {notice}
        </p>
      ) : null}
      {children}
    </div>
  );
}

export function Chip({tone, children}) {
  return <span className={`nb-chip nb-chip--${tone}`}>{children}</span>;
}

export function Perk({perk}) {
  return (
    <li className="nb-perk">
      <span className="nb-perk__icon">
        <Icon name={perk.icon} size={16} />
      </span>
      <span>{perk.text}</span>
    </li>
  );
}

/** Small dialog: Esc and the backdrop close it, focus goes in and comes back. */
export function Modal({title, onClose, children, footer}) {
  const box = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    (box.current?.querySelector('[data-autofocus]') || box.current?.querySelector('input, button, [href]'))?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      before?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="nb-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="nb-modal__box" role="dialog" aria-modal="true" aria-label={title} ref={box}>
        <h2>{title}</h2>
        <div className="nb-modal__body">{children}</div>
        <div className="nb-modal__foot">{footer}</div>
      </div>
    </div>
  );
}

export function Skeleton({lines = 3}) {
  return (
    <div className="nb-skel" aria-busy="true" aria-label="Loading">
      {Array.from({length: lines}).map((_, i) => (
        <span key={i} style={{width: `${90 - i * 18}%`}} />
      ))}
    </div>
  );
}
