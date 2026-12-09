import React, {useState} from 'react';
import {Modal} from './ui.jsx';
import {useMembership} from './state.jsx';

const digits = (value) => value.replace(/\D/g, '');

function PayModal({onClose}) {
  const {m, actions} = useMembership();
  const [fields, setFields] = useState({number: '', expiry: '', cvc: ''});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (key) => (event) => setFields((f) => ({...f, [key]: event.target.value}));
  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (digits(fields.number).length < 13) next.number = 'Enter the 13 to 19 digits on the front of the card.';
    if (!/^(0[1-9]|1[0-2])\s*\/\s*\d{2}$/.test(fields.expiry.trim())) next.expiry = 'Use MM / YY, for example 08 / 29.';
    if (!/^\d{3,4}$/.test(fields.cvc.trim())) next.cvc = 'Enter the 3 or 4 digit security code.';
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`pay-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    // Joy Subscription confirms the new card first; the page changes only after that answer.
    window.setTimeout(() => {
      if (m.status === 'failed') actions.paymentUpdated();
      else actions.cardOnlyUpdated();
      onClose();
    }, 900);
  };

  return (
    <Modal
      title="Update payment method"
      onClose={saving ? () => {} : onClose}
      footer={
        <>
          <button type="button" className="nb-btn nb-btn--ghost" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="pay-form" className="nb-btn nb-btn--dark" disabled={saving}>
            {saving ? 'Saving…' : m.status === 'failed' ? `Save and charge ${m.price}` : 'Save card'}
          </button>
        </>
      }
    >
      <form id="pay-form" onSubmit={submit} noValidate>
        {m.status === 'failed' ? <p className="nb-help">We'll try the {m.price} charge again as soon as the card is saved.</p> : null}
        <label className="nb-field" htmlFor="pay-number">
          Card number
          <input id="pay-number" inputMode="numeric" autoComplete="off" placeholder="1234 5678 9012 3456" value={fields.number} onChange={set('number')} aria-invalid={!!errors.number} aria-describedby={errors.number ? 'pay-number-err' : undefined} />
          {errors.number ? <span className="nb-err" id="pay-number-err">{errors.number}</span> : null}
        </label>
        <div className="nb-field-row">
          <label className="nb-field" htmlFor="pay-expiry">
            Expiry
            <input id="pay-expiry" inputMode="numeric" autoComplete="off" placeholder="MM / YY" value={fields.expiry} onChange={set('expiry')} aria-invalid={!!errors.expiry} aria-describedby={errors.expiry ? 'pay-expiry-err' : undefined} />
            {errors.expiry ? <span className="nb-err" id="pay-expiry-err">{errors.expiry}</span> : null}
          </label>
          <label className="nb-field" htmlFor="pay-cvc">
            Security code
            <input id="pay-cvc" inputMode="numeric" autoComplete="off" placeholder="123" value={fields.cvc} onChange={set('cvc')} aria-invalid={!!errors.cvc} aria-describedby={errors.cvc ? 'pay-cvc-err' : undefined} />
            {errors.cvc ? <span className="nb-err" id="pay-cvc-err">{errors.cvc}</span> : null}
          </label>
        </div>
      </form>
    </Modal>
  );
}

function CancelModal({onClose}) {
  const {m, actions} = useMembership();
  return (
    <Modal
      title="Turn off auto-renew?"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            className="nb-btn nb-btn--danger"
            onClick={() => {
              actions.turnOffAutoRenew();
              onClose();
            }}
          >
            Turn off auto-renew
          </button>
          <button type="button" className="nb-btn nb-btn--dark" onClick={onClose}>
            Keep auto-renew
          </button>
        </>
      }
    >
      <p>
        You keep all your benefits until <strong>{m.paidThrough}</strong>. We won't charge you again, and you can keep your membership any time before that day.
      </p>
    </Modal>
  );
}

function SwitchModal({onClose}) {
  const {m, actions} = useMembership();
  return (
    <Modal
      title="Change plan"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nb-btn nb-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="nb-btn nb-btn--dark"
            onClick={() => {
              actions.switchPlan('The Crew Plus');
              onClose();
            }}
          >
            Switch at renewal
          </button>
        </>
      }
    >
      <fieldset className="nb-plans">
        <legend className="nb-sr">Plan</legend>
        <label className="nb-plan is-current">
          <input type="radio" name="plan" disabled />
          <span>
            <strong>{m.planName}</strong>
            <small>{m.priceLine} · your plan now</small>
          </span>
        </label>
        <label className="nb-plan">
          <input type="radio" name="plan" defaultChecked />
          <span>
            <strong>The Crew Plus</strong>
            <small>$99.00 / year · 20% off, free express shipping, early access</small>
          </span>
        </label>
      </fieldset>
      <p className="nb-help">You move to the new plan when this year ends on {m.paidThrough}. Nothing is charged today.</p>
    </Modal>
  );
}

export function Modals() {
  const {modal, closeModal} = useMembership();
  if (modal === 'pay') return <PayModal onClose={closeModal} />;
  if (modal === 'cancel') return <CancelModal onClose={closeModal} />;
  if (modal === 'switch') return <SwitchModal onClose={closeModal} />;
  return null;
}
