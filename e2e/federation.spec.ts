import { expect, test } from '@playwright/test';

test.describe('host loading the example remote', () => {
  test('renders the federated component with the props the host passes', async ({ page }) => {
    await page.goto('/');

    const example = page.getByRole('region', { name: 'example-component' });
    await expect(
      example.getByRole('heading', { name: 'Example component (from the remote)' }),
    ).toBeVisible();
    await expect(example.getByText('Hello, Host user')).toBeVisible();
  });

  test('the federated component is interactive', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Clicked 0 times' }).click();

    await expect(page.getByRole('button', { name: 'Clicked 1 times' })).toBeVisible();
  });

  test('falls back instead of crashing the host when the remote is unreachable', async ({
    page,
  }) => {
    await page.route('**/remoteEntry.js', (route) => route.abort());
    await page.goto('/');

    await expect(page.getByRole('alert')).toContainText('Could not load "Example"');
    await expect(page.getByRole('heading', { name: 'Host' })).toBeVisible();
  });
});

test.describe('remote running standalone', () => {
  test('renders on its own without the host', async ({ page }) => {
    await page.goto('http://localhost:5174/');

    await expect(
      page.getByRole('heading', { name: 'Example component (standalone)' }),
    ).toBeVisible();
    await expect(page.getByText('Hello, Standalone preview')).toBeVisible();
  });
});
