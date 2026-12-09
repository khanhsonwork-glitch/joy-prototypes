import React, {useEffect} from 'react';
import {RouterProvider, useRoute} from './shell/router.jsx';
import {ScenarioProvider} from './kit/scenario.jsx';
import {ProtoControls} from './kit/ProtoControls.jsx';
import {MembershipProvider} from './state.jsx';
import {Header} from './ui.jsx';
import {Modals} from './modals.jsx';
import {Portal, ProductDetail} from './portal.jsx';
import {EmailPreview, MembershipDetail, MembershipPage} from './pages.jsx';
import {DEMO} from './demo.config.js';

// Routes: #/portal (My subscriptions) · #/portal/membership (membership details) · #/membership (Joy membership page,
// signed in) · #/email (welcome email) · #/portal/product (unchanged product subscription note)
function Screen() {
  const {path} = useRoute();
  useEffect(() => {
    document.title = DEMO.name + ' · Joy prototype';
  }, []);
  let page = <Portal />;
  if (path === '/portal/membership') page = <MembershipDetail />;
  else if (path === '/portal/product') page = <ProductDetail />;
  else if (path === '/membership') page = <MembershipPage />;
  else if (path === '/email') page = <EmailPreview />;
  return (
    <div className="nb-store">
      <Header />
      <main id="main">{page}</main>
      <Modals />
    </div>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <ScenarioProvider>
        <MembershipProvider>
          <Screen />
          <ProtoControls />
        </MembershipProvider>
      </ScenarioProvider>
    </RouterProvider>
  );
}
