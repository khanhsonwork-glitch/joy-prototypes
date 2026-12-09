import React, {useState} from 'react';
import {Icon} from './icons.jsx';
import {Chip, Notice, Perk, Skeleton} from './ui.jsx';
import {actionFor, chipFor, lineFor, useMembership} from './state.jsx';
import {PRODUCT_SUB, CUSTOMER, HISTORY} from './data.js';

/** A one-time plan has no Joy Sub contract, so the portal never lists it (Alex 09/12): it lives on the Membership page only. */
export const inPortal = (m) => !!m && m.kind !== 'onetime' && !m.disconnected;
import {useNavigate} from './shell/router.jsx';

/** Runs the main button of a membership, wherever it sits. */
export function useRun() {
  const {actions, openModal} = useMembership();
  const navigate = useNavigate();
  return (key) => {
    if (key === 'pay') openModal('pay');
    else if (key === 'keep') actions.keep();
    else if (key === 'resume') actions.resume();
    else if (key === 'rejoin' || key === 'buy') navigate('/membership');
  };
}

function Tiles({m, empty}) {
  // A failed charge still counts as Active here: the contract is retrying, the card carries the warning.
  const memberStatus = !inPortal(m) ? null : m.status === 'failed' ? 'active' : m.status;
  const count = (status) => (empty ? 0 : (status === 'active' ? 1 : 0) + (memberStatus === status ? 1 : 0));
  const tiles = [
    ['active', 'Active', 'box', 'ok'],
    ['paused', 'Paused', 'pause', 'warn'],
    ['cancelled', 'Cancelled', 'x', 'bad'],
    ['expired', 'Expired', 'clock', 'muted']
  ];
  return (
    <ul className="nb-tiles">
      {tiles.map(([key, label, icon, tone]) => (
        <li key={key} className="nb-tile">
          <span className={`nb-tile__icon nb-tile__icon--${tone}`}>
            <Icon name={icon} size={16} />
          </span>
          <span>
            <small>{label}</small>
            <strong>{count(key)}</strong>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PortalHead({children}) {
  return (
    <div className="nb-portal-head">
      <p className="nb-welcome">Welcome,</p>
      <h1 className="nb-name">{CUSTOMER.name}</h1>
      {children}
    </div>
  );
}

function ProductCard() {
  const navigate = useNavigate();
  return (
    <article className="nb-card">
      <header className="nb-card__strip">
        <span className="nb-card__strip-icon">
          <Icon name="box" size={16} />
        </span>
        <div>
          <strong>{PRODUCT_SUB.id}</strong>
          <span>Next order: {PRODUCT_SUB.next}</span>
        </div>
        <Chip tone="ok">Active</Chip>
      </header>
      <div className="nb-product">
        <svg className="nb-bottle" viewBox="0 0 100 100" role="img" aria-label="Serum bottle">
          <rect width="100" height="100" fill="#efeeea" />
          <rect x="41" y="14" width="18" height="12" rx="3" fill="#cfcac0" />
          <rect x="44" y="26" width="12" height="8" fill="#e8e4da" />
          <rect x="34" y="34" width="32" height="52" rx="8" fill="#f9f8f4" stroke="#d8d4c8" />
          <rect x="42" y="52" width="16" height="10" fill="#cfcac0" />
        </svg>
      </div>
      <h3 className="nb-card__title">{PRODUCT_SUB.title}</h3>
      <p className="nb-muted">{PRODUCT_SUB.variant}</p>
      <p className="nb-row">Subtotal: {PRODUCT_SUB.subtotal}</p>
      <p className="nb-row nb-row--strong">{PRODUCT_SUB.schedule}</p>
      <button type="button" className="nb-btn nb-btn--outline nb-btn--block" onClick={() => navigate('/portal/product')}>
        View details
      </button>
    </article>
  );
}

export function MembershipCard({m}) {
  const navigate = useNavigate();
  const run = useRun();
  const chip = chipFor(m);
  const main = actionFor(m);
  const shown = m.perks.slice(0, 3);
  const live = m.status !== 'expired';
  return (
    <article className={`nb-card nb-card--member nb-card--${m.status}`} data-status={m.status} data-kind={m.kind}>
      <header className="nb-card__strip nb-card__strip--member">
        <span className="nb-card__strip-icon nb-card__strip-icon--member">
          <Icon name="crown" size={16} />
        </span>
        <div>
          <strong className="nb-clamp">{m.planName}</strong>
          <span>Membership</span>
        </div>
        <Chip tone={chip.tone}>{chip.label}</Chip>
      </header>
      <p className={`nb-card__line ${m.status === 'failed' ? 'is-bad' : ''}`}>{lineFor(m)}</p>
      <p className="nb-card__price">{m.priceLine}</p>
      {live ? (
        <>
          <ul className="nb-perks nb-perks--compact">
            {shown.map((perk) => (
              <Perk key={perk.id} perk={perk} />
            ))}
          </ul>
          {m.perks.length > shown.length ? <p className="nb-muted nb-more">+ {m.perks.length - shown.length} more</p> : null}
        </>
      ) : null}
      <div className="nb-card__actions">
        {main ? (
          <button type="button" className="nb-btn nb-btn--dark nb-btn--block" onClick={() => run(main.key)}>
            {main.label}
          </button>
        ) : null}
        <button type="button" className={main ? 'nb-link nb-link--center' : 'nb-btn nb-btn--outline nb-btn--block'} onClick={() => navigate('/portal/membership')}>
          View details
        </button>
        {live ? (
          <a className="nb-link nb-link--center" href="#/membership">
            See your benefits
          </a>
        ) : null}
      </div>
    </article>
  );
}

function MembershipSlot() {
  const {m, state, actions} = useMembership();
  if (state === 'loading') {
    return (
      <article className="nb-card" aria-label="Membership loading">
        <Skeleton lines={5} />
      </article>
    );
  }
  if (state === 'error') {
    return (
      <article className="nb-card nb-card--error" role="alert">
        <h3 className="nb-card__title">We couldn't load your membership</h3>
        <p className="nb-muted">Your other subscriptions are fine and nothing has changed on your membership. Try again in a moment.</p>
        <button type="button" className="nb-btn nb-btn--outline" onClick={actions.reload}>
          Try again
        </button>
      </article>
    );
  }
  if (m && m.disconnected) {
    return (
      <article className="nb-card nb-card--flat nb-unchanged" aria-label="Prototype note">
        <h3 className="nb-card__title">Prototype note</h3>
        <p className="nb-muted">Not verified: whether the portal still lists this membership once the shop has disconnected Joy Subscription. Open question 4 in the PRD.</p>
      </article>
    );
  }
  if (!inPortal(m)) return null;
  return <MembershipCard m={m} />;
}

function UpcomingOrders() {
  const orders = [
    ['9 Dec, 2027', 'Charge ID: 1002-1'],
    ['9 Dec, 2028', 'Charge ID: 1002-2']
  ];
  return (
    <div className="nb-upcoming">
      {orders.map(([date, charge]) => (
        <section key={date} className="nb-upcoming__row">
          <h3 className="nb-upcoming__date">{date}</h3>
          <div className="nb-card nb-card--flat">
            <p className="nb-card__where">Dassel, Dassel</p>
            <p className="nb-row nb-row--strong">{PRODUCT_SUB.title}</p>
            <p className="nb-muted">{PRODUCT_SUB.variant} · Prepay 12 months - Save 40%</p>
            <p className="nb-row">{PRODUCT_SUB.subtotal}</p>
            <p className="nb-muted">{charge}</p>
          </div>
        </section>
      ))}
    </div>
  );
}

export function Portal() {
  const {m, state, actions} = useMembership();
  const [tab, setTab] = useState('subs');
  const [filter, setFilter] = useState('all');
  const empty = state === 'empty';
  const total = empty ? 0 : inPortal(m) || state === 'loading' || state === 'error' ? 2 : 1;
  const showProduct = !empty && (filter === 'all' || filter === 'active');
  const memberStatus = inPortal(m) ? (m.status === 'failed' ? 'active' : m.status) : 'active';
  const showMember = filter === 'all' || filter === memberStatus || !inPortal(m);
  return (
    <div className="nb-page">
      <PortalHead />
      <Notice />
      <Tiles m={m} empty={empty} />
      <div className="nb-tabs-row">
        <div className="nb-tabs" role="tablist" aria-label="Subscriptions">
          <button type="button" role="tab" aria-selected={tab === 'orders'} className={tab === 'orders' ? 'is-on' : ''} onClick={() => setTab('orders')}>
            Upcoming orders
          </button>
          <button type="button" role="tab" aria-selected={tab === 'subs'} className={tab === 'subs' ? 'is-on' : ''} onClick={() => setTab('subs')}>
            My subscriptions ({total})
          </button>
        </div>
        <div className="nb-tabs-tools">
          {tab === 'subs' ? (
            <label className="nb-filter">
              <Icon name="filter" size={16} />
              <span className="nb-sr">Filter by status</span>
              <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter by status">
                <option value="all">Filter</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="cancelled">Cancelled</option>
                <option value="expired">Expired</option>
              </select>
            </label>
          ) : null}
          <button type="button" className="nb-btn nb-btn--dark" onClick={() => actions.say('This opens the shop\'s subscription products. It is unchanged by this proposal.')}>
            <Icon name="plus" size={16} /> Add new subscription
          </button>
        </div>
      </div>
      {tab === 'orders' ? (
        <UpcomingOrders />
      ) : empty ? (
        <div className="nb-empty">
          <h2>You don't have any subscriptions yet</h2>
          <p>Join The Crew or subscribe to a product and it shows up here, with the next date and what you pay.</p>
          <a className="nb-btn nb-btn--dark" href="#/membership">
            See The Crew
          </a>
        </div>
      ) : (
        <div className="nb-grid">
          {showProduct ? <ProductCard /> : null}
          {showMember ? <MembershipSlot /> : null}
          {!showProduct && !showMember ? <p className="nb-muted">No subscriptions with this status.</p> : null}
        </div>
      )}
    </div>
  );
}

export function ProductDetail() {
  return (
    <div className="nb-page">
      <a className="nb-back-link" href="#/portal">
        <Icon name="back" size={16} /> My subscriptions
      </a>
      <div className="nb-card nb-card--flat nb-unchanged">
        <h2 className="nb-h2">Product subscriptions stay as they are</h2>
        <p>This proposal only changes how a membership looks in the portal. A product subscription keeps its address, next shipment, upcoming orders and Edit order screens.</p>
        <a className="nb-btn nb-btn--outline" href="#/portal">
          Back to My subscriptions
        </a>
      </div>
    </div>
  );
}

export function useHistoryRows(m) {
  const rows = [...HISTORY];
  if (m.status === 'failed') rows.unshift({date: m.renews, what: 'Membership fee, renewal', amount: m.price, result: 'Failed', charge: '1002-2'});
  return rows;
}
