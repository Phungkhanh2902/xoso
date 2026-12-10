const assert = require('node:assert/strict');
const { validate, select, load } = require('../dist/draw-plan.js');
const state = {
  employees: Array.from({ length: 8 }, (_, i) => ({ code: `NV00${i + 1}`, name: `Person ${i + 1}` })),
  prizes: [{ id: 'a', name: 'A', quantity: 3 }, { id: 'b', name: 'B', quantity: 2 }], winners: []
};
const plan = { enabled: true, assignments: [{ prizeId: 'a', code: 'nv003' }, { prizeId: 'a', code: 'NV001' }, { prizeId: 'b', code: 'NV002' }] };
assert.deepEqual(validate(state, plan), []);
const first = select(state, plan, state.prizes[0], 1, () => 0);
assert.equal(first[0].code, 'NV003');
assert.equal(first[0].selectionMethod, 'assigned');
state.winners.push({ ...first[0], prizeId: 'a' });
const second = select(state, plan, state.prizes[0], 2, () => 0);
assert.deepEqual(second.map(p => p.code), ['NV001', 'NV004']);
assert.deepEqual(second.map(p => p.selectionMethod), ['assigned', 'random']);
assert.equal(select(state, plan, state.prizes[1], 1, () => 0)[0].code, 'NV002');
state.winners = [];
assert.equal(select(state, plan, state.prizes[0], 1, () => 0)[0].code, 'NV003', 'Undo makes assigned employee eligible again');
const disabled = select(state, { ...plan, enabled: false }, state.prizes[0], 3, () => 0);
assert.deepEqual(disabled.map(p => p.code), ['NV001', 'NV002', 'NV003']);
assert(disabled.every(p => p.selectionMethod === 'random'));
assert(validate(state, { ...plan, assignments: [...plan.assignments, { prizeId: 'b', code: 'NV003' }] }).some(i => i.type === 'duplicate'));
assert(validate(state, { ...plan, assignments: [{ prizeId: 'a', code: 'MISSING' }] }).some(i => i.type === 'missingEmployee'));
assert.throws(() => select(state, { ...plan, assignments: [{ prizeId: 'deleted', code: 'NV001' }] }, state.prizes[0], 1, () => 0));
const full = structuredClone(state); full.prizes[0].quantity = 1;
assert(validate(full, plan).some(i => i.type === 'overCapacity'));
full.winners.push({ code: 'NV002', prizeId: 'a' });
assert(validate(full, plan).some(i => i.type === 'alreadyWon'));
const reserved = { ...state, employees: state.employees.slice(0, 3) };
assert.equal(select(reserved, plan, state.prizes[0], 3, () => 0).length, 2, 'Do not consume employees reserved for another prize');
assert.throws(() => load({ getItem: () => '{invalid json' }));
console.log('PASS: assignment order, reservation, random fill, uniqueness, undo, disabled mode, capacity and stale/invalid plans.');
