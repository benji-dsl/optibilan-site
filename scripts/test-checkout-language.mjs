import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost } from '../functions/api/checkout.ts';

const base = { plan: 'solo', billing: 'monthly', email: 'audit@example.invalid', firstName: 'Test', lastName: 'Test', country: 'US', locale: 'en' };
const request = async (overrides = {}) => {
  const response = await onRequestPost({ request: new Request('https://optibilan.com/api/checkout', { method: 'POST', body: JSON.stringify({ ...base, ...overrides }) }), env: { STRIPE_SECRET_KEY: '' } });
  return { status: response.status, body: await response.json() };
};
test('US passe la validation pays et atteint la validation carte, sans appel Stripe', async () => {
  assert.deepEqual(await request(), { status: 400, body: { error: 'Invalid payment card.' } });
});
test('pays inconnu refusé en anglais', async () => {
  assert.deepEqual(await request({ country: 'ZZ' }), { status: 400, body: { error: 'Invalid billing country.' } });
});
test('FR conserve les erreurs françaises', async () => {
  assert.deepEqual(await request({ locale: 'fr', country: 'FR' }), { status: 400, body: { error: 'Carte bancaire invalide' } });
});
test('une bêta annuelle reste refusée avant Stripe, en anglais', async () => {
  assert.deepEqual(await request({ paymentMethodId: 'pm_test', promoCode: 'BETA3MOIS', billing: 'yearly' }), { status: 400, body: { error: 'BETA3MOIS is only available on monthly subscriptions.' } });
});
test('un code inconnu reste refusé avant Stripe, en anglais', async () => {
  assert.deepEqual(await request({ paymentMethodId: 'pm_test', promoCode: 'OTHER' }), { status: 400, body: { error: 'Unknown promotion code.' } });
});
