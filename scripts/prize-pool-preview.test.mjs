import assert from 'node:assert/strict';
import test from 'node:test';
import { initialPreview, previewStandings, updatePreview } from '../src/Components/Fights/prizePoolPreview.mjs';

const freeEntry = updatePreview(initialPreview, { type: 'save-pick', pick: 'Red Corner' });
const offerOpen = updatePreview(freeEntry, { type: 'open-prize-pool' });
const checkout = updatePreview(offerOpen, { type: 'start-checkout' });

test('free play records a pick while the prize pool is closed', () => {
  assert.equal(previewStandings(freeEntry).free[0].pick, 'Red Corner');
  assert.deepEqual(previewStandings(freeEntry).paid, []);
  assert.equal(updatePreview(freeEntry, { type: 'start-checkout' }), freeEntry);
});

test('opening the pool and staying free preserve the original pick', () => {
  const stayedFree = updatePreview(offerOpen, { type: 'stay-free' });
  assert.equal(stayedFree.pick, freeEntry.pick);
  assert.equal(stayedFree.choice, 'free');
  assert.deepEqual(previewStandings(stayedFree).paid, []);
  assert.equal(updatePreview(stayedFree, { type: 'start-checkout' }).checkout, 'pending');
});

test('only an approved checkout adds the same pick to the paid standings once', () => {
  assert.equal(updatePreview(offerOpen, { type: 'approve-payment' }), offerOpen);
  assert.deepEqual(previewStandings(checkout).paid, []);
  const approved = updatePreview(checkout, { type: 'approve-payment' });
  const repeated = updatePreview(approved, { type: 'approve-payment' });
  assert.equal(repeated, approved);
  assert.equal(previewStandings(repeated).paid.length, 1);
  assert.deepEqual(previewStandings(repeated).paid, previewStandings(freeEntry).free);
});

test('cancelled and declined payments preserve free play and allow retry', () => {
  for (const type of ['cancel-checkout', 'decline-payment']) {
    const interrupted = updatePreview(checkout, { type });
    assert.equal(interrupted.pick, freeEntry.pick);
    assert.deepEqual(previewStandings(interrupted).paid, []);
    assert.equal(updatePreview(interrupted, { type: 'start-checkout' }).checkout, 'pending');
  }
});
