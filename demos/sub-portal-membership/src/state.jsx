// The shopper's membership, living in memory: the buttons change it, the Prototype panel resets it.
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {useScenario} from './kit/scenario.jsx';
import {membershipFor} from './data.js';

const Ctx = createContext(null);

export function MembershipProvider({children}) {
  const {state, setState} = useScenario();
  const [m, setM] = useState(() => membershipFor(state));
  const [notice, setNotice] = useState('');
  const [cart, setCart] = useState(0);
  const [modal, setModal] = useState(null);
  const timer = useRef(null);

  useEffect(() => {
    setM(membershipFor(state));
    setNotice('');
    setCart(0);
  }, [state]);

  const say = useCallback((text) => {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(''), 9000);
  }, []);

  const actions = useMemo(
    () => ({
      say,
      // Joy Subscription answers first; only then the card changes (no optimistic update on money actions).
      turnOffAutoRenew: () => {
        setM((x) => ({...x, status: 'cancelled'}));
        say(`Auto-renew is off. Your benefits stay until ${m?.paidThrough}.`);
      },
      keep: () => {
        setM((x) => ({...x, status: 'active', pastGrace: false}));
        say(`Welcome back. Your membership renews on ${m?.renews}.`);
      },
      resume: () => {
        setM((x) => ({...x, status: 'active'}));
        say('Your membership is active again.');
      },
      paymentUpdated: () => {
        setM((x) => ({...x, status: 'active', pastGrace: false, card: {brand: 'Visa', last4: '1881', exp: '08/29'}}));
        say('Payment method updated. We charged $49.00 and your membership is active.');
      },
      cardOnlyUpdated: () => {
        setM((x) => ({...x, card: {brand: 'Visa', last4: '1881', exp: '08/29'}}));
        say('Payment method updated. It will be used for your next renewal.');
      },
      switchPlan: (name) => say(`Done. You move to ${name} when your current year ends on ${m?.paidThrough}.`),
      addToCart: () => {
        setCart((n) => n + 1);
        say('The Crew was added to your cart.');
      },
      reload: () => setState('default')
    }),
    [m, say, setState]
  );

  const closeModal = useCallback(() => setModal(null), []);
  const value = useMemo(() => ({m, notice, cart, actions, state, modal, openModal: setModal, closeModal}), [m, notice, cart, actions, state, modal, closeModal]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useMembership = () => useContext(Ctx);

/** Card chip: label + tone for each status. */
export function chipFor(m) {
  if (m.kind === 'onetime') return {label: 'Active', tone: 'ok'};
  if (m.status === 'failed') return {label: m.pastGrace ? 'Benefits stopped' : 'Payment failed', tone: 'bad'};
  if (m.status === 'cancelled') return {label: 'Cancelled', tone: 'muted'};
  if (m.status === 'paused') return {label: 'Paused', tone: 'warn'};
  if (m.status === 'expired') return {label: 'Expired', tone: 'muted'};
  return {label: 'Active', tone: 'ok'};
}

/** The one line under the plan name, per status. */
export function lineFor(m) {
  if (m.kind === 'onetime') return `Paid once. Member until ${m.memberUntil}. It does not renew.`;
  if (m.status === 'failed') {
    return m.pastGrace
      ? `The ${m.price} renewal on ${m.renews} did not go through and your benefits have stopped.`
      : `We couldn't charge ${m.price} on ${m.renews}. Update your card by ${m.graceEnds} to keep your benefits.`;
  }
  if (m.status === 'cancelled') return `Auto-renew is off. Benefits until ${m.paidThrough}.`;
  if (m.status === 'paused') return `Paused. Benefits until ${m.paidThrough}.`;
  if (m.status === 'expired') return `Ended ${m.endedOn}.`;
  if (m.renewsIn) return `Renews in ${m.renewsIn} days, on ${m.renews}.`;
  return `Renews ${m.renews}.`;
}

/** The main button of a card or page, per status: [label, route key]. */
export function actionFor(m) {
  if (m.kind === 'onetime') return {label: 'Buy again', key: 'buy'};
  if (m.status === 'failed') return {label: 'Update payment', key: 'pay'};
  if (m.status === 'cancelled') return {label: 'Keep my membership', key: 'keep'};
  if (m.status === 'paused') return {label: 'Resume membership', key: 'resume'};
  if (m.status === 'expired') return {label: `Rejoin for ${m.price}/${m.period}`, key: 'rejoin'};
  return null;
}
