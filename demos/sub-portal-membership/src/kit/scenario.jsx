// Screen states a reviewer can switch with the Prototype panel or ?state= in the URL (#/demo?state=empty).
// Hover and focus are the other two of the nine states: they come from the mouse and the keyboard.
import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';

export const STATES = [
  {value: 'default', label: 'Active', help: 'Paying member, renews in a year'},
  {value: 'soon', label: 'Renews soon', help: 'Active, renewal is days away'},
  {value: 'failed', label: 'Payment failed', help: 'Charge failed, benefits still on'},
  {value: 'pastgrace', label: 'Failed, benefits stopped', help: 'Grace period is over'},
  {value: 'cancelled', label: 'Cancelled', help: 'Auto-renew off, benefits until period end'},
  {value: 'paused', label: 'Paused', help: 'Paused, paid period not over'},
  {value: 'pausedend', label: 'Paused, benefits ended', help: 'Paused, paid period is over'},
  {value: 'disconnected', label: 'Joy Sub disconnected', help: 'Shop disconnected Joy Subscription'},
  {value: 'expired', label: 'Expired', help: 'Membership ended'},
  {value: 'onetime', label: 'One-time plan', help: 'Membership page only, not in the portal'},
  {value: 'empty', label: 'Empty', help: 'No subscriptions yet'},
  {value: 'loading', label: 'Loading', help: 'Data on its way'},
  {value: 'error', label: 'Error', help: 'Membership details failed to load'},
  {value: 'overflow', label: 'Overflow', help: 'Longest plan name and perk lines'},
];
const VALID = new Set(STATES.map((s) => s.value));
function readState() {
  const query = new URLSearchParams(window.location.hash.split('?').slice(1).join('?'));
  const value = query.get('state') || new URLSearchParams(window.location.search).get('state');
  return VALID.has(value) ? value : 'default';
}

const ScenarioContext = createContext({state: 'default', setState: () => {}});

export function ScenarioProvider({children}) {
  // Accept ?state= after the # (what the panel writes) and before it (what people type by hand).
  const [state, setStateRaw] = useState(readState);
  useEffect(() => {
    const sync = () => setStateRaw(readState());
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);
  const setState = useCallback((next) => {
    if (!VALID.has(next)) return;
    setStateRaw(next);
    // Keep the URL shareable: the current route plus ?state=<next> (default = no query).
    const [path] = window.location.hash.replace(/^#/, '').split('?');
    const search = new URLSearchParams(window.location.search);
    search.delete('state');
    const rest = search.toString();
    window.history.replaceState(null, '', `${window.location.pathname}${rest ? `?${rest}` : ''}#${path || '/portal'}${next === 'default' ? '' : `?state=${next}`}`);
  }, []);
  const value = useMemo(() => ({state, setState}), [state, setState]);
  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>;
}

/** {state, setState}: state is one of STATES[].value. */
export const useScenario = () => useContext(ScenarioContext);
