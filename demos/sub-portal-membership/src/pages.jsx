import React, {useEffect, useRef, useState} from 'react';
import {Icon} from './icons.jsx';
import {Chip, Notice, Perk, Skeleton} from './ui.jsx';
import {actionFor, chipFor, lineFor, soonLine, useMembership} from './state.jsx';
import {CUSTOMER, PERKS} from './data.js';
import {inPortal, useHistoryRows, useRun} from './portal.jsx';
import {useNavigate} from './shell/router.jsx';

/* ───────────── Membership detail in the portal ───────────── */

function menuItems(m) {
  if (m.status === 'cancelled') return [{label: 'Keep my membership', key: 'keep'}];
  if (m.status === 'expired') return [];
  const items = [{label: 'Update payment method', key: 'pay'}];
  if (m.status === 'paused') items.unshift({label: 'Resume membership', key: 'resume'});
  items.push({label: 'Turn off auto-renew', key: 'cancel'});
  return items;
}

function EditMenu({m}) {
  const {openModal} = useMembership();
  const run = useRun();
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const items = menuItems(m);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      if (event.type === 'mousedown' && box.current?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);
  if (!items.length) return null;
  const choose = (key) => {
    setOpen(false);
    if (key === 'pay' || key === 'cancel') openModal(key);
    else run(key);
  };
  return (
    <div className="nb-menu" ref={box}>
      <button type="button" className="nb-btn nb-btn--outline" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        Edit subscription <Icon name="chevron" size={14} />
      </button>
      {open ? (
        <ul className="nb-menu__list" role="menu">
          {items.map((item) => (
            <li key={item.key} role="none">
              <button type="button" role="menuitem" className={item.key === 'cancel' ? 'is-danger' : ''} onClick={() => choose(item.key)}>
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function StatusBanner({m}) {
  const run = useRun();
  const main = actionFor(m);
  const tone = m.status === 'failed' ? 'bad' : m.status === 'active' && !m.renewsIn ? null : m.status === 'active' ? 'info' : 'muted';
  const text = m.status === 'active' ? soonLine(m) : lineFor(m);
  if (!tone) return null;
  return (
    <div className={`nb-banner nb-banner--${tone}`} role="group" aria-label="Membership status">
      <Icon name={m.status === 'failed' ? 'alert' : 'clock'} size={18} />
      <p>{text}</p>
      {main ? (
        <button type="button" className="nb-btn nb-btn--dark nb-btn--small" onClick={() => run(main.key)}>
          {main.label}
        </button>
      ) : null}
    </div>
  );
}

function PlanCard({m}) {
  const navigate = useNavigate();
  const rows = [];
  rows.push(['Price', m.priceLine]);
  if (m.status === 'active') {
    rows.push(['Next charge', `${m.renews} · ${m.price}`]);
    rows.push(['Paid through', m.paidThrough]);
  } else if (m.status === 'failed') {
    rows.push(['Charge due', `${m.renews} · ${m.price}`]);
    rows.push([m.pastGrace ? 'Benefits stopped' : 'Update card by', m.graceEnds]);
  } else if (m.status === 'expired') {
    rows.push(['Ended', m.endedOn]);
  } else {
    rows.push(['Benefits until', m.paidThrough]);
    rows.push(['Next charge', 'None while auto-renew is off']);
  }
  rows.push(['Member since', m.since]);
  return (
    <section className="nb-card nb-card--flat">
      <h2 className="nb-h2">Your plan</h2>
      <p className="nb-plan-name">{m.planName}</p>
      <dl className="nb-dl">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {m.status !== 'expired' ? (
        <>
          <h2 className="nb-h2 nb-h2--sub">Your benefits</h2>
          <ul className="nb-perks">
            {m.perks.map((perk) => (
              <Perk key={perk.id} perk={perk} />
            ))}
          </ul>
          <button type="button" className="nb-link" onClick={() => navigate('/membership')}>
            See everything on the membership page
          </button>
        </>
      ) : null}
    </section>
  );
}

function HistoryTab({m}) {
  const rows = useHistoryRows(m);
  return (
    <section className="nb-card nb-card--flat">
      <h2 className="nb-h2">Billing history</h2>
      <ul className="nb-history">
        {rows.map((row) => (
          <li key={row.charge + row.date}>
            <span>
              <strong>{row.what}</strong>
              <small>
                {row.date} · Charge ID {row.charge}
              </small>
            </span>
            <span className="nb-history__amount">
              {row.amount} <Chip tone={row.result === 'Paid' ? 'ok' : 'bad'}>{row.result}</Chip>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MembershipDetail() {
  const {m, state, openModal, actions} = useMembership();
  const [tab, setTab] = useState('general');
  if (state === 'loading') {
    return (
      <div className="nb-page">
        <a className="nb-back-link" href="#/portal">
          <Icon name="back" size={16} /> My subscriptions
        </a>
        <div className="nb-card nb-card--flat">
          <Skeleton lines={6} />
        </div>
      </div>
    );
  }
  if (!inPortal(m)) {
    const elsewhere = !!m;
    return (
      <div className="nb-page">
        <a className="nb-back-link" href="#/portal">
          <Icon name="back" size={16} /> My subscriptions
        </a>
        <div className="nb-card nb-card--flat nb-unchanged" role={state === 'error' ? 'alert' : undefined}>
          <h2 className="nb-h2">{state === 'error' ? "We couldn't load your membership" : elsewhere ? (m.disconnected ? 'Joy Subscription is disconnected' : 'This membership is on the membership page') : "You don't have a membership yet"}</h2>
          <p>{state === 'error' ? 'Nothing has changed on your membership. Try again in a moment.' : elsewhere ? (m.disconnected ? 'Prototype note: not verified whether the portal still lists a membership once the shop has disconnected Joy Subscription (PRD open question 4).' : 'A one-time plan has no subscription to manage, so the portal does not list it. See your benefits and member-until date on the membership page.') : 'Join The Crew and your plan, renewal date and benefits show up here.'}</p>
          {state === 'error' ? (
            <button type="button" className="nb-btn nb-btn--outline" onClick={actions.reload}>
              Try again
            </button>
          ) : (
            <a className="nb-btn nb-btn--dark" href="#/membership">
              {elsewhere ? 'Open the membership page' : 'See The Crew'}
            </a>
          )}
        </div>
      </div>
    );
  }
  const chip = chipFor(m);
  return (
    <div className="nb-page">
      <div className="nb-detail-head">
        <a className="nb-icon-btn" href="#/portal" aria-label="Back to My subscriptions">
          <Icon name="back" size={18} />
        </a>
        <div className="nb-detail-title">
          <h1 className="nb-h1">
            <span className="nb-clamp-2">Membership: {m.planName}</span> <Chip tone={chip.tone}>{chip.label}</Chip>
          </h1>
          <small>Member since {m.since}</small>
        </div>
        <EditMenu m={m} />
      </div>
      <Notice />
      <div className="nb-tabs nb-tabs--line" role="tablist" aria-label="Membership">
        <button type="button" role="tab" aria-selected={tab === 'general'} className={tab === 'general' ? 'is-on' : ''} onClick={() => setTab('general')}>
          General
        </button>
        <button type="button" role="tab" aria-selected={tab === 'history'} className={tab === 'history' ? 'is-on' : ''} onClick={() => setTab('history')}>
          History
        </button>
      </div>
      {tab === 'history' ? (
        <HistoryTab m={m} />
      ) : (
        <div className="nb-detail-cols">
          <div className="nb-detail-main">
            <StatusBanner m={m} />
            <PlanCard m={m} />
          </div>
          <aside className="nb-detail-side">
            <section className="nb-card nb-card--flat">
              <h2 className="nb-h2">Customer detail</h2>
              <p className="nb-row nb-row--strong">{CUSTOMER.name}</p>
              <p className="nb-row">{CUSTOMER.email}</p>
            </section>
            {m.card ? (
              <section className="nb-card nb-card--flat">
                <div className="nb-side-head">
                  <h2 className="nb-h2">Payment method</h2>
                  <button type="button" className="nb-icon-btn nb-icon-btn--small" aria-label="Update payment method" onClick={() => openModal('pay')}>
                    <Icon name="pencil" size={15} />
                  </button>
                </div>
                <div className="nb-paycard">
                  <span className="nb-paycard__brand">{m.card.brand}</span>
                  <span>•••• •••• •••• {m.card.last4}</span>
                  <small>Expires {m.card.exp}</small>
                </div>
              </section>
            ) : null}
          </aside>
        </div>
      )}
    </div>
  );
}

/* ───────────── Joy Membership page, signed in as a member ───────────── */

// The member frame of the real Membership page (join.ts memberFrame): heading, one line, one button. No chip.
// A button shows only while Joy Subscription is connected (join.ts:50-51). The plan line is the PRD's proposed addition (H).
const MEMBER_BUTTON = {active: 'Manage membership', failed: 'Update payment', cancelled: 'Keep my membership', paused: 'Resume membership'};

function MemberFrame({m}) {
  const {actions} = useMembership();
  const navigate = useNavigate();
  const oneTime = m.kind === 'onetime';
  const pastGrace = m.status === 'failed' && m.pastGrace;
  const label = oneTime ? 'Buy again' : m.disconnected ? null : MEMBER_BUTTON[m.status];
  // PRD F: every button here opens the contract's detail page in the portal (joy_action + contractId). This page never changes the contract itself.
  const open = () => {
    if (oneTime) actions.addToCart();
    else navigate('/portal/membership');
  };
  return (
    <div className={`nb-member-frame nb-member-frame--${m.status}`} data-view={m.status}>
      {pastGrace ? null : <p className="nb-member-heading">{m.status === 'paused' ? 'Your membership is paused.' : "You're a member"}</p>}
      <p className="nb-member-plan">
        {m.planName} · {m.priceLine} · member since {m.since}
      </p>
      <p className="nb-member-line">{lineFor(m)}</p>
      {label ? (
        <div className="nb-member-actions">
          <button type="button" className="nb-btn nb-btn--dark" onClick={open}>
            {label}
          </button>
        </div>
      ) : null}
      {m.disconnected ? <p className="nb-muted">Prototype note: the shop disconnected Joy Subscription, so the page hides the button.</p> : null}
    </div>
  );
}

function VisitorFrame() {
  const {actions} = useMembership();
  return (
    <div className="nb-member-frame">
      <p className="nb-member-heading">Join The Crew</p>
      <p className="nb-member-line">$49.00 / year. Renews yearly, cancel anytime.</p>
      <div className="nb-member-actions">
        <button type="button" className="nb-btn nb-btn--dark" onClick={actions.addToCart}>
          Join for $49.00/year
        </button>
      </div>
    </div>
  );
}

export function MembershipPage() {
  const {m, state, actions} = useMembership();
  const perks = m ? m.perks : PERKS;
  return (
    <div className="nb-page nb-page--wide">
      <section className="nb-hero">
        <p className="nb-eyebrow">THE CREW</p>
        <h1 className="nb-hero__title">A little more, every day</h1>
        <p className="nb-hero__lead">One yearly fee. Better prices, free shipping and a gift in every parcel, for as long as you stay.</p>
        <Notice />
        {state === 'loading' ? <Skeleton lines={3} /> : state === 'error' ? (
          <div className="nb-member-frame" role="alert">
            <p className="nb-member-heading">We couldn't load your membership</p>
            <p className="nb-member-line">The page and its benefits are fine. Try again to see your plan and renewal date.</p>
            <button type="button" className="nb-btn nb-btn--outline" onClick={actions.reload}>
              Try again
            </button>
          </div>
        ) : m && m.status !== 'expired' ? <MemberFrame m={m} /> : <VisitorFrame />}
      </section>
      <section className="nb-included">
        <h2 className="nb-h2 nb-h2--big">What's included</h2>
        <ul className="nb-perks nb-perks--grid">
          {perks.map((perk) => (
            <Perk key={perk.id} perk={perk} />
          ))}
        </ul>
      </section>
    </div>
  );
}

/* ───────────── Welcome email ───────────── */

export function EmailPreview() {
  const {m} = useMembership();
  const navigate = useNavigate();
  const plan = m || {planName: 'The Crew', priceLine: '$49.00 / year', renews: 'Dec 9, 2027', perks: [], kind: 'recurring'};
  return (
    <div className="nb-page">
      <div className="nb-email-meta">
        <p>
          <strong>From:</strong> north bloom
        </p>
        <p>
          <strong>Subject:</strong> Welcome to {plan.planName}
        </p>
      </div>
      <article className="nb-email">
        <p className="nb-email__logo">north bloom</p>
        <h1 className="nb-h1">You're in, {CUSTOMER.name}.</h1>
        <p>Your {plan.planName} benefits are on from your next order.</p>
        <ul className="nb-perks">
          {(m ? m.perks : PERKS).map((perk) => (
            <Perk key={perk.id} perk={perk} />
          ))}
        </ul>
        <p className="nb-email__fact">
          {plan.kind === 'onetime' ? `Member until ${plan.memberUntil}. It does not renew.` : `${plan.priceLine}. Renews ${plan.renews}.`}
        </p>
        <button type="button" className="nb-btn nb-btn--dark" onClick={() => navigate(plan.kind === 'onetime' ? '/membership' : '/portal/membership')}>
          View my membership
        </button>
        {plan.kind === 'onetime' ? null : (
          <p className="nb-email__small">
            Want the full list of benefits first? <a href="#/membership">See your benefits</a>
          </p>
        )}
      </article>
      <p className="nb-muted nb-email-note">
        {plan.kind === 'onetime'
          ? 'A one-time plan is not in the portal, so the button opens the membership page.'
          : 'The button opens your membership in the subscription portal. The link under it opens the membership page.'}
      </p>
    </div>
  );
}
