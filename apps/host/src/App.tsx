import { lazy } from 'react';

import RemoteBoundary from './RemoteBoundary';

// Loaded at runtime from the remote, not bundled into the host.
const Example = lazy(() => import('example_remote/Example'));

function App() {
  return (
    <main style={{ padding: 24 }}>
      <h1>Host</h1>
      <RemoteBoundary name="Example">
        <Example title="Example component (from the remote)" user={{ name: 'Host user' }} />
      </RemoteBoundary>
    </main>
  );
}

export default App;
