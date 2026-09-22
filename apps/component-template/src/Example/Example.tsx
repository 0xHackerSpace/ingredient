import { useState } from 'react';

import type { ExampleProps } from './types';

function Example({ title = 'Example component', user }: ExampleProps) {
  const [count, setCount] = useState(0);

  return (
    <section aria-label="example-component">
      <h2>{title}</h2>
      {user && <p>Hello, {user.name}</p>}
      <button type="button" onClick={() => setCount((current) => current + 1)}>
        Clicked {count} times
      </button>
    </section>
  );
}

export default Example;
