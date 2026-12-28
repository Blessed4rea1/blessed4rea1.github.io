import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend, toText, RULES } from './logic.js';

const base = {
  request: 'Sales dashboard', decision: 'Which leads to call first', owner: 'Sam',
  wouldAct: 'yes', trigger: '', frequency: 'weekly', data: 'yes',
};
const pick = (change) => recommend({ ...base, ...change }).id;

test('a real, frequent, owned decision gets a dashboard', () => assert.equal(pick({}), 'dashboard'));
test('no decision means no build', () => assert.equal(pick({ decision: '   ' }), 'talk'));
test('a number nobody would act on is not worth having', () => assert.equal(pick({ wouldAct: 'no' }), 'no-action'));
test('a decision needs an owner', () => assert.equal(pick({ owner: '' }), 'no-owner'));
test('missing data is collected by hand first', () => assert.equal(pick({ data: 'no' }), 'collect'));
test('a one-time decision gets an analysis', () => assert.equal(pick({ frequency: 'once' }), 'analysis'));
test('a known trigger gets an alert', () => assert.equal(pick({ trigger: 'stock under 10' }), 'alert'));
test('a quarterly decision gets a report', () => assert.equal(pick({ frequency: 'quarterly' }), 'report'));

test('a missing decision outranks every other answer', () =>
  assert.equal(pick({ decision: '', wouldAct: 'no', owner: '', data: 'no', frequency: 'once' }), 'talk'));
test('you cannot alert on data you do not have', () =>
  assert.equal(pick({ data: 'no', trigger: 'stock under 10' }), 'collect'));
test('partial data adds a caution without changing the answer', () => {
  const r = recommend({ ...base, data: 'partly' });
  assert.equal(r.id, 'dashboard');
  assert.match(r.caution, /missing/);
});
test('empty input is handled', () => assert.equal(recommend({}).id, 'talk'));

test('every combination of answers gives a complete recommendation', () => {
  const seen = new Set();
  for (const decision of ['', 'x']) for (const owner of ['', 'Sam']) for (const trigger of ['', 'y'])
    for (const wouldAct of ['yes', 'no']) for (const frequency of ['once', 'quarterly', 'weekly', 'daily'])
      for (const data of ['yes', 'partly', 'no']) {
        const a = { decision, owner, trigger, wouldAct, frequency, data };
        const r = recommend(a);
        seen.add(r.id);
        assert.ok(r.title && r.why && r.next);
        assert.doesNotMatch(toText(a), /undefined|null/);
      }
  assert.equal(seen.size, RULES.length, 'every rule should be reachable');
});
