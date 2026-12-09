import React from 'react';
import {Modal} from './ui.jsx';
import {useMembership} from './state.jsx';

function PayModal({onClose}) {
  const {m, actions} = useMembership();
  // Not designed here: how a card is changed is Joy Subscription's own screen (or a link it emails). The PRD asks the
  // Joy Sub team which one it is, so this box only stands in for it and lets the reviewer see what happens after.
  return (
    <Modal
      title="Update payment method"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="nb-btn nb-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="nb-btn nb-btn--dark"
            data-autofocus
            onClick={() => {
              if (m.status === 'failed') actions.paymentUpdated();
              else actions.cardOnlyUpdated();
              onClose();
            }}
          >
            Simulate: card updated
          </button>
        </>
      }
    >
      <p>Joy Subscription's own card update opens here. This prototype does not design that screen.</p>
      <p className="nb-help">Prototype only. The button below pretends the new card was accepted.</p>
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
          <button type="button" className="nb-btn nb-btn--dark" data-autofocus onClick={onClose}>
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

export function Modals() {
  const {modal, closeModal} = useMembership();
  if (modal === 'pay') return <PayModal onClose={closeModal} />;
  if (modal === 'cancel') return <CancelModal onClose={closeModal} />;
  return null;
}
