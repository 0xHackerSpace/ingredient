// One declaration per exposed module, mirroring `exposes` in the remote's vite.config.ts.
declare module 'example_remote/Example' {
  import type { ComponentType } from 'react';

  type ExampleProps = {
    title?: string;
    user?: { name: string };
  };

  const Example: ComponentType<ExampleProps>;
  export default Example;
}
