import { expect, test } from '@playwright/test';

test('không gửi gì ra ngoài: CSP chặn, và app không thử gọi', async ({ page, baseURL }) => {
  const outside: string[] = [];
  page.on('request', (r) => { if (/^https?:/.test(r.url()) && !r.url().startsWith(baseURL!)) outside.push(r.url()); });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(outside).toEqual([]);
  // Chỉ xem fetch có lỗi không là chưa đủ: CORS hay mất mạng cũng làm nó lỗi. Phải là CSP chặn.
  const blockedBy = await page.evaluate(() => new Promise<string>((resolve) => {
    document.addEventListener('securitypolicyviolation', (e) => resolve(e.effectiveDirective), { once: true });
    fetch('https://example.com', { mode: 'no-cors' }).then(
      () => resolve('không bị chặn'),
      () => setTimeout(() => resolve('lỗi khác, không phải CSP'), 1000),
    );
  }));
  expect(blockedBy).toBe('connect-src');
});
