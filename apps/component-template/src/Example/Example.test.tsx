import { fireEvent, render, screen } from '@testing-library/react';

import Example from './Example';

describe('Example', () => {
  it('renders the default title when none is given', () => {
    render(<Example />);

    expect(screen.getByRole('heading', { name: 'Example component' })).toBeInTheDocument();
  });

  it('greets the user passed by the host', () => {
    render(<Example title="Custom" user={{ name: 'Ada' }} />);

    expect(screen.getByRole('heading', { name: 'Custom' })).toBeInTheDocument();
    expect(screen.getByText('Hello, Ada')).toBeInTheDocument();
  });

  it('does not render a greeting without a user', () => {
    render(<Example />);

    expect(screen.queryByText(/Hello,/)).not.toBeInTheDocument();
  });

  it('counts clicks', () => {
    render(<Example />);

    fireEvent.click(screen.getByRole('button', { name: /Clicked 0 times/ }));
    fireEvent.click(screen.getByRole('button', { name: /Clicked 1 times/ }));

    expect(screen.getByRole('button', { name: 'Clicked 2 times' })).toBeInTheDocument();
  });
});
