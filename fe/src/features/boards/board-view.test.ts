import { screen, within } from '@testing-library/vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { openBoard } from '@/test/board';

describe('board', () => {
  afterEach(() => vi.unstubAllGlobals());

  const lane = (name: string) => screen.getByRole('region', { name });

  it('shows columns with their cards, marking yours and the locked ones', async () => {
    await openBoard();
    await screen.findByRole('heading', { level: 1, name: 'Demo launch board' });

    const [mine, other] = within(lane('To do')).getAllByRole('article');
    expect(mine).toHaveTextContent('Yours');
    expect(mine).toHaveTextContent('2 comments');
    expect(mine).not.toHaveTextContent('You cannot move this card');
    expect(other).toHaveTextContent('You cannot move this card');
    expect(within(lane('Done')).queryAllByRole('article')).toHaveLength(0);
    expect(document.title).toBe('Demo launch board - Kanban');
  });

  it('locks nothing for an administrator', async () => {
    await openBoard({}, { role: 'admin' });
    await screen.findByText('someone elses');
    expect(screen.queryByText('You cannot move this card')).not.toBeInTheDocument();
  });

  it('switches the column shown on small screens', async () => {
    const { user } = await openBoard();
    const done = await screen.findByRole('button', { name: 'Done', pressed: false });
    await user.click(done);
    expect(done).toHaveAttribute('aria-pressed', 'true');
    expect(lane('To do').className).toContain('max-md:!hidden');
  });

  it('says when the board is gone', async () => {
    await openBoard({ 'GET /boards/1': () => ({ status: 404, code: 'ERR_NOT_FOUND' }) });
    expect(await screen.findByText('That board was not found')).toBeInTheDocument();
  });
});
