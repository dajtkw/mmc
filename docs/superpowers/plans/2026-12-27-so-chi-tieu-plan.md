# Sổ Chi Tiêu — Kế hoạch triển khai

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **👤 = người làm tự code. Agent không viết hộ phần này**, kể cả khi họ kẹt: chỉ giải thích, đặt câu hỏi, gợi ý hướng và review. Gặp bước 👤 thì dừng và chờ. 🤖 = agent làm.

**Goal:** App web một người dùng, trả lời "tháng này còn tiêu được bao nhiêu", nhập được sao kê CSV mà không trùng.

**Architecture:** Web tĩnh, dữ liệu trong IndexedDB. `src/core/` là hàm thuần có test đơn vị; `src/db.ts` lưu trữ; `src/screens/` là giao diện React gọi vào lõi.

**Tech Stack:** Node 24, TypeScript 7, React 19, Vite 8, Dexie 4, Zod 4, Vitest 5, Playwright + axe, oxlint, GitHub Actions + Pages.

**Spec:** `docs/superpowers/specs/2026-12-27-so-chi-tieu-design.md`

## Global Constraints

- Thư mục dự án: `C:\Users\btd14\Sources\mmc`, clone từ `https://github.com/dajtkw/mmc` (nhánh `main`). Repo dùng SHA-256: không `git init` lại, luôn clone. Tên hiển thị của app vẫn là "Sổ Chi Tiêu".
- Tiền là số nguyên đồng; `amount > 0`; ngày là chuỗi `YYYY-MM-DD` theo giờ địa phương.
- `src/core/` không import React, Dexie, `window` hay `document`.
- Không lưu số dư hiện tại. Mọi thao tác ghi nhiều bản ghi nằm trong một transaction của Dexie.
- Không request ra ngoài, không analytics, không font CDN.
- `style={{}}` của React dùng được dưới CSP (React gán qua CSSOM, đã kiểm); nếu sau này thêm SSR hoặc prerender thì phải xem lại. Không dùng thẻ `<style>` hay `dangerouslySetInnerHTML`.
- Đổi cấu trúc dữ liệu thì phải tăng **cả hai** version: `db.version(n).stores().upgrade()` của Dexie và `version` trong file sao lưu, kèm hàm chuyển từ bản cũ và một test đọc file bản cũ.
- Không commit sao kê hay file sao lưu thật. Fixture chỉ dùng dữ liệu bịa.
- Giao diện tiếng Việt, `<html lang="vi">`, dùng được bằng bàn phím, xem được ở chiều rộng 360px.
- Mỗi task một nhánh và một PR. Commit theo Conventional Commits.

## Review Focus

1. **Mở app lúc 0–7 giờ sáng**: ngày phải là hôm nay ở VN → e2e cố định giờ 01:30 (Task 4).
2. **Nhập lại cùng file, file chồng ngày, hoặc nhập ở hai tab**: không nhân đôi → `dedupe.test.ts` (Task 7), `db.test.ts` (Task 8), e2e nhập hai lần (Task 8).
3. **File ngăn bằng `;` mà số tiền có dấu `,`**: không vỡ cột → `csv.test.ts` (Task 6).
4. **File sao lưu hỏng hoặc trỏ tới ví không tồn tại**: từ chối, dữ liệu cũ còn nguyên → `backup.test.ts` + e2e (Task 5).
5. **CSV không phải UTF-8**: báo cách lưu lại, không nhập chữ vỡ → e2e (Task 8).
6. **Chọn nhầm cột rồi nhập hàng trăm dòng**: xoá được cả lần nhập, kể cả khi vài dòng đã ghép chuyển khoản → `imports.test.ts` + e2e (Task 8).

## Thứ tự và chia việc

| Task | 👤 Bạn tự code | 🤖 Agent | Xong thì có |
|---|---|---|---|
| 1. Khung + deploy | Tạo repo, bật Pages | Scaffold, CI, CSP | URL thật |
| 2. Tiền | `money.ts` | Test | |
| 3. Số dư + hạn mức | `ledger.ts`, `budget.ts` | Test | |
| 4. Nhập tay + tổng quan | `OverviewScreen.tsx` | DB, các màn hình khác | |
| 5. Sao lưu, dữ liệu mẫu, a11y | Review | `backup.ts`, `demo.ts`, test a11y | **v0.1: bản chạy thử** |
| 6. Đọc sao kê | `csv.ts`, `statement.ts` | Test | |
| 7. Chống trùng + quy tắc | `text.ts`, `dedupe.ts`, `rules.ts` | Test | |
| 8. Nhập sao kê + hoàn tác | `imports.ts` | Giao diện, DB, test | |
| 9. Đối soát | `reconcile.ts`, thử bằng sao kê thật | Test, giao diện | **v0.2: dùng thật** |
| 10. Ghép chuyển khoản | `transfers.ts` | Test, giao diện | |
| 11. README | Viết README | Rà lại | **v1.0** |

Không có hạn chót. **v0.1 là bản để thử, chưa phải để dùng hằng ngày**: gõ tay mọi giao dịch rất dễ bỏ cuộc. Dùng thật bắt đầu từ v0.2, và điều làm bạn bực khi dùng quan trọng hơn thứ tự ở bảng này.

**Ghi chép (👤, không bắt buộc):** xong Task 7, 9, 10 thì viết một trang vào `docs/notes/`: vì sao khoá chống trùng cần số thứ tự, vì sao không sửa số dư đầu kỳ sau lần đối soát đầu, vì sao không tự ghép chuyển khoản. Sau này đem lên blog được ngay. Chỉ dùng số liệu bịa, không đăng số dư thật.

## Cấu trúc file

```text
src/core/      types, money, ledger, budget, backup, csv, statement, text, dedupe, rules,
               imports, reconcile, transfers
src/db.ts      schema Dexie + các thao tác ghi
src/today.ts   ngày hôm nay theo giờ địa phương
src/App.tsx    điều hướng theo location.hash
src/screens/   OverviewScreen, TransactionsScreen, ImportScreen, SettingsScreen
src/demo.ts    dữ liệu mẫu
tests/core/    test đơn vị + helpers.ts
tests/db/      test db.ts với fake-indexeddb
tests/e2e/     Playwright
tests/fixtures/ sao kê bịa
```

---

### Task 1: Khung dự án, CI, deploy

**Người làm:** 👤 Step 1, 6 · 🤖 còn lại

**Files:** Create toàn bộ khung; `vite.config.ts`, `tsconfig.test.json`, `playwright.config.ts`, `.github/workflows/ci.yml`, `src/core/types.ts`, `tests/core/helpers.ts`, `tests/e2e/privacy.spec.ts`

**Interfaces:** Produces các kiểu trong `types.ts`; `npm run check` (type + lint + unit), `npm run build`, `npm run test:e2e`.

- [x] **Step 1 👤: Bật Pages** cho repo `dajtkw/mmc` (đã tạo và clone): Settings → Pages → Source: **GitHub Actions**.

- [x] **Step 2: Scaffold**

Thư mục đã có `docs/` và `.git`, nên tạo template ở một thư mục tạm **trống** rồi chép sang, giữ nguyên `docs/` và `README.md`. Không dùng `--overwrite`: nó xoá file đang có.

```bash
# trong thư mục tạm trống
npm create vite@latest . -- --template react-ts --no-interactive
# chép mọi thứ trừ README.md sang C:\Users\btd14\Sources\mmc, đổi "name" trong package.json thành "mmc", rồi chạy ở đó:
npm i
npm i dexie dexie-react-hooks zod
npm i -D vitest @playwright/test @axe-core/playwright fake-indexeddb
npx playwright install chromium
```

Template `react-ts` hiện có sẵn `oxlint` và `@types/node`; mở `package.json` xác nhận, thiếu thì cài. Commit `package-lock.json` để khoá phiên bản. Xoá ảnh và CSS mẫu; `App.tsx` chỉ còn `<main><h1>Sổ Chi Tiêu</h1></main>`; `index.html` đổi `lang="vi"` và `<title>Sổ Chi Tiêu</title>`. `.nvmrc` ghi `24`. Thêm script:

```json
"check": "tsc -b && oxlint && vitest run tests/core tests/db",
"test:e2e": "playwright test"
```

Thêm vào `.gitignore`:

```gitignore
*.csv
*.xls
*.xlsx
so-chi-tieu-*.json
!tests/fixtures/*
playwright-report/
test-results/
```

- [x] **Step 3: Cấu hình**

`vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

// Chỉ gắn lúc build: dev server của Vite cần script inline và websocket.
const csp: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: () => [{
    tag: 'meta',
    injectTo: 'head-prepend',
    attrs: {
      'http-equiv': 'Content-Security-Policy',
      content: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'",
    },
  }],
};

export default defineConfig({ base: './', plugins: [react(), csp] });
```

`tsconfig.test.json` (thêm `{ "path": "./tsconfig.test.json" }` vào `references` trong `tsconfig.json`):

```json
{
  "extends": "./tsconfig.app.json",
  "compilerOptions": {
    "tsBuildInfoFile": "./node_modules/.tmp/tsconfig.test.tsbuildinfo",
    "types": ["node", "vite/client"]
  },
  "include": ["src", "tests", "playwright.config.ts"]
}
```

`playwright.config.ts`:

```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: 'http://localhost:4173', timezoneId: 'Asia/Ho_Chi_Minh', locale: 'vi-VN' },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
});
```

- [x] **Step 4: Kiểu dữ liệu và test riêng tư**

`src/core/types.ts`:

```ts
export type Id = string;
/** 'YYYY-MM-DD', theo lịch địa phương. Không dùng Date để tránh lệch múi giờ. */
export type IsoDate = string;
/** Số nguyên đồng. */
export type Dong = number;

export type Wallet = {
  id: Id;
  name: string;
  openingBalance: Dong;
  /** Lần đối soát khớp gần nhất: cuối ngày date, ngân hàng báo balance. */
  reconciled: { date: IsoDate; balance: Dong } | null;
};
export type Category = { id: Id; name: string };
/** month: 'YYYY-MM'. Áp dụng từ tháng đó tới khi có mức mới. */
export type Budget = { month: string; limit: Dong };
export type Rule = { id: Id; contains: string; categoryId: Id };

/** amount luôn > 0; chiều tiền nằm ở kind. importKeys rỗng nếu nhập tay. */
type Base = { id: Id; date: IsoDate; amount: Dong; note: string; importKeys: string[] };
export type Entry = Base & { kind: 'income' | 'expense'; walletId: Id; categoryId: Id | null };
export type Transfer = Base & { kind: 'transfer'; fromWalletId: Id; toWalletId: Id };
export type Transaction = Entry | Transfer;

/** Một lần nhập sao kê. Giao dịch thuộc lần nhập nào thì tra qua importKeys, không lưu hai nơi. */
export type ImportBatch = { id: Id; walletId: Id; fileName: string; importedAt: string; keys: string[] };
```

`tests/core/helpers.ts`:

```ts
import type { Entry, Transfer } from '../../src/core/types';

let n = 0;
export const entry = (kind: Entry['kind'], amount: number, over: Partial<Entry> = {}): Entry => ({
  id: `t${++n}`, kind, amount, date: '2026-12-10', walletId: 'bank', categoryId: null, note: '', importKeys: [], ...over,
});
export const transfer = (amount: number, over: Partial<Transfer> = {}): Transfer => ({
  id: `t${++n}`, kind: 'transfer', amount, date: '2026-12-10', fromWalletId: 'bank', toWalletId: 'cash', note: '', importKeys: [], ...over,
});
```

`tests/e2e/privacy.spec.ts`:

```ts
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
```

- [x] **Step 5: CI** — `.github/workflows/ci.yml`

```yaml
name: ci

on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: ${{ github.event_name == 'pull_request' }}

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run check
      - run: npm run build
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v7
        if: failure()
        with:
          name: playwright
          path: test-results
      - uses: actions/upload-pages-artifact@v5
        if: github.ref == 'refs/heads/main'
        with:
          path: dist

  deploy:
    needs: quality
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    permissions:
      pages: write
      id-token: write
    environment:
      name: github-pages
      url: ${{ steps.deploy.outputs.page_url }}
    steps:
      - id: deploy
        uses: actions/deploy-pages@v5
```

`concurrency` đặt ở cấp workflow nên bao luôn job `deploy`: hai lần push `main` chạy lần lượt, không huỷ giữa chừng.

- [ ] **Step 6: Verify + đẩy lên**

Run: `npx tsc -b && npm run build && npm run test:e2e` — Expected: 1 test pass. (`npm run check` báo "no test files" tới Task 2; trong task này thêm `--passWithNoTests` vào script `check`, Task 2 bỏ đi.)

Commit `chore: scaffold app with ci and pages deploy`, push `main`. Expected: workflow xanh, mở `https://dajtkw.github.io/mmc/` thấy tiêu đề. 👤 Sau đó bật branch protection cho `main`: cần PR và check `quality`; không bật "Do not allow bypassing" để còn lối thoát khi CI hỏng vì lý do ngoài code.

---

### Task 2: Đọc và hiển thị tiền

**Người làm:** 🤖 Step 1 · 👤 Step 2 · 🤖 review

**Files:** Create `src/core/money.ts` · Test `tests/core/money.test.ts`

**Interfaces:** Produces `parseDong(text: string): Dong | null`, `formatDong(n: Dong): string`

- [ ] **Step 1: Test** (chạy `npm run check` phải fail vì thiếu module)

```ts
import { describe, expect, it } from 'vitest';
import { formatDong, parseDong } from '../../src/core/money';

describe('parseDong', () => {
  it.each([
    ['1234567', 1234567],
    ['1.234.567', 1234567],
    ['1,234,567', 1234567],
    ['1.234', 1234],
    ['1.234.567,00', 1234567],
    ['1,234,567.00', 1234567],
    ['-50.000', -50000],
    ['+50,000', 50000],
    [' 50.000 ₫ ', 50000],
    ['50,000 VND', 50000],
    ['0', 0],
  ])('đọc %j thành %d', (text, expected) => expect(parseDong(text)).toBe(expected));

  it.each(['', 'abc', '12.34.567', '1.234,5', '1,50', '--5', '99999999999999999999'])(
    'trả null với %j thay vì đoán',
    (text) => expect(parseDong(text)).toBeNull(),
  );
});

it('formatDong hiển thị kiểu Việt Nam', () => {
  expect(formatDong(1234567)).toBe('1.234.567\u00a0₫');
  expect(formatDong(-50000)).toBe('-50.000\u00a0₫');
});
```

- [ ] **Step 2 👤: Code `money.ts`** cho tới khi `npm run check` xanh.

Câu hỏi để nghĩ: làm sao phân biệt dấu ngăn nghìn với dấu thập phân khi cả `.` và `,` đều có thể là một trong hai? Vì sao `1,50` phải trả `null`? `Number.isSafeInteger` bảo vệ khỏi điều gì?

- [ ] **Step 3: Review, commit** `feat(core): parse and format dong`

---

### Task 3: Số dư, tổng tháng, hạn mức

**Người làm:** 🤖 Step 1 · 👤 Step 2 · 🤖 review

**Files:** Create `src/core/ledger.ts`, `src/core/budget.ts` · Test `tests/core/ledger.test.ts`, `tests/core/budget.test.ts`

**Interfaces:**
- `walletBalances(wallets: Wallet[], txs: Transaction[]): Map<Id, Dong>`
- `monthSummary(txs: Transaction[], month: string): { income: Dong; expense: Dong }` với `month` dạng `YYYY-MM`
- `limitFor(budgets: Budget[], month: string): Dong | null`
- `safeToSpend(input: { limit: Dong; txs: Transaction[]; today: IsoDate }): { spent: Dong; remaining: Dong; daysLeft: number; perDay: Dong }`
  - `spent` chỉ tính chi của **tháng chứa `today`**; `daysLeft` cũng theo tháng đó, tính cả hôm nay.
  - Hạn mức đặt từ tháng trước vẫn áp dụng nguyên cho tháng này; phần chưa tiêu của tháng trước **không** cộng dồn. Nơi gọi dùng `limitFor(budgets, today.slice(0, 7))`.

- [ ] **Step 1: Test**

`tests/core/ledger.test.ts`:

```ts
import { expect, it } from 'vitest';
import { monthSummary, walletBalances } from '../../src/core/ledger';
import { entry, transfer } from './helpers';

const wallets = [
  { id: 'bank', name: 'Ngân hàng', openingBalance: 1_000_000, reconciled: null },
  { id: 'cash', name: 'Tiền mặt', openingBalance: 0, reconciled: null },
];

it('số dư = đầu kỳ + thu − chi, chuyển khoản chỉ dời tiền giữa hai ví', () => {
  const txs = [entry('income', 500_000), entry('expense', 200_000), transfer(300_000)];
  const b = walletBalances(wallets, txs);
  expect(b.get('bank')).toBe(1_000_000);
  expect(b.get('cash')).toBe(300_000);
  expect(walletBalances(wallets, [...txs].reverse())).toEqual(b);
});

it('ví chưa có giao dịch vẫn có số dư; giao dịch trỏ tới ví lạ thì báo lỗi', () => {
  expect(walletBalances(wallets, []).get('bank')).toBe(1_000_000);
  expect(() => walletBalances(wallets, [entry('income', 1, { walletId: 'x' })])).toThrow(/x/);
});

it('tổng tháng không tính chuyển khoản và không lẫn tháng khác', () => {
  const txs = [
    entry('income', 10_000_000, { date: '2026-12-01' }),
    entry('expense', 70_000, { date: '2026-12-31' }),
    entry('expense', 999, { date: '2027-01-01' }),
    transfer(5_000_000),
  ];
  expect(monthSummary(txs, '2026-12')).toEqual({ income: 10_000_000, expense: 70_000 });
});
```

`tests/core/budget.test.ts`:

```ts
import { expect, it } from 'vitest';
import { limitFor, safeToSpend } from '../../src/core/budget';
import { entry, transfer } from './helpers';

it('chia phần còn lại cho số ngày còn lại, tính cả hôm nay', () => {
  const txs = [entry('expense', 4_500_000), entry('income', 9_000_000), transfer(1_000_000)];
  expect(safeToSpend({ limit: 6_000_000, txs, today: '2026-12-27' })).toEqual({
    spent: 4_500_000, remaining: 1_500_000, daysLeft: 5, perDay: 300_000,
  });
});

it('làm tròn xuống để không gợi ý tiêu lố', () => {
  expect(safeToSpend({ limit: 1_000_000, txs: [], today: '2026-12-29' }).perDay).toBe(333_333);
});

it('đã vượt hạn mức: remaining âm, perDay bằng 0', () => {
  const r = safeToSpend({ limit: 100_000, txs: [entry('expense', 150_000)], today: '2026-12-10' });
  expect(r.remaining).toBe(-50_000);
  expect(r.perDay).toBe(0);
});

it('đếm đúng ngày cuối tháng, kể cả năm nhuận', () => {
  expect(safeToSpend({ limit: 0, txs: [], today: '2026-12-31' }).daysLeft).toBe(1);
  expect(safeToSpend({ limit: 0, txs: [], today: '2028-02-28' }).daysLeft).toBe(2);
});

it('hạn mức dùng mức gần nhất đã đặt, không lấy mức của tháng sau', () => {
  const budgets = [{ month: '2027-01', limit: 9 }, { month: '2026-10', limit: 5 }, { month: '2026-11', limit: 7 }];
  expect(limitFor(budgets, '2026-12')).toBe(7);
  expect(limitFor(budgets, '2026-09')).toBeNull();
});

it('chỉ tính chi của tháng chứa today', () => {
  const txs = [entry('expense', 7, { date: '2026-11-30' }), entry('expense', 5, { date: '2026-12-01' })];
  expect(safeToSpend({ limit: 100, txs, today: '2026-12-10' }).spent).toBe(5);
});
```

- [ ] **Step 2 👤: Code hai module.** Câu hỏi: TypeScript giúp gì khi bạn kiểm `t.kind === 'transfer'`? Tính số ngày trong tháng thế nào mà không cần bảng 28/30/31?

- [ ] **Step 3: Review, commit** `feat(core): balances, month summary and safe-to-spend`

---

### Task 4: Lưu trữ, nhập tay, tổng quan

**Người làm:** 🤖 Step 1–3 · 👤 Step 4 · 🤖 Step 5

**Files:** Create `src/db.ts`, `src/today.ts`, `src/screens/TransactionsScreen.tsx`, `src/screens/SettingsScreen.tsx`, `src/screens/OverviewScreen.tsx`, `src/app.css`; Modify `src/App.tsx` · Test `tests/e2e/manual.spec.ts`

**Interfaces:**
- Consumes: Task 2, 3.
- `db`: Dexie tên `so-chi-tieu`, version 1, bảng `wallets: 'id'`, `categories: 'id'`, `rules: 'id'`, `budgets: 'month'`, `transactions: 'id, date, *importKeys'`, `imports: 'id'`.
- `today(): IsoDate` ghép từ `getFullYear/getMonth/getDate`, **không** dùng `toISOString()`.
- `useAppData(): AppDataView | undefined` trong `src/db.ts`, bọc `useLiveQuery`, trả `{ wallets, categories, rules, budgets, transactions, imports }`; `undefined` khi đang tải.
- `OverviewScreen({ data, today }: { data: AppDataView; today: IsoDate })`

- [ ] **Step 1: Test e2e**

```ts
import { expect, test } from '@playwright/test';

test('nhập tay rồi thấy đúng số còn lại, kể cả lúc 1 rưỡi sáng', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-26T18:30:00Z')); // 01:30 ngày 27/12 giờ VN
  await page.goto('/#/cai-dat');
  await page.getByLabel('Tên ví').fill('Tiền mặt');
  await page.getByLabel('Số dư đầu kỳ').fill('2.000.000');
  await page.getByRole('button', { name: 'Thêm ví' }).click();
  await page.getByLabel('Hạn mức tháng').fill('1.000.000');
  await page.getByRole('button', { name: 'Lưu hạn mức' }).click();

  await page.goto('/#/giao-dich');
  await expect(page.getByLabel('Ngày')).toHaveValue('2026-12-27');
  await page.getByLabel('Số tiền').fill('500.000');
  await page.getByLabel('Ghi chú').fill('Đi chợ');
  await page.getByRole('button', { name: 'Thêm giao dịch' }).click();
  await expect(page.getByRole('row', { name: /Đi chợ/ })).toBeVisible();

  await page.goto('/#/');
  await page.reload();
  await expect(page.getByTestId('remaining')).toHaveText(/500\.000/);
  await expect(page.getByTestId('per-day')).toHaveText(/100\.000/); // còn 5 ngày
  await expect(page.getByTestId('wallet-balances')).toContainText('1.500.000');

  await page.goBack(); // nút Back phải đổi màn hình
  await expect(page.getByRole('heading', { level: 1, name: 'Giao dịch' })).toBeVisible();
});
```

- [ ] **Step 2: `db.ts`, `today.ts`, `App.tsx`**

Lần đầu tạo DB, thêm danh mục: Ăn uống, Đi lại, Hoá đơn, Mua sắm, Sức khoẻ, Lương, Khác. `App.tsx` định tuyến theo `location.hash` và **nghe sự kiện `hashchange`** (dùng `useSyncExternalStore`), có `<nav aria-label="Chính">` với link `#/` (Tổng quan), `#/giao-dich`, `#/cai-dat`; Task 8 thêm `#/nhap-sao-ke`. Link hiện tại có `aria-current="page"`; mỗi màn hình có một `<h1>`. Gọi `navigator.storage?.persist?.()` sau khi tạo ví đầu tiên.

- [ ] **Step 3: `TransactionsScreen`, `SettingsScreen`**

- Giao dịch: form thêm/sửa với Loại (mặc định Chi), Ngày, Số tiền, Ví, Danh mục, Ghi chú; chọn Chuyển khoản thì hiện Từ ví và Đến ví, cấm trùng nhau. Danh sách mới nhất trên đầu, có Sửa và Xoá (hỏi lại). `parseDong` trả `null` hoặc ≤ 0 thì báo lỗi cạnh ô, không lưu.
- Cài đặt: ví, danh mục, quy tắc (chứa chữ gì → danh mục nào), hạn mức tháng. Ví còn giao dịch, danh mục còn được dùng thì không cho xoá và nói rõ lý do.

- [ ] **Step 4 👤: Code `OverviewScreen.tsx`**

Hiện: còn lại (to nhất, `data-testid="remaining"`), mỗi ngày (`per-day`), đã chi, số ngày còn lại, số dư từng ví (`wallet-balances`). Chưa có ví thì mời tạo ví; chưa có hạn mức thì mời đặt hạn mức; vượt hạn mức thì nói "Đã vượt …" bằng chữ, không chỉ bằng màu đỏ. Mọi phép tính lấy từ `src/core/`.

- [ ] **Step 5: Verify, commit**

Run: `npm run check && npm run build && npm run test:e2e` — Expected: 2 test e2e pass. Commit `feat: manual entry and monthly overview`

---

### Task 5: Sao lưu, dữ liệu mẫu, kiểm a11y

**Người làm:** 🤖 · 👤 review

Làm trước khi nhập dữ liệu thật: trình duyệt có thể xoá dữ liệu.

**Files:** Create `src/core/backup.ts`, `src/demo.ts`; Modify `src/db.ts`, `src/screens/SettingsScreen.tsx` · Test `tests/core/backup.test.ts`, `tests/e2e/backup.spec.ts`, `tests/e2e/a11y.spec.ts`

**Interfaces:**
- `type AppData = { wallets: Wallet[]; categories: Category[]; rules: Rule[]; budgets: Budget[]; transactions: Transaction[]; imports: ImportBatch[] }`; `AppDataView` ở Task 4 đổi thành kiểu này.
- `serializeBackup(data: AppData, exportedAt: string): string` → JSON `{ version: 1, exportedAt, data }`
- `parseBackup(text: string): AppData` — throw nếu sai cấu trúc hoặc tham chiếu tới ví/danh mục không có.
- `replaceAll(data: AppData): Promise<void>` trong `db.ts`: xoá và ghi lại trong **một** transaction.

- [ ] **Step 1: Test đơn vị**

```ts
import { expect, it } from 'vitest';
import { parseBackup, serializeBackup, type AppData } from '../../src/core/backup';
import { entry, transfer } from './helpers';

const data: AppData = {
  wallets: [{ id: 'bank', name: 'VCB', openingBalance: 0, reconciled: { date: '2026-12-10', balance: -31_000 } }, { id: 'cash', name: 'Tiền mặt', openingBalance: 0, reconciled: null }],
  categories: [{ id: 'food', name: 'Ăn uống' }],
  rules: [{ id: 'r', contains: 'grab food', categoryId: 'food' }],
  budgets: [{ month: '2026-12', limit: 6_000_000 }],
  transactions: [entry('expense', 30_000, { categoryId: 'food', importKeys: ['k'] }), transfer(1_000)],
  imports: [{ id: 'i', walletId: 'bank', fileName: 'a.csv', importedAt: '2026-12-11T00:00:00Z', keys: ['k'] }],
};
const broken = (change: (d: AppData) => void) => {
  const copy = structuredClone(data);
  change(copy);
  return () => parseBackup(serializeBackup(copy, '2026-12-27'));
};

it('xuất rồi nhập lại được đúng dữ liệu cũ', () => {
  expect(parseBackup(serializeBackup(data, '2026-12-27'))).toEqual(data);
});

it('từ chối file hỏng thay vì nhập một phần', () => {
  expect(() => parseBackup('không phải json')).toThrow();
  expect(() => parseBackup('{"version":99}')).toThrow();
  expect(broken((d) => { d.transactions[0]!.amount = -1; })).toThrow();
  expect(broken((d) => { d.transactions[0]!.amount = 1.5; })).toThrow();
  expect(broken((d) => { d.wallets.pop(); })).toThrow();
  expect(broken((d) => { d.categories = []; })).toThrow();
});
```

- [ ] **Step 2: Test e2e**

```ts
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('xuất, đổi dữ liệu, nhập lại thì về như cũ; file hỏng không làm mất gì', async ({ page }) => {
  await page.goto('/#/cai-dat');
  const addWallet = async (name: string) => {
    await page.getByLabel('Tên ví').fill(name);
    await page.getByLabel('Số dư đầu kỳ').fill('0');
    await page.getByRole('button', { name: 'Thêm ví' }).click();
    await expect(page.getByTestId('wallets')).toContainText(name);
  };
  await addWallet('Ví gốc');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Xuất dữ liệu' }).click(),
  ]);
  const good = readFileSync(await download.path());
  await addWallet('Ví thêm sau');

  page.on('dialog', (d) => d.accept());
  const input = page.getByLabel('Nhập file sao lưu');
  await input.setInputFiles({ name: 'hong.json', mimeType: 'application/json', buffer: Buffer.from('{"version":99}') });
  await expect(page.getByRole('alert')).toBeVisible();
  await expect(page.getByTestId('wallets')).toContainText('Ví thêm sau');

  await input.setInputFiles({ name: 'tot.json', mimeType: 'application/json', buffer: good });
  await expect(page.getByTestId('wallets')).not.toContainText('Ví thêm sau');
  await expect(page.getByTestId('wallets')).toContainText('Ví gốc');
});
```

- [ ] **Step 3: Implement.** Zod kiểm cấu trúc; kiểm tham chiếu bằng tay sau đó. File tải về tên `so-chi-tieu-YYYY-MM-DD.json`. Trước khi thay dữ liệu, `confirm` nêu số giao dịch sẽ bị thay. Hiện ngày sao lưu gần nhất (lưu ở `localStorage`).

- [ ] **Step 4: Dữ liệu mẫu.** `src/demo.ts` export `demoData(today: IsoDate): AppData` với 2 ví, khoảng 30 giao dịch bịa trong 2 tháng gần nhất. Nút "Dùng dữ liệu mẫu" ở Tổng quan, chỉ hiện khi chưa có ví nào.

- [ ] **Step 5: Test a11y** (`tests/e2e/a11y.spec.ts`). Làm ngay từ đây vì sửa muộn thường phải sửa cả bố cục. Sửa giao diện cho tới khi xanh, không tắt rule.

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const theme of ['light', 'dark'] as const) {
  test(`axe không lỗi, không tràn ngang ở 360px (${theme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme });
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Dùng dữ liệu mẫu' }).click();
    for (const hash of ['#/', '#/giao-dich', '#/cai-dat']) {
      await page.goto('/' + hash);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}
```

- [ ] **Step 6: Verify, commit** `feat: backup, demo data and accessibility checks`. Merge xong, tag `v0.1.0` trên `main`. 👤 Thử vài ngày bằng nhập tay để tìm chỗ khó chịu.

---

### Task 6: Đọc file sao kê

**Người làm:** 🤖 Step 1 · 👤 Step 2 · 🤖 review

**Files:** Create `src/core/csv.ts`, `src/core/statement.ts` · Test `tests/core/csv.test.ts`, `tests/core/statement.test.ts`

**Interfaces:**

```ts
export function parseCsv(text: string): string[][]; // tự nhận , ; hoặc tab; throw nếu ngoặc kép không đóng

export type Mapping = {
  headerRow: number; date: number; note: number; // chỉ số từ 0
  dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD';
  amount: { kind: 'signed'; column: number } | { kind: 'debitCredit'; debit: number; credit: number };
};
export type StatementLine = { row: number; date: IsoDate; amount: Dong; note: string }; // amount âm = tiền ra
export type Skipped = { row: number; reason: 'date' | 'amount' };                         // row đếm từ 1 như trong Excel
export function readStatement(rows: string[][], mapping: Mapping): { lines: StatementLine[]; skipped: Skipped[] };
```

Đoán dấu ngăn: chỉ xét dấu **nằm ngoài ngoặc kép**; chọn dấu khiến nhiều dòng có cùng số cột nhất, bằng nhau thì chọn dấu cho nhiều cột hơn. Không giới hạn ở vài dòng đầu, vì đầu file thường là dòng tiêu đề của ngân hàng.

Dòng trống hoàn toàn thì bỏ qua, không tính là `skipped`. Ngày chấp nhận dấu ngăn `/`, `-`, `.` và bỏ phần giờ phía sau.

- [ ] **Step 1: Test**

`tests/core/csv.test.ts`:

```ts
import { expect, it } from 'vitest';
import { parseCsv } from '../../src/core/csv';

it('tách ô, giữ dấu phẩy, ngoặc kép và xuống dòng nằm trong ngoặc', () => {
  expect(parseCsv('a,b\r\n"1,5","nói ""chào"""\r\n"hai\ndòng",x\r\n')).toEqual([
    ['a', 'b'],
    ['1,5', 'nói "chào"'],
    ['hai\ndòng', 'x'],
  ]);
});

it('bỏ BOM ở đầu file và giữ ô trống', () => {
  expect(parseCsv('\ufeffa,b,c\n1,,')).toEqual([['a', 'b', 'c'], ['1', '', '']]);
});

it('tự nhận dấu chấm phẩy dù số tiền có dấu phẩy', () => {
  const text = 'Ngày;Nội dung;Ghi nợ;Ghi có\n10/11/2026;CT DEN;;1,500,000\n10/11/2026;PHI;1,111,000;\n';
  expect(parseCsv(text)[1]).toEqual(['10/11/2026', 'CT DEN', '', '1,500,000']);
});

it('báo lỗi khi ngoặc kép không đóng', () => {
  expect(() => parseCsv('a,"b\nc')).toThrow();
});

it('dấu ngăn nằm trong ngoặc kép không được tính khi đoán', () => {
  const text = 'SAO KÊ\nNgày;Nội dung\n1;"a, b, c, d"\n2;"e, f, g, h"\n';
  expect(parseCsv(text)[2]).toEqual(['1', 'a, b, c, d']);
});
```

`tests/core/statement.test.ts`:

```ts
import { expect, it } from 'vitest';
import { readStatement, type Mapping } from '../../src/core/statement';

const mapping: Mapping = {
  headerRow: 1, date: 0, note: 1, dateFormat: 'DD/MM/YYYY',
  amount: { kind: 'debitCredit', debit: 2, credit: 3 },
};
const head = [['SAO KÊ TÀI KHOẢN'], ['Ngày giao dịch', 'Nội dung', 'Ghi nợ', 'Ghi có']];

it('ghi nợ là tiền ra (âm), ghi có là tiền vào (dương), bỏ phần giờ', () => {
  const rows = [...head, ['11/11/2026 23:40:05', 'PHI SMS', '11,000', '0'], ['10/11/2026', 'LUONG', '', '500,000']];
  expect(readStatement(rows, mapping)).toEqual({
    lines: [
      { row: 3, date: '2026-11-11', amount: -11_000, note: 'PHI SMS' },
      { row: 4, date: '2026-11-10', amount: 500_000, note: 'LUONG' },
    ],
    skipped: [],
  });
});

it('dòng không đọc được phải nằm trong skipped kèm lý do, không biến mất', () => {
  const rows = [
    ...head,
    ['31/02/2026', 'ngày sai', '1,000', ''],
    ['10/11/2026', 'cả nợ lẫn có', '1,000', '2,000'],
    ['10/11/2026', 'không có tiền', '', ''],
    ['TỔNG CỘNG', '', '11,000', '500,000'],
    [''],
  ];
  const r = readStatement(rows, mapping);
  expect(r.lines).toEqual([]);
  expect(r.skipped).toEqual([
    { row: 3, reason: 'date' },
    { row: 4, reason: 'amount' },
    { row: 5, reason: 'amount' },
    { row: 6, reason: 'date' },
  ]);
});

it('đọc được kiểu một cột tiền có dấu và ngày ISO', () => {
  const r = readStatement([['d', 'n', 'a'], ['2026-11-10', 'x', '-50.000']], {
    headerRow: 0, date: 0, note: 1, dateFormat: 'YYYY-MM-DD', amount: { kind: 'signed', column: 2 },
  });
  expect(r.lines).toEqual([{ row: 2, date: '2026-11-10', amount: -50_000, note: 'x' }]);
});
```

- [ ] **Step 2 👤: Code hai module, không dùng thư viện CSV.** Câu hỏi: vì sao `split(',')` không đủ? Duyệt từng ký tự thì cần nhớ trạng thái gì? Nếu chỉ đếm tổng số dấu thì test nào fail? `new Date(2026, 1, 31)` ra ngày nào?

- [ ] **Step 3: Review, commit** `feat(core): parse csv bank statements`

---

### Task 7: Chống trùng và quy tắc danh mục

**Người làm:** 🤖 Step 1 · 👤 Step 2 · 🤖 review

**Files:** Create `src/core/text.ts`, `src/core/dedupe.ts`, `src/core/rules.ts` · Test `tests/core/dedupe.test.ts`, `tests/core/rules.test.ts`

**Interfaces:**
- `normalizeText(s: string): string` — chữ thường, bỏ dấu, `đ`→`d`, gộp khoảng trắng. Dùng chung cho hai module dưới.
- `splitNew(walletId: Id, lines: StatementLine[], existing: ReadonlySet<string>): { fresh: { line: StatementLine; key: string }[]; duplicates: StatementLine[] }`
  - `key` = `'v1:' + JSON.stringify([walletId, date, amount, normalizeText(note), n])`, `n` là lần xuất hiện thứ mấy, đếm từ 1.
  - **Định dạng này đóng băng**, kể cả kết quả của `normalizeText`, vì chống trùng và hoàn tác đều dựa vào khoá đã lưu. Cần đổi thì thêm `v2:` và khi nhập phải so cả khoá `v1:` lẫn `v2:`; không sửa `v1`.
- `suggestCategory(note: string, rules: Rule[]): Id | null`

- [ ] **Step 1: Test**

`tests/core/dedupe.test.ts`:

```ts
import { expect, it } from 'vitest';
import { splitNew } from '../../src/core/dedupe';

const line = (date: string, amount: number, note: string, row = 1) => ({ row, date, amount, note });
const coffee = line('2026-11-10', -30_000, 'CA PHE');
const keysOf = (r: ReturnType<typeof splitNew>) => new Set(r.fresh.map((f) => f.key));

it('nhập lại đúng file cũ thì không thêm gì', () => {
  const file = [coffee, line('2026-11-11', 500_000, 'LUONG')];
  const first = splitNew('bank', file, new Set());
  expect(first.fresh).toHaveLength(2);
  const again = splitNew('bank', [...file].reverse(), keysOf(first));
  expect(again.fresh).toHaveLength(0);
  expect(again.duplicates).toHaveLength(2);
});

it('hai ly cà phê giống hệt trong ngày là hai giao dịch', () => {
  const first = splitNew('bank', [coffee, coffee], new Set());
  expect(keysOf(first).size).toBe(2);
});

it('file sau chồng lên file trước: chỉ lấy phần mới', () => {
  const first = splitNew('bank', [coffee], new Set());
  const next = splitNew('bank', [coffee, coffee, line('2026-11-12', -1_000, 'PHI')], keysOf(first));
  expect(next.fresh.map((f) => f.line.note)).toEqual(['CA PHE', 'PHI']);
});

it('định dạng khoá bị đóng băng: đổi là mọi lần nhập cũ hết khớp', () => {
  const r = splitNew('bank', [line('2026-11-10', -30_000, ' Cà  PHÊ  Đá ')], new Set());
  expect(r.fresh[0]!.key).toBe('v1:["bank","2026-11-10",-30000,"ca phe da",1]');
});

it('khác hoa thường/khoảng trắng vẫn là trùng, khác ví thì không', () => {
  const seen = keysOf(splitNew('bank', [coffee], new Set()));
  expect(splitNew('bank', [line('2026-11-10', -30_000, ' ca  phe ')], seen).fresh).toHaveLength(0);
  expect(splitNew('cash', [coffee], seen).fresh).toHaveLength(1);
});
```

`tests/core/rules.test.ts`:

```ts
import { expect, it } from 'vitest';
import { suggestCategory } from '../../src/core/rules';

const rule = (contains: string, categoryId: string) => ({ id: contains, contains, categoryId });

it('khớp không phân biệt hoa thường và dấu, kể cả đ', () => {
  const rules = [rule('điện lực', 'hoa-don')];
  expect(suggestCategory('TT TIEN DIEN LUC HN T11', rules)).toBe('hoa-don');
});

it('quy tắc dài hơn thắng, bất kể thứ tự', () => {
  const rules = [rule('grab', 'di-lai'), rule('grab food', 'an-uong')];
  expect(suggestCategory('GRAB FOOD 123', rules)).toBe('an-uong');
  expect(suggestCategory('GRAB FOOD 123', [...rules].reverse())).toBe('an-uong');
});

it('không khớp hoặc quy tắc rỗng thì trả null', () => {
  expect(suggestCategory('ABC', [rule('grab', 'di-lai'), rule('  ', 'x')])).toBeNull();
});
```

- [ ] **Step 2 👤: Code ba module.** Câu hỏi: nếu khoá chỉ gồm ngày + số tiền + nội dung thì test nào fail? Vì sao đánh số thứ tự xuất hiện giải quyết được mà vẫn không phụ thuộc thứ tự dòng? `normalize('NFD')` xử lý được `ệ` nhưng không xử lý được chữ nào?

- [ ] **Step 3: Review, commit** `feat(core): dedupe statement lines and suggest categories`

---

### Task 8: Nhập sao kê và hoàn tác

**Người làm:** 🤖 Step 1, 3, 4 · 👤 Step 2

**Files:** Create `src/core/imports.ts`, `src/screens/ImportScreen.tsx`, `tests/fixtures/sao-ke.csv`; Modify `src/db.ts`, `src/App.tsx`, `tests/e2e/a11y.spec.ts` · Test `tests/core/imports.test.ts`, `tests/db/db.test.ts`, `tests/e2e/import.spec.ts`

**Interfaces:**
- Consumes: Task 6, 7.
- `undoImport(txs: Transaction[], batch: ImportBatch): { removeIds: Id[]; restored: Entry[] }` — hàm thuần. Giao dịch thường của lần nhập thì xoá. Chuyển khoản đã ghép thì chỉ mất nửa thuộc `batch.walletId`; nửa kia trở lại thành thu hoặc chi, giữ `id` và khoá còn lại.
- `importLines(walletId: Id, fileName: string, picked: { line: StatementLine; key: string; categoryId: Id | null }[]): Promise<number>` trong `db.ts`: trong một transaction, đọc lại `importKeys` đã có, bỏ khoá đã tồn tại, ghi phần còn lại cùng một `ImportBatch`, trả số đã thêm. Không thêm gì thì không tạo `ImportBatch`.
- `undoImportBatch(id: Id): Promise<void>` trong `db.ts`: áp `undoImport` và xoá `ImportBatch`, trong một transaction.

Lần nhập gắn với giao dịch qua `importKeys` thay vì thêm trường `importBatchId`: một chuyển khoản đã ghép thuộc về hai lần nhập, một trường không chứa đủ.

- [ ] **Step 1: Test lõi, test DB, fixture, test e2e**

`tests/core/imports.test.ts`:

```ts
import { expect, it } from 'vitest';
import { undoImport } from '../../src/core/imports';
import { entry, transfer } from './helpers';

const batch = { id: 'i', walletId: 'vcb', fileName: 'a.csv', importedAt: '2026-12-11T00:00:00Z', keys: ['k1', 'k2'] };

it('xoá đúng giao dịch của lần nhập, không đụng giao dịch khác', () => {
  const txs = [
    entry('expense', 1, { id: 'a', walletId: 'vcb', importKeys: ['k1'] }),
    entry('expense', 1, { id: 'b', walletId: 'vcb', importKeys: ['khác'] }),
    entry('expense', 1, { id: 'c', walletId: 'vcb' }),
  ];
  expect(undoImport(txs, batch)).toEqual({ removeIds: ['a'], restored: [] });
});

it('chuyển khoản đã ghép: chỉ mất nửa của lần nhập này, nửa kia trở lại thành thu/chi', () => {
  const sent = transfer(500, { id: 't1', fromWalletId: 'vcb', toWalletId: 'tcb', importKeys: ['k1', 'x'] });
  const received = transfer(700, { id: 't2', fromWalletId: 'cash', toWalletId: 'vcb', importKeys: ['k2'] });
  const r = undoImport([sent, received], batch);
  expect(r.removeIds).toEqual([]);
  expect(r.restored).toMatchObject([
    { id: 't1', kind: 'income', walletId: 'tcb', amount: 500, categoryId: null, importKeys: ['x'] },
    { id: 't2', kind: 'expense', walletId: 'cash', amount: 700, categoryId: null, importKeys: [] },
  ]);
});
```

`tests/db/db.test.ts`:

```ts
import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import type { AppData } from '../../src/core/backup';
import { db, importLines, replaceAll, undoImportBatch } from '../../src/db';
import { entry } from '../core/helpers';

const line = (note: string) => ({ row: 1, date: '2026-12-10', amount: -30_000, note });
const picked = [
  { line: line('A'), key: 'k1', categoryId: null },
  { line: line('B'), key: 'k2', categoryId: null },
];

beforeEach(async () => {
  await db.delete();
  await db.open();
});

it('hai lần nhập chạy song song không sinh trùng', async () => {
  const added = await Promise.all([importLines('bank', 'a.csv', picked), importLines('bank', 'a.csv', picked)]);
  expect(added.toSorted()).toEqual([0, 2]);
  expect(await db.transactions.count()).toBe(2);
  expect(await db.imports.count()).toBe(1);
});

it('xoá cả lần nhập rồi thì nhập lại được', async () => {
  await db.transactions.add(entry('expense', 5, { id: 'manual' }));
  await importLines('bank', 'a.csv', picked);
  const batch = (await db.imports.toArray())[0]!;
  await undoImportBatch(batch.id);
  expect((await db.transactions.toArray()).map((t) => t.id)).toEqual(['manual']);
  expect(await db.imports.count()).toBe(0);
  expect(await importLines('bank', 'a.csv', picked)).toBe(2);
});

it('hoàn tác hỏng giữa chừng thì lần nhập còn nguyên', async () => {
  await importLines('bank', 'a.csv', picked);
  const batch = (await db.imports.toArray())[0]!;
  const fail = () => { throw new Error('hỏng'); };
  db.imports.hook('deleting', fail);
  try {
    await expect(undoImportBatch(batch.id)).rejects.toThrow();
  } finally {
    db.imports.hook('deleting').unsubscribe(fail);
  }
  expect(await db.transactions.count()).toBe(2);
  expect(await db.imports.count()).toBe(1);
});

it('khôi phục hỏng giữa chừng thì dữ liệu cũ còn nguyên', async () => {
  await db.transactions.add(entry('expense', 5, { id: 'old' }));
  const twin = entry('expense', 1, { id: 'dup' });
  const bad: AppData = { wallets: [], categories: [], rules: [], budgets: [], imports: [], transactions: [twin, twin] };
  await expect(replaceAll(bad)).rejects.toThrow();
  expect((await db.transactions.toArray()).map((t) => t.id)).toEqual(['old']);
});
```

`tests/fixtures/sao-ke.csv`:

```csv
SAO KÊ TÀI KHOẢN (DỮ LIỆU GIẢ),,,,
Ngày giao dịch,Số tham chiếu,Nội dung,Ghi nợ,Ghi có
12/12/2026,FT003,CA PHE,"30,000",
12/12/2026,FT002,CA PHE,"30,000",
10/12/2026,FT001,LUONG THANG 11,,"15,000,000"
TỔNG CỘNG,,,"60,000","15,000,000"
```

```ts
import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/#/cai-dat');
  await page.getByLabel('Tên ví').fill('Ngân hàng');
  await page.getByLabel('Số dư đầu kỳ').fill('0');
  await page.getByRole('button', { name: 'Thêm ví' }).click();
  await expect(page.getByTestId('wallets')).toContainText('Ngân hàng');
  await page.goto('/#/nhap-sao-ke');
});

test('nhập sao kê, thấy dòng bị bỏ qua, nhập lại không thêm gì', async ({ page }) => {
  const file = page.getByLabel('File sao kê');
  await file.setInputFiles('tests/fixtures/sao-ke.csv');
  await page.getByLabel('Dòng tiêu đề').selectOption('2');
  await page.getByLabel('Cột ngày').selectOption({ label: 'Ngày giao dịch' });
  await page.getByLabel('Cột nội dung').selectOption({ label: 'Nội dung' });
  await page.getByLabel('Cột ghi nợ').selectOption({ label: 'Ghi nợ' });
  await page.getByLabel('Cột ghi có').selectOption({ label: 'Ghi có' });
  await expect(page.getByTestId('skipped')).toContainText('Dòng 6');
  await page.getByRole('button', { name: 'Nhập 3 giao dịch' }).click();
  await expect(page.getByRole('status')).toContainText('Đã thêm 3');

  await file.setInputFiles('tests/fixtures/sao-ke.csv'); // nhớ cách chọn cột của ví này
  await expect(page.getByTestId('duplicates')).toContainText('3');
  await expect(page.getByRole('button', { name: /^Nhập/ })).toBeDisabled();
  await page.goto('/#/');
  await expect(page.getByTestId('wallet-balances')).toContainText('14.940.000');

  page.on('dialog', (d) => { expect(d.message()).toContain('3 giao dịch'); return d.accept(); });
  await page.goto('/#/nhap-sao-ke');
  await page.getByRole('row', { name: /sao-ke\.csv/ }).getByRole('button', { name: 'Xoá lần nhập' }).click();
  await expect(page.getByRole('row', { name: /sao-ke\.csv/ })).toHaveCount(0);
  await page.goto('/#/giao-dich');
  await expect(page.getByRole('row', { name: /CA PHE/ })).toHaveCount(0);
});

test('file không phải UTF-8 thì hướng dẫn lưu lại', async ({ page }) => {
  await page.getByLabel('File sao kê').setInputFiles({ name: 'a.csv', mimeType: 'text/csv', buffer: Buffer.from([0x4e, 0x67, 0xe0, 0x79, 0x2c, 0x61]) });
  await expect(page.getByRole('alert')).toContainText('CSV UTF-8');
});
```

- [ ] **Step 2 👤: Code `imports.ts`.** Câu hỏi: một chuyển khoản đã ghép từ hai sao kê, hoàn tác một bên thì tiền ở ví kia có mất không? Biết `batch.walletId` thì suy ra nửa còn lại là thu hay chi thế nào?

- [ ] **Step 3: DB và giao diện**

Đọc file bằng `new TextDecoder('utf-8', { fatal: true })`. Luồng: chọn ví → chọn file → chọn cột (nhớ theo ví ở `localStorage`) → xem trước → nhập. Xem trước có ba nhóm: **mới** (tick sẵn, sửa được danh mục, điền sẵn từ `suggestCategory`), **trùng** (`duplicates`, không tick, có thể tick lại; khi đó khoá thêm hậu tố ngẫu nhiên), **bỏ qua** (`skipped`, "Dòng N: không đọc được ngày/số tiền" kèm nội dung gốc). Phía dưới là bảng các lần nhập (file, ví, ngày, số giao dịch) với nút **Xoá lần nhập**; hộp xác nhận nêu số giao dịch bị ảnh hưởng.

Ô "Dòng tiêu đề" hiện và mang giá trị **đếm từ 1** như Excel; đổi sang `Mapping.headerRow` (đếm từ 0) ở đúng một chỗ, khi tạo `Mapping`. Ô chọn cột lấy nhãn từ dòng đó, nên lệch một dòng là test e2e không tìm thấy cột.

Thêm `#/nhap-sao-ke` vào thanh điều hướng và vào danh sách màn hình của `a11y.spec.ts`.

- [ ] **Step 4: Verify, commit** `feat: import csv statements with undo`

---

### Task 9: Đối soát với ngân hàng

**Người làm:** 🤖 Step 1, 3 · 👤 Step 2, 4

**Files:** Create `src/core/reconcile.ts`; Modify `src/db.ts`, `src/screens/OverviewScreen.tsx`, `src/screens/SettingsScreen.tsx` · Test `tests/core/reconcile.test.ts`, `tests/e2e/reconcile.spec.ts`

**Interfaces:**

```ts
export function balanceAt(wallet: Wallet, txs: Transaction[], date: IsoDate): Dong; // tới hết ngày date
export type Reconciliation = { computed: Dong; difference: Dong } & ( // difference = ngân hàng − app
  | { status: 'match' | 'adjust-opening' }
  | { status: 'find-missing'; since: IsoDate | null }
);
export function reconcile(wallet: Wallet, txs: Transaction[], actual: { date: IsoDate; balance: Dong }): Reconciliation;
```

**Vì sao không cho sửa số dư đầu kỳ mọi lúc:** lần đầu lệch thì thường do số dư đầu kỳ nhập sai. Đã khớp một lần rồi mà sau đó lệch thì nguyên nhân là giao dịch thiếu, thừa hoặc bị sửa; chỉnh số dư đầu kỳ lúc đó chỉ giấu lỗi và làm sai mốc đã khớp.

- [ ] **Step 1: Test**

`tests/core/reconcile.test.ts`:

```ts
import { expect, it } from 'vitest';
import { balanceAt, reconcile } from '../../src/core/reconcile';
import type { Wallet } from '../../src/core/types';
import { entry, transfer } from './helpers';

const wallet = (over: Partial<Wallet> = {}): Wallet => ({ id: 'bank', name: 'VCB', openingBalance: 1_000, reconciled: null, ...over });
const txs = [
  entry('expense', 100, { date: '2026-12-01' }),
  transfer(200, { date: '2026-12-05' }),
  entry('income', 50, { date: '2026-12-09' }),
  entry('income', 999, { date: '2026-12-01', walletId: 'cash' }),
];

it('balanceAt tính tới hết ngày đó, chỉ với ví này', () => {
  expect(balanceAt(wallet(), txs, '2026-11-30')).toBe(1_000);
  expect(balanceAt(wallet(), txs, '2026-12-05')).toBe(700);
});

it('khớp', () => {
  expect(reconcile(wallet(), txs, { date: '2026-12-09', balance: 750 })).toEqual({ status: 'match', computed: 750, difference: 0 });
});

it('lần đầu mà lệch: có thể chỉ là số dư đầu kỳ sai', () => {
  expect(reconcile(wallet(), txs, { date: '2026-12-09', balance: 800 })).toEqual({ status: 'adjust-opening', computed: 750, difference: 50 });
});

it('đã từng khớp mà nay lệch: tìm giao dịch thiếu sau mốc khớp, không sửa số dư đầu kỳ', () => {
  const w = wallet({ reconciled: { date: '2026-12-05', balance: 700 } });
  expect(reconcile(w, txs, { date: '2026-12-09', balance: 700 })).toEqual({
    status: 'find-missing', computed: 750, difference: -50, since: '2026-12-05',
  });
});

it('mốc khớp cũ cũng không còn đúng: giao dịch trước mốc đã bị sửa, since = null', () => {
  const w = wallet({ reconciled: { date: '2026-12-05', balance: 701 } });
  expect(reconcile(w, txs, { date: '2026-12-09', balance: 700 })).toMatchObject({ status: 'find-missing', since: null });
});
```

`tests/e2e/reconcile.spec.ts`:

```ts
import { expect, test } from '@playwright/test';

test('lệch lần đầu thì sửa số dư đầu kỳ, lệch lần sau thì không', async ({ page }) => {
  page.on('dialog', (d) => d.accept());
  await page.goto('/#/cai-dat');
  await page.getByLabel('Tên ví').fill('Ngân hàng');
  await page.getByLabel('Số dư đầu kỳ').fill('1.000.000');
  await page.getByRole('button', { name: 'Thêm ví' }).click();

  const check = async (balance: string) => {
    await page.getByRole('button', { name: 'Đối soát Ngân hàng' }).click();
    await page.getByLabel('Số dư ngân hàng báo').fill(balance);
    await page.getByRole('button', { name: 'So sánh' }).click();
  };
  const fix = page.getByRole('button', { name: 'Sửa số dư đầu kỳ' });

  await check('1.200.000');
  await expect(page.getByTestId('difference')).toContainText('200.000');
  await fix.click();
  await expect(page.getByTestId('wallets')).toContainText('1.200.000');

  await check('1.150.000');
  await expect(page.getByTestId('difference')).toContainText('50.000');
  await expect(fix).toHaveCount(0);
});
```

- [ ] **Step 2 👤: Code `reconcile.ts`.** Câu hỏi: vì sao phải tính số dư **tới một ngày** chứ không phải số dư hiện tại? Mốc khớp cũ không còn đúng nói lên điều gì về các giao dịch trước nó?

- [ ] **Step 3: Giao diện** (ở Cài đặt, mỗi ví một nút "Đối soát <tên ví>")

Nhập ngày (mặc định hôm nay, không sớm hơn mốc khớp gần nhất) và số dư ngân hàng báo.
- `match`: lưu `wallet.reconciled`.
- `adjust-opening`: hiện chênh lệch, nút **Sửa số dư đầu kỳ** (có xác nhận) cộng `difference` vào `openingBalance` rồi lưu mốc khớp, trong một transaction.
- `find-missing`: hiện chênh lệch và danh sách giao dịch của ví sau ngày `since`; `since = null` thì báo "có giao dịch trước mốc khớp đã bị sửa hoặc xoá".

Tổng quan ghi cạnh mỗi ví "Khớp ngày …" hoặc "Chưa đối soát".

- [ ] **Step 4 👤: Thử bằng sao kê thật.** Nhập một tháng, đối soát phải ra khớp. File nào đọc sai thì tạo bản **bịa** có cùng cấu trúc, thêm vào test, rồi sửa. Không commit file thật.

- [ ] **Step 5: Verify, commit** `feat: reconcile wallets with bank balance`. Merge, tag `v0.2.0`. **Từ đây dùng thật; nhớ sao lưu.**

---

### Task 10: Ghép chuyển khoản

**Người làm:** 🤖 Step 1, 3 · 👤 Step 2

Nhập sao kê hai ngân hàng thì một lần chuyển khoản hiện thành một khoản chi và một khoản thu. Không ghép lại thì "đã chi" bị thổi phồng.

**Files:** Create `src/core/transfers.ts`; Modify `src/db.ts`, `src/screens/TransactionsScreen.tsx` · Test `tests/core/transfers.test.ts`

**Interfaces:**
- `findTransferPairs(txs: Transaction[], maxDays?: number): { expenseId: Id; incomeId: Id }[]` (mặc định 2)
- `mergeTransfer(expense: Entry, income: Entry, id: Id): Transfer`

- [ ] **Step 1: Test**

```ts
import { expect, it } from 'vitest';
import { findTransferPairs, mergeTransfer } from '../../src/core/transfers';
import { entry } from './helpers';

const out = (id: string, date: string, over = {}) => entry('expense', 2_000_000, { id, date, walletId: 'vcb', ...over });
const into = (id: string, date: string, over = {}) => entry('income', 2_000_000, { id, date, walletId: 'tcb', ...over });

it('ghép chi ở ví này với thu cùng số tiền ở ví khác, lệch tối đa 2 ngày', () => {
  expect(findTransferPairs([out('a', '2026-11-30'), into('b', '2026-12-01')])).toEqual([{ expenseId: 'a', incomeId: 'b' }]);
  expect(findTransferPairs([out('a', '2026-11-28'), into('b', '2026-12-01')])).toEqual([]);
});

it('không ghép cùng ví hoặc khác số tiền', () => {
  expect(findTransferPairs([out('a', '2026-12-01'), into('b', '2026-12-01', { walletId: 'vcb' })])).toEqual([]);
  expect(findTransferPairs([out('a', '2026-12-01'), into('b', '2026-12-01', { amount: 1 })])).toEqual([]);
});

it('mỗi giao dịch chỉ ghép một lần, ưu tiên cặp gần ngày nhất', () => {
  const txs = [out('a', '2026-12-01'), into('far', '2026-12-03'), into('near', '2026-12-01')];
  expect(findTransferPairs(txs)).toEqual([{ expenseId: 'a', incomeId: 'near' }]);
});

it('gộp giữ đủ importKeys để nhập lại sao kê không sinh trùng', () => {
  const merged = mergeTransfer(out('a', '2026-11-30', { importKeys: ['k1'] }), into('b', '2026-12-01', { importKeys: ['k2'] }), 'new');
  expect(merged).toMatchObject({
    id: 'new', kind: 'transfer', amount: 2_000_000, date: '2026-11-30', fromWalletId: 'vcb', toWalletId: 'tcb', importKeys: ['k1', 'k2'],
  });
});
```

- [ ] **Step 2 👤: Code `transfers.ts`.** Câu hỏi: làm sao để cặp gần ngày nhất được chọn trước, và một giao dịch không bị ghép hai lần? Mất `importKeys` khi gộp thì lần nhập sau xảy ra gì?

- [ ] **Step 3: Giao diện.** Màn hình Giao dịch hiện "Có N cặp giống chuyển khoản", mỗi cặp có nút **Ghép** và **Không phải**. Không bao giờ tự ghép. Ghép = xoá hai, thêm một, trong một transaction. "Không phải" nhớ ở `localStorage`. Thêm vào `import.spec.ts` một test: nhập tay chi 2.000.000 ở ví A và thu 2.000.000 ở ví B cùng ngày, bấm Ghép, tổng quan phải báo đã chi 0.

- [ ] **Step 4: Verify, commit** `feat: match transfers between wallets`

---

### Task 11: README và v1.0

**Người làm:** 👤 Step 1 · 🤖 Step 2

**Files:** Modify `README.md`

- [ ] **Step 1 👤: README** gồm: app giải quyết việc gì, link demo, ảnh chụp với dữ liệu mẫu, ba quyết định khó nhất và lý do (gợi ý: chống trùng, đối soát, không có server), những gì chưa làm được.

- [ ] **Step 2: Verify** `npm run check && npm run build && npm run test:e2e`, merge, tag `v1.0.0`.

---

## Sau v1.0, chỉ làm khi thật sự cần

Đọc thẳng `.xlsx` · hạn mức theo danh mục · biểu đồ nhiều tháng · cài như app và chạy offline · backend để đồng bộ nhiều máy (cách B trong spec).
