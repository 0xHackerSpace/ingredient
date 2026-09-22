import Example from './Example';

// Standalone harness: renders the exposed component on its own so it can be developed
// and tested without the host. It is not part of what the remote exposes.
function App() {
  return (
    <main style={{ padding: 24 }}>
      <Example title="Example component (standalone)" user={{ name: 'Standalone preview' }} />
    </main>
  );
}

export default App;
