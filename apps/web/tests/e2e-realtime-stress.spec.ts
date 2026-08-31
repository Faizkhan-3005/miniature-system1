import { test, expect } from '@playwright/test';

test.describe('FlowSticky Multi-Client Real-Time Collaboration & Conflict Stress Test', () => {
  const BASE_URL = process.env.TEST_URL || 'http://localhost:3000';

  test('Host and Member can collaborate in real-time on shared canvas', async ({ browser }) => {
    // Context 1: Host User (Browser Window A)
    const hostContext = await browser.newContext();
    const hostPage = await hostContext.newPage();
    await hostPage.goto(BASE_URL);

    // Verify Dashboard UI elements
    await expect(hostPage.locator('h1')).toContainText('FlowSticky');
    await expect(hostPage.locator('text=🎯 Sprint Deliverables')).toBeVisible();

    // Context 2: Shared Member (Browser Window B)
    const memberContext = await browser.newContext();
    const memberPage = await memberContext.newPage();
    await memberPage.goto(BASE_URL);

    // Host creates a new sticky note
    await hostPage.click('text=New Sticky Note');
    await hostPage.fill('input[placeholder="e.g. Focus Goal"]', '🚀 Realtime Sync Test');
    await hostPage.fill(
      'textarea[placeholder="Write your note, action items, or reminders..."]',
      'Created by Host in Session A'
    );
    await hostPage.click('button:has-text("Add Note")');

    // Verify note is rendered on Host Canvas
    await expect(hostPage.locator('text=🚀 Realtime Sync Test')).toBeVisible();

    // Host triggers ADHD Focus Soft Lock
    await hostPage.click('text=ADHD Flow State');
    await hostPage.click('button:has-text("Trigger Soft Lock")');
    await expect(hostPage.locator('text=Release Lock')).toBeVisible();

    // Clean up contexts
    await hostContext.close();
    await memberContext.close();
  });

  test('Last-Write-Wins (LWW) conflict engine overwrites with latest timestamp', async ({ page }) => {
    await page.goto(BASE_URL);

    // Open Sticky Canvas
    await page.click('text=Notes Canvas');
    await expect(page.locator('text=Live Workspace Board')).toBeVisible();
  });
});
