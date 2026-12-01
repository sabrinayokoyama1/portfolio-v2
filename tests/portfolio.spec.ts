import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const routes = [
  '/',
  '/experience',
  '/education',
  '/projects',
  '/experience/cases/historico-de-contas',
  '/experience/cases/governanca-de-seguros',
  '/experience/cases/saldo-devedor',
];

test('every route opens directly in Portuguese and English', async ({ page }) => {
  for (const route of routes) {
    for (const prefix of ['', '/en']) {
      const response = await page.goto(`${prefix}${route === '/' ? '' : route}` || '/');
      expect(response?.status()).toBe(200);
      await expect(page.locator('main h1')).toBeVisible();
      await expect(page.locator('main h1')).not.toBeEmpty();
    }
  }
});

test('social preview uses the current homepage image', async ({ page }) => {
  await page.goto('/');
  const previewImage = 'https://sabrina-yokoyama.vercel.app/og-home.png';
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', previewImage);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', previewImage);
});

test('language and theme switches persist after refresh and navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Switch to English/ }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('main h1')).toHaveText('Sabrina Yokoyama');
  await page.reload();
  await expect(page.locator('main h1')).toHaveText('Sabrina Yokoyama');
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Experience', exact: true }).first().click();
  await expect(page).toHaveURL(/\/en\/experience$/);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('event cards show descriptions and case studies have contextualized metrics', async ({
  page,
}) => {
  await page.goto('/experience');
  const moment = page.locator('.polaroid').nth(1);
  await expect(moment).toContainText('Palestrante convidada');
  await expect(page.locator('.polaroid')).toHaveCount(4);
  await expect(page.getByText('Ver descrição')).toHaveCount(0);
  await page.getByRole('link', { name: 'Explorar case' }).first().click();
  await expect(page).toHaveURL(/historico-de-contas$/);
  await expect(page.getByText('75%', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Estimado').first()).toBeVisible();
  await expect(page.getByText(/Nenhum dado de cliente/)).toBeVisible();
});

test('external project and certificate links point to verified destinations', async ({ page }) => {
  await page.goto('/projects');
  await page.context().route('https://*.streamlit.app/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Application</title>' }),
  );
  for (const [index, title, url] of [
    [0, 'Cognitive AI', 'https://the-cognitive-ai.streamlit.app/'],
    [1, 'Indicadores Financeiros', 'https://indicadores-financeiros-sy.streamlit.app/'],
  ] as const) {
    const card = page.locator('.project-card').nth(index);
    await expect(card.getByRole('heading', { name: title })).toBeVisible();
    const cardLink = card.locator('.project-app-link');
    const projectButton = card.getByRole('link', { name: 'Acessar projeto' });
    await expect(cardLink).toHaveAttribute('href', url);
    await expect(projectButton).toHaveAttribute('href', url);
    const [cardPage] = await Promise.all([
      page.waitForEvent('popup'),
      cardLink.click({ position: { x: 30, y: 130 } }),
    ]);
    await expect(cardPage).toHaveURL(url);
    await cardPage.close();
    const [projectPage] = await Promise.all([page.waitForEvent('popup'), projectButton.click()]);
    await expect(projectPage).toHaveURL(url);
    await projectPage.close();
  }
  await page.context().route('https://github.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<title>Repository</title>' }),
  );
  const [repoPage] = await Promise.all([
    page.waitForEvent('popup'),
    page.locator('.project-card').first().getByRole('link', { name: /Acessar repositório/ }).click(),
  ]);
  await expect(repoPage).toHaveURL('https://github.com/sabrinayokoyama1/cognitive-ai-v2');
  await repoPage.close();
  await expect(page.getByRole('link', { name: /Acessar repositório/ }).first()).toHaveAttribute(
    'href',
    'https://github.com/sabrinayokoyama1/cognitive-ai-v2',
  );
  await expect(page.getByRole('link', { name: /Acessar repositório/ }).nth(1)).toHaveAttribute(
    'href',
    'https://github.com/sabrinayokoyama1/project_advanced_sql',
  );
  await page.goto('/education');
  await expect(page.locator('.course-card')).toHaveCount(10);
  for (const card of await page.locator('.course-card').all())
    await expect(card).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/sabrina-yokoyama/details/certifications/',
    );
});

test('profile and event photos load from the supplied files', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.portrait-frame img')).toBeVisible();
  expect(
    await page.locator('.portrait-frame img').evaluate((img: HTMLImageElement) => img.naturalWidth),
  ).toBeGreaterThan(0);
  await page.goto('/experience');
  await expect(page.locator('.polaroid-image img')).toHaveCount(4);
  for (const img of await page.locator('.polaroid-image img').all()) {
    expect(await img.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(
      0,
    );
  }
});

test('mobile menu is operable by touch and closes after navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir menu' }).click();
  await expect(page.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await page
    .getByRole('navigation', { name: 'Navegação móvel' })
    .getByRole('link', { name: /Formação/ })
    .click();
  await expect(page).toHaveURL(/\/education$/);
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('header contact shortcut opens the homepage contact section', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [route, label] of [
    ['/experience', 'Contato'],
    ['/en/experience', 'Contact'],
  ]) {
    await page.goto(route);
    await page.locator('.header-actions').getByRole('link', { name: label }).click();
    await expect(page).toHaveURL(/#contact$/);
    await expect(page.locator('#contact')).toBeInViewport();
    await expect(page.locator('.hero-contact-icons a')).toHaveCount(4);
    await expect(page.locator('#contact .button')).toHaveCount(4);
    await expect(page.locator('.site-header a[href^="https"]')).toHaveCount(0);
  }
});

test('next-page links and floating back-to-top control work', async ({ page }) => {
  for (const [route, target, label] of [
    ['/', '/experience', 'Ir para Experiências'],
    ['/experience', '/education', 'Ir para Formação'],
    ['/education', '/projects', 'Ir para Projetos'],
    ['/projects', '/', 'Ir para Início'],
    ['/en', '/en/experience', 'Go to Experience'],
  ]) {
    await page.goto(route);
    const next = page.getByRole('navigation', {
      name: route.startsWith('/en') ? 'Next page' : 'Próxima página',
    });
    await expect(next.getByRole('link', { name: label })).toHaveAttribute('href', target);
  }

  await page.goto('/en');
  const backTop = page.getByRole('link', { name: 'Back to top' });
  await expect(backTop).toBeHidden();
  await page.locator('.next-page').scrollIntoViewIfNeeded();
  await expect(backTop).toBeVisible();
  await backTop.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(20);
});

test('visual QA captures each main page in both themes and viewport sizes', async ({ page }) => {
  mkdirSync('test-results/visual', { recursive: true });
  const routes = ['/', '/experience', '/education', '/projects'];
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['dark', 'light']) {
      for (const route of routes) {
        await page.goto(route);
        await page.evaluate((selected) => {
          localStorage.setItem('sy-theme', selected);
          window.dispatchEvent(new Event('sy-theme-change'));
        }, theme);
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await page.waitForTimeout(450);
        await page.screenshot({
          path: `test-results/visual/${route === '/' ? 'home' : route.slice(1)}-${width}-${theme}.png`,
          fullPage: true,
        });
      }
    }
  }
});

for (const width of [360, 390, 768, 1024, 1440, 1920]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/experience', '/education', '/projects']) {
      await page.goto(route);
      await expect(page.locator('main h1')).toBeVisible();
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth, `${route} at ${width}px`).toBeLessThanOrEqual(width + 1);
    }
  });
}
