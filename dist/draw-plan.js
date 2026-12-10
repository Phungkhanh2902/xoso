(function (root) {
  "use strict";
  const KEY = "lucky-draw-plan-v1";
  const codeKey = value => String(value).trim().toLocaleUpperCase("vi");
  function load(storage = root.localStorage) {
    const raw = storage.getItem(KEY);
    if (!raw) return { enabled: false, assignments: [] };
    const plan = JSON.parse(raw);
    if (typeof plan.enabled !== "boolean" || !Array.isArray(plan.assignments)) throw Error("invalidPlan");
    return plan;
  }
  function validate(state, plan) {
    const issues = [];
    const seen = new Set();
    const pending = new Map();
    for (const assignment of plan.assignments) {
      if (!assignment || typeof assignment.code !== "string" || typeof assignment.prizeId !== "string") {
        issues.push({ type: "invalidPlan", value: "" }); continue;
      }
      const key = codeKey(assignment.code);
      if (seen.has(key)) issues.push({ type: "duplicate", value: assignment.code });
      seen.add(key);
      const person = state.employees.find(item => codeKey(item.code) === key);
      const prize = state.prizes.find(item => item.id === assignment.prizeId);
      if (!person) issues.push({ type: "missingEmployee", value: assignment.code });
      if (!prize) issues.push({ type: "missingPrize", value: assignment.code });
      const winner = state.winners.find(item => codeKey(item.code) === key);
      if (winner && winner.prizeId !== assignment.prizeId) issues.push({ type: "alreadyWon", value: assignment.code });
      if (!winner) pending.set(assignment.prizeId, (pending.get(assignment.prizeId) || 0) + 1);
    }
    for (const prize of state.prizes) {
      const used = state.winners.filter(item => item.prizeId === prize.id).length;
      if ((pending.get(prize.id) || 0) > Number(prize.quantity) - used) issues.push({ type: "overCapacity", value: prize.name });
    }
    return issues;
  }
  function select(state, plan, prize, count, randomIndex) {
    if (plan.enabled && validate(state, plan).length) throw Error("invalidPlan");
    const won = new Set(state.winners.map(item => codeKey(item.code)));
    const remaining = state.employees.filter(item => !won.has(codeKey(item.code)));
    const assignments = plan.enabled ? plan.assignments : [];
    const assignedHere = assignments.filter(item => item.prizeId === prize.id && !won.has(codeKey(item.code)));
    const winners = assignedHere.slice(0, count).map(item => remaining.find(person => codeKey(person.code) === codeKey(item.code)));
    const reserved = new Set(assignments.map(item => codeKey(item.code)));
    const pool = remaining.filter(item => !reserved.has(codeKey(item.code)));
    while (winners.length < count && pool.length) winners.push(pool.splice(randomIndex(pool.length), 1)[0]);
    const assignedCodes = new Set(assignedHere.map(item => codeKey(item.code)));
    const results = winners.map(person => ({ ...person, selectionMethod: assignedCodes.has(codeKey(person.code)) ? "assigned" : "random" }));
    for (let index = results.length - 1; index > 0; index -= 1) {
      const swapIndex = randomIndex(index + 1);
      [results[index], results[swapIndex]] = [results[swapIndex], results[index]];
    }
    return results;
  }
  const api = { KEY, codeKey, load, validate, select };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DrawPlan = api;
})(globalThis);
