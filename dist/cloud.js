(function (root) {
  "use strict";
  const ADMIN_EMAIL = "admin@gmail.com";
  const ADMIN_UID = "nqbGfj14EMSDDAB6vvNThbz8o9g2";
  const app = firebase.initializeApp({
    apiKey: "AIzaSyC_Ot948HW8ejmwusnPZNTr9lT0MJjbOrI",
    authDomain: "vongquaymaymandien.firebaseapp.com",
    databaseURL: "https://vongquaymaymandien-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "vongquaymaymandien",
    storageBucket: "vongquaymaymandien.firebasestorage.app",
    messagingSenderId: "528665032876",
    appId: "1:528665032876:web:a44599c9af907fb8fd8709"
  });
  const auth = firebase.auth(app);
  const db = firebase.database(app);
  const rootRef = db.ref();
  const programRef = db.ref("program");
  let user = null;
  let authReady = false;
  const authListeners = new Set();
  const eventListeners = new Set();
  const programListeners = new Set();
  const errorListeners = new Set();
  let eventReady = false;
  let latestEvent = null;
  let currentProgram = null;
  let activeRef = null;
  let activeCallback = null;

  const asArray = value => Object.values(value || {}).filter(Boolean);
  const normalizeProgram = value => value && ({
    ...value,
    employees: asArray(value.employees),
    prizes: asArray(value.prizes),
    winners: asArray(value.winners).sort((a, b) => String(a.wonAt || "").localeCompare(String(b.wonAt || "")) || (a.batchSlot || 0) - (b.batchSlot || 0))
  });
  const normalizeEvent = value => value && ({
    program: normalizeProgram(value.program),
    photos: value.photos,
    revision: Number(value.revision || 0)
  });
  programRef.on("value", snapshot => {
    const program = currentProgram = normalizeProgram(snapshot.val());
    programListeners.forEach(callback => callback(program));
  }, error => errorListeners.forEach(callback => callback(error)));
  const isOperator = () => !!user && user.uid === ADMIN_UID && user.email?.toLowerCase() === ADMIN_EMAIL;
  function listen() {
    if (activeRef) activeRef.off("value", activeCallback);
    eventReady = false;
    latestEvent = null;
    activeRef = isOperator() ? rootRef : programRef;
    activeCallback = snapshot => {
      const value = snapshot.val();
      const event = isOperator() ? normalizeEvent(value) : { program: normalizeProgram(value), revision: -1 };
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

  async function ensureInitialized(program) {
    if (!isOperator()) throw Error("Quyền quản trị bị từ chối");
    const result = await rootRef.transaction(current => current || {
      program: normalizeProgram(program),
      revision: 0
    }, undefined, false);
    return normalizeEvent(result.snapshot.val());
  }
  async function ensureDrawIdentity() {
    if (auth.currentUser) return auth.currentUser;
    return (await auth.signInAnonymously()).user;
  }
  function assertOperator() {
    if (!isOperator()) throw Error("Quyền quản trị bị từ chối");
  }
  const photoRef = db.ref("photos");
  async function submitPhoto(itemCode, photo) {
    const activeUser = await ensureDrawIdentity();
    if (!activeUser.isAnonymous) throw Error("Hãy đăng xuất tài khoản quản trị trước khi gửi ảnh.");
    const employees = (await programRef.child("employees").once("value")).val() || {};
    const employee = Object.entries(employees).find(([, person]) => person?.code === itemCode);
    if (!employee) throw Error("Nhân viên không còn trong danh sách.");
    await photoRef.child("pending").push().set({
      itemCode, employeeKey: employee[0], uid: activeUser.uid,
      createdAt: firebase.database.ServerValue.TIMESTAMP, photo
    });
  }
  async function getPhotoSubmissions() {
    assertOperator();
    const snapshot = await photoRef.child("pending").once("value");
    return Object.entries(snapshot.val() || {}).map(([id, value]) => ({ ...value, id }))
      .sort((a, b) => b.createdAt - a.createdAt);
  }
  async function getEmployeeBackup() {
    assertOperator();
    const snapshot = await rootRef.once("value");
    assertOperator();
    const current = snapshot.val();
    if (!current?.program) throw Error("Chưa có dữ liệu chương trình.");
    return {
      employees: current.program.employees || {},
      photos: current.photos || {}
    };
  }
  const photoCodeKey = code => encodeURIComponent(String(code).toLocaleUpperCase("vi")).replaceAll(".", "%2E");
  async function mutateUploadData(transform) {
    assertOperator();
    await rootRef.once("value");
    let reason;
    const result = await rootRef.transaction(current => {
      if (!current?.program) { reason = "Chưa có dữ liệu chương trình."; return; }
      try {
        transform(current);
        current.revision = (current.revision || 0) + 1;
        return current;
      } catch (error) { reason = error.message; }
    }, undefined, false);
    if (!result.committed) throw Error(reason || "Không thể lưu thay đổi.");
  }
  function findEmployee(current, code) {
    return Object.entries(current.program.employees || {}).find(([, person]) =>
      person && photoCodeKey(person.code) === photoCodeKey(code));
  }
  function publishPhoto(current, code, photo, version) {
    current.photos ||= {};
    const key = photoCodeKey(code);
    current.photos.approved = { ...current.photos.approved, [key]: photo };
    current.photos.published = { ...current.photos.published, [key]: version };
  }
  function removePublishedPhoto(current, code) {
    const key = photoCodeKey(code);
    if (current.photos?.approved) {
      current.photos.approved = { ...current.photos.approved };
      delete current.photos.approved[key];
    }
    if (current.photos?.published) {
      current.photos.published = { ...current.photos.published };
      delete current.photos.published[key];
    }
  }
  async function addEmployee(code, name) {
    code = code.trim();
    name = name.trim();
    if (!code || code.length > 64) throw Error("Mã nhân viên phải từ 1 đến 64 ký tự.");
    const key = programRef.child("employees").push().key;
    await mutateUploadData(current => {
      if (findEmployee(current, code)) throw Error("Mã nhân viên đã tồn tại.");
      current.program.employees = { ...current.program.employees, [key]: { code, name, avatar: `test-portraits/${encodeURIComponent(code)}.jpg` } };
    });
  }
  async function deleteEmployee(code) {
    await mutateUploadData(current => {
      const employee = findEmployee(current, code);
      if (!employee) throw Error("Nhân viên không còn trong danh sách.");
      current.program.employees = { ...current.program.employees };
      delete current.program.employees[employee[0]];
      const matches = person => person && photoCodeKey(person.code) === photoCodeKey(code);
      current.program.winners = { ...current.program.winners };
      for (const [key, winner] of Object.entries(current.program.winners || {})) {
        if (matches(winner)) delete current.program.winners[key];
      }
      removePublishedPhoto(current, code);
      for (const [id, pending] of Object.entries(current.photos?.pending || {})) {
        if (pending && photoCodeKey(pending.itemCode) === photoCodeKey(code)) delete current.photos.pending[id];
      }
    });
  }
  async function setEmployeePhoto(code, photo) {
    const version = photoRef.child("published").push().key;
    await mutateUploadData(current => {
      if (!findEmployee(current, code)) throw Error("Nhân viên không còn trong danh sách.");
      publishPhoto(current, code, photo, version);
    });
  }
  async function deleteEmployeePhoto(code) {
    await mutateUploadData(current => {
      if (!findEmployee(current, code)) throw Error("Nhân viên không còn trong danh sách.");
      removePublishedPhoto(current, code);
    });
  }
  async function restoreEmployeeBackup(backup) {
    assertOperator();
    const version = photoRef.child("published").push().key;
    const people = backup.employees.map(person => ({
      person,
      newKey: programRef.child("employees").push().key
    }));
    let summary;
    await mutateUploadData(current => {
      const employees = current.program.employees = { ...current.program.employees };
      const byCode = new Map(Object.entries(employees).filter(([, person]) => person)
        .map(([key, person]) => [photoCodeKey(person.code), key]));
      summary = { added: 0, updated: 0, approved: 0, pending: 0, skipped: 0 };
      for (const { person, newKey } of people) {
        const code = photoCodeKey(person.code);
        const existingKey = byCode.get(code);
        const existing = existingKey && employees[existingKey];
        const key = existingKey || newKey;
        employees[key] = { ...existing, ...person, code: existing?.code || person.code };
        byCode.set(code, key);
        summary[existing ? "updated" : "added"]++;
      }
      current.photos ||= {};
      current.photos.approved = { ...current.photos.approved };
      current.photos.published = { ...current.photos.published };
      current.photos.pending = { ...current.photos.pending };
      for (const [key, photo] of Object.entries(backup.approved)) {
        if (current.photos.approved[key] !== photo || !current.photos.published[key]) {
          current.photos.approved[key] = photo;
          current.photos.published[key] = version;
        }
        summary.approved++;
      }
      for (const [id, item] of Object.entries(backup.pending)) {
        const key = byCode.get(photoCodeKey(item.itemCode));
        if (!key) { summary.skipped++; continue; }
        if (current.photos.pending[id] || current.photos.published[photoCodeKey(item.itemCode)] === id) continue;
        current.photos.pending[id] = { ...item, itemCode: employees[key].code, employeeKey: key };
        summary.pending++;
      }
    });
    return summary;
  }
  async function reviewPhoto(submission, approve) {
    await mutateUploadData(current => {
      const latest = current.photos?.pending?.[submission.id];
      if (!latest) throw Error("Ảnh đã được xử lý trên thiết bị khác.");
      if (approve) {
        if (!findEmployee(current, latest.itemCode)) throw Error("Nhân viên không còn trong danh sách.");
        publishPhoto(current, latest.itemCode, latest.photo, submission.id);
      }
      delete current.photos.pending[submission.id];
    });
  }
  function onPublishedPhotos(callback) {
    photoRef.child("published").on("value", snapshot => callback(snapshot.val() || {}));
  }
  async function getApprovedPhoto(code) {
    return (await photoRef.child("approved").child(photoCodeKey(code)).once("value")).val();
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
    return { program: normalizeProgram(result.snapshot.val()), revision: -1 };
  }
  async function draw(prizeId, batchId, wonAt, randomIndex) {
    await ensureDrawIdentity();
    const programSnapshot = await programRef.once("value");
    const program = normalizeProgram(programSnapshot.val());
    if (!program) throw Error("Chưa có danh sách nhân viên");
    const prize = program.prizes.find(item => item.id === prizeId);
    if (!prize) throw Error("Giải thưởng đã thay đổi. Vui lòng thử lại.");
    const drawn = program.winners.filter(item => item.prizeId === prizeId).length;
    const codeKey = code => String(code).trim().toLocaleUpperCase("vi");
    const wonCodes = new Set(program.winners.map(person => codeKey(person.code)));
    const pool = [...new Map(program.employees.map(person => [codeKey(person.code), person])).values()]
      .filter(person => !wonCodes.has(codeKey(person.code)));
    const count = Math.min(Math.min(10, Math.max(1, Number.parseInt(prize.drawQuantity, 10) || 1)), prize.quantity - drawn, pool.length);
    if (count < 1) throw Error("Giải thưởng đã hết suất");
    const chosen = [];
    while (chosen.length < count) chosen.push(pool.splice(randomIndex(pool.length), 1)[0]);
    const updates = {};
    chosen.forEach((person, index) => {
      const key = encodeURIComponent(codeKey(person.code)).replaceAll(".", "%2E");
      updates[key] = { ...person, prizeId, prizeName: prize.name, wonAt, batchId, batchSlot: index };
    });
    await programRef.child("winners").update(updates);
    const updated = normalizeProgram((await programRef.once("value")).val());
    return { program: updated, revision: -1 };
  }
  root.CloudStore = {
    ADMIN_EMAIL, isOperator,
    onAuth(callback) { authListeners.add(callback); if (authReady) callback(user, isOperator()); return () => authListeners.delete(callback); },
    onEvent(callback) { eventListeners.add(callback); if (eventReady) callback(latestEvent); return () => eventListeners.delete(callback); },
    onProgram(callback) { programListeners.add(callback); if (currentProgram) callback(currentProgram); return () => programListeners.delete(callback); },
    onError(callback) { errorListeners.add(callback); return () => errorListeners.delete(callback); },
    signIn(email, password) { return auth.signInWithEmailAndPassword(email, password); },
    signOut() { return auth.signOut(); },
    mutateProgram, ensureInitialized, ensureDrawIdentity, draw,
    submitPhoto, getPhotoSubmissions, reviewPhoto, onPublishedPhotos, getApprovedPhoto, photoCodeKey,
    addEmployee, deleteEmployee, setEmployeePhoto, deleteEmployeePhoto, getEmployeeBackup, restoreEmployeeBackup
  };
})(window);
