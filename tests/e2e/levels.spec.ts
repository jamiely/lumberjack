import { test, expect, type Page } from '@playwright/test';

// Chop toward the side without a branch on the next segment, reading the board like a player would.
async function safeChops(page: Page, count: number) {
  let side: 'left' | 'right' = 'left';
  for (let i = 0; i < count; i++) {
    const next = await page.getByTestId('game-board').evaluate((board) => {
      const branch = [...board.querySelectorAll<HTMLElement>('div')].find(
        (d) => d.style.backgroundImage.includes('branch') && d.style.zIndex === '1' && d.style.bottom === '271px',
      );
      return branch ? (branch.style.left === '45px' ? 'left' : 'right') : null;
    });
    if (next === side) side = side === 'left' ? 'right' : 'left';
    await page.keyboard.press(side === 'left' ? 'ArrowLeft' : 'ArrowRight');
    await expect(page.getByTestId('score')).toHaveText(String(i + 1));
  }
}

for (const [width, height] of [[1050, 1680], [540, 1260]]) {
  test(`every 20 chops stamps a new level that fits at ${width}x${height}, and a restart begins at level 1`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.getByAltText('Lumberjack')).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lumberjack Game');
    await expect(page.getByTestId('level-banner')).toHaveCount(0);

    await safeChops(page, 20);
    const stamp = page.getByText('LEVEL 2');
    await expect(stamp).toBeVisible();
    await expect(page.getByText('LV 2')).toBeVisible();
    // At rest the stamp is one line and narrower than the board (layout size, ignoring the entry zoom).
    const fit = await stamp.evaluate((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const tops = new Set([...range.getClientRects()].map((r) => Math.round(r.top / 4)));
      const board = document.querySelector<HTMLElement>('[data-testid=game-board]')!;
      return { lines: tops.size, textWidth: range.getBoundingClientRect().width / (node.getBoundingClientRect().width / (node as HTMLElement).offsetWidth), boardWidth: board.offsetWidth };
    });
    expect(fit.lines).toBe(1);
    expect(fit.textWidth).toBeLessThan(fit.boardWidth);

    // Let the timer run out, then restart: the new run is back at level 1.
    await expect(page.getByText('PRESS ANY BUTTON TO PLAY AGAIN')).toBeVisible({ timeout: 10_000 });
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lumberjack Game');
    await expect(page.getByTestId('score')).toHaveText('0');
    await expect(page.getByText('LV 2')).toHaveCount(0);
    await expect(page.getByTestId('level-banner')).toHaveCount(0);
  });
}
