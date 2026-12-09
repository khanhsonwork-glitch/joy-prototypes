// Fake data for the prototype: one shop (North Bloom), one customer, one product subscription and one membership.
export const SHOP = {name: 'north bloom'};
export const CUSTOMER = {name: 'Maya', email: 'maya@example.com'};

export const PERKS = [
  {id: 'discount', icon: 'percent', text: '15% off every order'},
  {id: 'ship', icon: 'truck', text: 'Free shipping, no minimum'},
  {id: 'points', icon: 'star', text: '2× points on every order'},
  {id: 'gift', icon: 'gift', text: 'Free sample with every order'}
];

export const LONG_PERKS = [
  {id: 'discount', icon: 'percent', text: '15% off every order, including already reduced bestsellers and the seasonal sets'},
  {id: 'ship', icon: 'truck', text: 'Free standard shipping on every order, with no minimum spend and no exclusions'},
  {id: 'points', icon: 'star', text: '2× points on every order, plus 5× points in your birthday month'},
  {id: 'gift', icon: 'gift', text: 'A free full-size sample in every parcel, picked by our skin team'}
];

export const PRODUCT_SUB = {
  id: '#100245',
  next: 'December 9, 2027',
  title: 'Calendula + 2% Bakuchiol Bio-Retinol Serum',
  variant: 'Standard (1 oz)',
  subtotal: '$288.00',
  schedule: 'Prepay every 12 months, receive every 1 month'
};

// Everything the membership card, detail page and Membership page read for one shopper.
// `status` is one of: active | failed | cancelled | paused | expired. `kind` is 'recurring' | 'onetime'.
const BASE = {
  planName: 'The Crew',
  price: '$49.00',
  period: 'year',
  priceLine: '$49.00 / year',
  since: 'Dec 9, 2026',
  renews: 'Dec 9, 2027',
  paidThrough: 'Dec 8, 2027',
  graceEnds: 'Dec 23, 2027',
  card: {brand: 'Visa', last4: '4242', exp: '03/33'},
  perks: PERKS,
  kind: 'recurring',
  status: 'active',
  renewsIn: null
};

// Days before a charge when the portal detail page says "Renews in X days" (the PRD's proposed N).
export const SOON_DAYS = 7;

export function membershipFor(state) {
  switch (state) {
    case 'soon':
      return {...BASE, renewsIn: 5};
    case 'failed':
      return {...BASE, status: 'failed'};
    case 'pastgrace':
      return {...BASE, status: 'failed', pastGrace: true};
    case 'cancelled':
      return {...BASE, status: 'cancelled'};
    case 'paused':
      return {...BASE, status: 'paused'};
    case 'pausedend':
      return {...BASE, status: 'paused', benefitsEnded: true, paidThrough: 'Nov 30, 2027'};
    case 'disconnected':
      return {...BASE, disconnected: true};
    case 'expired':
      return {...BASE, status: 'expired', endedOn: 'Dec 8, 2027'};
    case 'onetime':
      return {
        ...BASE,
        kind: 'onetime',
        planName: 'The Crew, 1 year',
        priceLine: '$49.00, paid once',
        memberUntil: 'Dec 9, 2027',
        card: null
      };
    case 'overflow':
      return {...BASE, planName: 'The Crew Plus Founders Circle, annual membership', perks: LONG_PERKS};
    case 'empty':
    case 'loading':
    case 'error':
      return null;
    default:
      return BASE;
  }
}

export const HISTORY = [{date: 'Dec 9, 2026', what: 'Membership fee, first year', amount: '$49.00', result: 'Paid', charge: '1002-1'}];
