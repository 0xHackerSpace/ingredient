// The contract between this remote and any host. Everything the host needs to provide
// travels through these props — never through shared Context or a shared store.
type ExampleProps = {
  title?: string;
  user?: { name: string };
};

export type { ExampleProps };
