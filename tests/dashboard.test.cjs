const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');

const baseURL = process.env.PREVIEW_URL || 'http://127.0.0.1:59134/';

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(baseURL);
    await page.getByRole('button', { name: 'Admin demo', exact: true }).click();
    const dashboard = page.frameLocator('iframe.corbel-preview');
    await page.locator('iframe.corbel-preview').scrollIntoViewIfNeeded();
    await dashboard.getByRole('heading', { name: /^Revenue/ }).first().waitFor();
    assert.equal(await dashboard.getByRole('tab', { name: 'Online', exact: true }).count(), 1);
    await dashboard.getByRole('tab', { name: 'Online', exact: true }).click();
    assert.equal(await dashboard.getByRole('tab', { name: 'Online', exact: true }).getAttribute('aria-selected'), 'true');
    const download = page.waitForEvent('download');
    await dashboard.getByRole('button', { name: 'Export', exact: true }).click();
    assert.equal((await download).suggestedFilename(), 'corbel-online-2026.csv');
    await dashboard.getByRole('button', { name: 'Open orders', exact: true }).click();
    await dashboard.getByPlaceholder('Order, customer or city').fill('Sofia');
    await dashboard.getByRole('row', { name: 'Order #10482, Sofia Bianchi, Pending', exact: true }).click();
    await dashboard.getByRole('dialog', { name: 'Order #10482', exact: true }).waitFor();
    await dashboard.getByRole('button', { name: 'Mark as paid', exact: true }).click();
    await dashboard.getByRole('button', { name: 'Close', exact: true }).click();
    await dashboard.getByRole('row', { name: 'Order #10482, Sofia Bianchi, Paid', exact: true }).waitFor();
    await page.evaluate(() => render());
    await dashboard.getByRole('row', { name: 'Order #10482, Sofia Bianchi, Paid', exact: true }).waitFor();
    await page.getByRole('heading', { name: 'Room occupancy', exact: true }).waitFor();
    assert.equal(await page.locator('.hotel-overview').count(), 1);
    assert.equal(await page.getByRole('heading', { name: 'Component demo', exact: true }).count(), 1);
    await page.locator('.nav[data-page="Rooms"]').click();
    await page.locator('.room').first().click();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await page.locator('.nav[data-page="Dashboard"]').click();
    await dashboard.getByRole('heading', { name: /^Revenue/ }).first().waitFor();
    await page.locator('iframe.corbel-preview').scrollIntoViewIfNeeded();
    await page.screenshot({ path: 'tests/dashboard-desktop.png' });

    if(await dashboard.getByRole('button', { name: 'More pages', exact: true }).isVisible()){
      await dashboard.getByRole('button', { name: 'More pages', exact: true }).click();
    }
    await dashboard.getByRole('button', { name: 'Settings', exact: true }).click();
    await dashboard.getByRole('heading', { name: 'Appearance', exact: true }).waitFor();
    await dashboard.getByRole('button', { name: 'Dark', exact: true }).click();
    assert.equal(await dashboard.locator('.cb').getAttribute('data-theme'), 'dark');
    await page.getByRole('button', { name: 'New Booking', exact: true }).click();
    await page.getByLabel('Customer name *', { exact: true }).fill('Component Test');
    await page.getByLabel('Mobile number *', { exact: true }).fill('9000000000');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.locator('.screen-view:not(.screen-leaving) .room:not([disabled])').first().click();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    assert.equal(await page.getByLabel('Customer name *', { exact: true }).inputValue(), 'Component Test');
    await page.locator('.nav[data-page="Dashboard"]').click();

    await page.evaluate(() => navigator.serviceWorker.ready);
    await page.reload();
    await dashboard.getByRole('heading', { name: /^Revenue/ }).first().waitFor();
    await context.setOffline(true);
    await page.reload();
    await dashboard.getByRole('heading', { name: /^Revenue/ }).first().waitFor();
    await context.setOffline(false);
    await context.close();

    const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
    const phone = await mobile.newPage();
    phone.on('pageerror', error => errors.push(error.message));
    await phone.goto(baseURL);
    await phone.getByRole('button', { name: 'Employee demo', exact: true }).click();
    const phoneDashboard = phone.frameLocator('iframe.corbel-preview');
    await phoneDashboard.getByRole('heading', { name: /^Revenue/ }).first().waitFor();
    assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    assert.equal(await phoneDashboard.locator('body').evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    await phone.screenshot({ path: 'tests/dashboard-mobile.png' });
    await phone.getByRole('button', { name: 'Open menu', exact: true }).click();
    await phone.locator('.nav[data-page="Rooms"]').click();
    await phone.getByRole('heading', { name: 'Rooms', exact: true }).waitFor();
    await mobile.close();
    assert.deepEqual(errors, []);
    console.log('Dashboard integration passed: charts, filters, CSV, orders, theme, refresh, hotel navigation, booking steps, offline, mobile, no runtime errors.');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
