import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/app';

describe('app shell', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('keeps the phone top bar inside a banner landmark', async () => {
    await renderApp('/', {});
    const banner = await screen.findByRole('banner');
    expect(within(banner).getByRole('link', { name: 'Kanban, all boards' })).toBeInTheDocument();
  });
});
