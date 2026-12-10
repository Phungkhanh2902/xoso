(function (root) {
  "use strict";
  const ADMIN_EMAIL = "admin@gmail.com";
  const ADMIN_UID = "Asp2UqTBXkeH9ASWP9M5QY3aUZ43";
  const app = firebase.initializeApp({
    apiKey: "AIzaSyAgU7Nl4H0myT-TCAQILO0fYHO5sbqksLY",
    authDomain: "xoso-51369.firebaseapp.com",
    databaseURL: "https://xoso-51369-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "xoso-51369",
    appId: "1:1096498505883:web:33e4ae793830cd857c7e3e"
  });
  const auth = firebase.auth(app);
  const db = firebase.database(app);
  const rootRef = db.ref();
  const programRef = db.ref("program");
  const planRef = db.ref("plan");
  let user = null;
  let authReady = false;
  const authListeners = new Set();
  const eventListeners = new Set();
  const programListeners = new Set();
  const errorListeners = new Set();
  let eventReady = false;
  let latestEvent = null;
  let publicPlan = null;
  let activeRef = null;
  let activeCallback = null;

  const asArray = value => Array.isArray(value) ? value : Object.values(value || {});
  const normalizeProgram = value => value && ({
    ...value,
    employees: asArray(value.employees),
    prizes: asArray(value.prizes),
    winners: asArray(value.winners).sort((a, b) => String(a.wonAt || "").localeCompare(String(b.wonAt || "")) || (a.batchSlot || 0) - (b.batchSlot || 0))
  });
  const normalizePlan = value => ({
    enabled: !!value?.enabled,
    assignments: asArray(value?.assignments)
  });
  const normalizeEvent = value => value && ({
    ...value,
    program: normalizeProgram(value.program),
    plan: normalizePlan(value.plan),
    revision: Number(value.revision || 0)
  });
  programRef.on("value", snapshot => {
    const program = normalizeProgram(snapshot.val());
    programListeners.forEach(callback => callback(program));
  }, error => errorListeners.forEach(callback => callback(error)));
  planRef.on("value", snapshot => {
    publicPlan = normalizePlan(snapshot.val());
    if (!isOperator() && latestEvent) {
      latestEvent = { ...latestEvent, plan: publicPlan };
      eventListeners.forEach(callback => callback(latestEvent));
    }
  }, error => errorListeners.forEach(callback => callback(error)));

  const isOperator = () => !!user && user.uid === ADMIN_UID && user.email?.toLowerCase() === ADMIN_EMAIL;
  function listen() {
    if (activeRef) activeRef.off("value", activeCallback);
    eventReady = false;
    latestEvent = null;
    activeRef = isOperator() ? rootRef : programRef;
    activeCallback = snapshot => {
      const value = snapshot.val();
      const event = isOperator() ? normalizeEvent(value) : { program: normalizeProgram(value), plan: publicPlan, revision: -1 };
      latestEvent = event;
      eventReady = true;
      eventListeners.forEach(callback => callback(event));
    };
    activeRef.on("value", activeCallback, error => errorListeners.forEach(callback => callback(error)));
  }
  auth.onAuthStateChanged(nextUser => {
    user = nextUser;
    authReady = true;
    authListeners.forEach(callback => callback(user, isOperator()));
    listen();
  });

  async function mutate(transform, expectedRevision = null) {
    if (!isOperator()) throw Error("Quyền quản trị bị từ chối");
    let reason = null;
    const result = await rootRef.transaction(current => {
      if (!current) { reason = "Dữ liệu chung chưa được khởi tạo"; return; }
      const normalized = normalizeEvent(current);
      if (expectedRevision !== null && normalized.revision !== expectedRevision) {
        reason = "Dữ liệu đã thay đổi trên thiết bị khác. Vui lòng tải lại.";
        return;
      }
      try {
        const next = transform(normalized);
        if (!next) return;
        return { ...next, revision: (current.revision || 0) + 1 };
      } catch (error) { reason = error.message; return; }
    }, undefined, false);
    if (!result.committed) throw Error(reason || "Không thể lưu thay đổi");
    return normalizeEvent(result.snapshot.val());
  }
  async function ensureInitialized(program, plan) {
    if (!isOperator()) throw Error("Quyền quản trị bị từ chối");
    const result = await rootRef.transaction(current => current || {
      program: normalizeProgram(program),
      plan: normalizePlan(plan),
      revision: 0
    }, undefined, false);
    return normalizeEvent(result.snapshot.val());
  }
  async function ensureDrawIdentity() {
    if (auth.currentUser) return auth.currentUser;
    return (await auth.signInAnonymously()).user;
  }
  async function mutateProgram(transform) {
    await ensureDrawIdentity();
    let reason = null;
    const result = await programRef.transaction(current => {
      const program = normalizeProgram(current);
      if (!program) { reason = "Chưa có dữ liệu chương trình"; return; }
      try { return transform(structuredClone(program)); }
      catch (error) { reason = error.message; return; }
    }, undefined, false);
    if (!result.committed) throw Error(reason || "Không thể lưu thay đổi");
    return { program: normalizeProgram(result.snapshot.val()), plan: publicPlan || normalizePlan(null), revision: -1 };
  }
  async function draw(prizeId, batchId, wonAt, randomIndex) {
    await ensureDrawIdentity();
    const [programSnapshot, planSnapshot] = await Promise.all([programRef.once("value"), planRef.once("value")]);
    const program = normalizeProgram(programSnapshot.val());
    const plan = normalizePlan(planSnapshot.val());
    if (!program) throw Error("Chưa có danh sách nhân viên");
    const prize = program.prizes.find(item => item.id === prizeId);
    if (!prize) throw Error("Giải thưởng đã thay đổi. Vui lòng thử lại.");
    const drawn = program.winners.filter(item => item.prizeId === prizeId).length;
    const count = Math.min(Number(prize.drawQuantity) || 1, prize.quantity - drawn, program.employees.length - program.winners.length);
    if (count < 1) throw Error("Giải thưởng đã hết suất");
    const chosen = root.DrawPlan.select(program, plan, prize, count, randomIndex);
    if (!chosen.length) throw Error("Nhân viên còn lại đã dành cho giải khác");
    const updates = {};
    chosen.forEach((person, index) => {
      const key = encodeURIComponent(root.DrawPlan.codeKey(person.code)).replaceAll(".", "%2E");
      updates[key] = { ...person, prizeId, prizeName: prize.name, wonAt, batchId, batchSlot: index };
    });
    await programRef.child("winners").update(updates);
    const updated = normalizeProgram((await programRef.once("value")).val());
    return { program: updated, plan, revision: -1 };
  }
  root.CloudStore = {
    ADMIN_EMAIL, isOperator,
    onAuth(callback) { authListeners.add(callback); if (authReady) callback(user, isOperator()); return () => authListeners.delete(callback); },
    onEvent(callback) { eventListeners.add(callback); if (eventReady) callback(latestEvent); return () => eventListeners.delete(callback); },
    onProgram(callback) { programListeners.add(callback); return () => programListeners.delete(callback); },
    onError(callback) { errorListeners.add(callback); return () => errorListeners.delete(callback); },
    signIn(email, password) { return auth.signInWithEmailAndPassword(email, password); },
    signOut() { return auth.signOut(); },
    mutate, mutateProgram, ensureInitialized, ensureDrawIdentity, draw
  };
})(window);
