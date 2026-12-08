import { expect, test } from '@playwright/test';

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');
const token = `${b64({ alg: 'none' })}.${b64({
  sub: 1,
  nombre: 'Ana López',
  correo: 'ana@nova.gt',
  rol: 'SUPER_ADMIN',
  activo: true,
  empresaId: 1,
})}.x`;

test.beforeEach(async ({ page }) => {
  const session = { accessToken: token, refreshToken: 'e2e', expiresAt: Date.now() + 3_600_000 };
  await page.addInitScript((value) => localStorage.setItem('nova:sesion', value), JSON.stringify(session));
  await page.goto('/_design?tab=overlays');
});

test('cerrar un formulario con cambios pregunta y no pierde lo escrito', async ({ page }) => {
  await page.getByRole('button', { name: 'Nuevo registro rápido' }).click();
  const title = page.getByLabel('Título');
  await title.fill('Cambio de router');

  await page.keyboard.press('Escape');
  await expect(page.getByRole('alertdialog')).toBeVisible();
  await page.getByRole('button', { name: 'Seguir editando' }).click();
  await expect(page.getByRole('alertdialog')).toBeHidden();
  await expect(title).toHaveValue('Cambio de router');

  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Salir sin guardar' }).click();
  await expect(title).toBeHidden();
});

test('el motivo se valida antes de aceptar', async ({ page }) => {
  await page.getByRole('button', { name: 'Cancelar ticket' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Motivo').fill('no');
  await dialog.getByRole('button', { name: 'Cancelar ticket' }).click();
  await expect(dialog.getByText('Escribe al menos 5 caracteres')).toBeVisible();

  await dialog.getByLabel('Motivo').fill('Cliente ya no lo necesita');
  await dialog.getByRole('button', { name: 'Cancelar ticket' }).click();
  await expect(page.getByText('Motivo recibido')).toBeVisible();
});

test('la pestaña queda en la URL y sobrevive a recargar', async ({ page }) => {
  await page.getByRole('tab', { name: 'Tabla' }).click();
  await expect(page).toHaveURL(/\?tab=tabla/);
  await page.reload();
  await expect(page.getByRole('tab', { name: 'Tabla' })).toHaveAttribute('aria-selected', 'true');
});

test('el menú ilumina solo la sección actual y el título no ocupa la página', async ({ page, isMobile }) => {
  await page.goto('/clientes/nuevo');
  await expect(page).toHaveTitle(/NOVA CRM/);
  if (isMobile) {
    await expect(page.locator('nv-shell-layout > div header').getByText('Nuevo cliente').first()).toBeVisible();
    return;
  }
  const actual = page.locator('aside [aria-current="page"]');
  await expect(actual).toHaveCount(1);
  await expect(actual).toHaveText('Nuevo cliente');
  // El título solo lo leen los lectores de pantalla; las secciones del formulario sí llevan su encabezado.
  await expect(page.locator('app-page h1[data-app-page-title]')).toHaveClass(/sr-only/);
  await expect(page.getByRole('button', { name: 'Cerrar sesión' })).toHaveCSS('cursor', 'pointer');
});
