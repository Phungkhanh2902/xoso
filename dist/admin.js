"use strict";
const STATE_KEY = "lucky-draw-v2";
const LANGUAGE_KEY = "lucky-draw-language";
let language = localStorage.getItem(LANGUAGE_KEY) === "zh" ? "zh" : "vi";
let snapshot = null;
let state = null;
let planSnapshot = null;
let latestEvent = null;
let publicProgram = null;
let revision = null;
let dirty = false;
const texts = {
  vi: {
    title: "Quản trị trao giải", localNotice: "Dữ liệu được đồng bộ giữa các thiết bị. Đăng nhập bằng tài khoản quản trị để chỉnh sửa.", signIn: "Đăng nhập", signOut: "Đăng xuất", emailPlaceholder: "Email quản trị", passwordPlaceholder: "Mật khẩu", noAccess: "Tài khoản này không có quyền quản trị.", loading: "Đang tải dữ liệu chung...", importLocal: "Chuyển dữ liệu trên máy này lên dùng chung", createSample: "Tạo 100 nhân viên mẫu", createConfirm: "Tạo dữ liệu mẫu dùng chung? Nếu có dữ liệu cũ trên thiết bị khác, hãy chuyển dữ liệu đó lên trước.", initialized: "Đã khởi tạo dữ liệu chung.",
    openDraw: "Mở trang quay / sửa nhân viên và giải", reload: "Tải lại danh sách", enabled: "Bật trao giải theo danh sách",
    explanation: "Nhân viên được chỉ định sẽ được chọn trước theo thứ tự nhập khi quay giải đó. Các suất còn lại chọn ngẫu nhiên. Người dành cho giải khác sẽ được giữ lại. Trang quay hiển thị chế độ đang dùng.",
    employees: "Tra cứu nhân viên", search: "Tìm theo mã hoặc tên", save: "Lưu cấu hình", clear: "Tắt và xóa chỉ định", codes: "Mã nhân viên, mỗi dòng một mã (theo thứ tự nhận giải)",
    slots: "Suất còn lại", perTurn: "Người/lượt", add: "Thêm", choose: "Chọn nhân viên", won: "Đã trúng", pending: "Chưa trúng", empty: "Hãy đăng nhập trang quay trên thiết bị đang lưu dữ liệu cũ một lần để đưa dữ liệu lên dùng chung.",
    saved: "Đã lưu lên dữ liệu chung. Trang quay trên các thiết bị sẽ áp dụng từ lượt tiếp theo.", changed: "Dữ liệu đã thay đổi trên thiết bị khác. Bấm Tải lại danh sách trước khi lưu.",
    confirmClear: "Tắt chế độ và xóa toàn bộ chỉ định? Kết quả đã quay vẫn được giữ.", confirmReload: "Tải lại sẽ bỏ các chỉnh sửa chưa lưu. Tiếp tục?", cleared: "Đã tắt và xóa chỉ định.",
    invalidPlan: "Cấu hình không hợp lệ. Hãy tắt và xóa chỉ định rồi nhập lại.", duplicate: "Nhân viên bị chỉ định trùng", missingEmployee: "Không tìm thấy nhân viên", missingPrize: "Giải đã bị xóa", alreadyWon: "Nhân viên đã trúng giải khác", overCapacity: "Số người chỉ định vượt số suất còn lại", unavailable: "Không thể đọc hoặc lưu dữ liệu trong trình duyệt.", noMatches: "Không tìm thấy nhân viên.",
    firstPrize: "Giải Nhất", secondPrize: "Giải Nhì", thirdPrize: "Giải Ba"
  },
  zh: {
    title: "颁奖管理", localNotice: "数据将在设备之间同步。请使用管理员账号登录后修改。", signIn: "登录", signOut: "退出登录", emailPlaceholder: "管理员邮箱", passwordPlaceholder: "密码", noAccess: "此账号没有管理员权限。", loading: "正在加载共享数据...", importLocal: "上传本机旧数据", createSample: "创建 100 名示例员工", createConfirm: "创建共享示例数据？如果旧数据保存在其他设备，请先上传旧数据。", initialized: "共享数据已初始化。",
    openDraw: "打开抽奖页面 / 编辑员工和奖项", reload: "重新加载名单", enabled: "启用指定名单颁奖",
    explanation: "抽取该奖项时，将按输入顺序优先选择指定员工。其余名额随机抽取。其他奖项的指定员工会被保留。抽奖页面会显示当前模式。",
    employees: "查询员工", search: "按编号或姓名搜索", save: "保存设置", clear: "关闭并清除指定名单", codes: "员工编号，每行一个（按颁奖顺序）",
    slots: "剩余名额", perTurn: "每轮人数", add: "添加", choose: "选择员工", won: "已中奖", pending: "未中奖", empty: "请在保存旧数据的设备上登录抽奖页面一次，以便上传共享数据。",
    saved: "已保存到共享数据。各设备的抽奖页面将在下一轮应用设置。", changed: "其他设备已更改数据。请重新加载名单后再保存。",
    confirmClear: "关闭模式并清除全部指定名单？已产生的中奖结果会保留。", confirmReload: "重新加载将丢弃未保存的修改。是否继续？", cleared: "已关闭并清除指定名单。",
    invalidPlan: "设置无效。请关闭并清除指定名单，然后重新输入。", duplicate: "重复指定员工", missingEmployee: "找不到员工", missingPrize: "奖项已删除", alreadyWon: "员工已获得其他奖项", overCapacity: "指定人数超过剩余名额", unavailable: "无法读取或保存浏览器数据。", noMatches: "找不到匹配的员工。",
    firstPrize: "一等奖", secondPrize: "二等奖", thirdPrize: "三等奖"
  }
};
const $ = selector => document.querySelector(selector);
const t = key => texts[language][key] || key;
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
function prizeName(name) {
  const keys = { "Giải Nhất": "firstPrize", "一等奖": "firstPrize", "Giải Nhì": "secondPrize", "二等奖": "secondPrize", "Giải Ba": "thirdPrize", "三等奖": "thirdPrize" };
  return keys[name] ? t(keys[name]) : name;
}
function status(message, error = false) { $("#status").textContent = message; $("#status").className = error ? "error" : ""; }
function localProgram() {
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY));
    if (saved && Array.isArray(saved.employees) && Array.isArray(saved.prizes) && Array.isArray(saved.winners)) return saved;
  } catch { /* Ignore damaged local backup. */ }
  return null;
}
function sampleProgram() {
  const employees = Array.from({ length: 100 }, (_, index) => {
    const code = `NV${String(index + 1).padStart(3, "0")}`;
    return { code, name: `Nhân viên ${String(index + 1).padStart(3, "0")}`, avatar: `test-portraits/${code}.jpg` };
  });
  return { employees, prizes: [
    { id: "sample-first", name: "Giải Nhất", quantity: 1, drawQuantity: 1 },
    { id: "sample-second", name: "Giải Nhì", quantity: 2, drawQuantity: 2 },
    { id: "sample-third", name: "Giải Ba", quantity: 3, drawQuantity: 3 }
  ], winners: [], selectedPrizeId: "sample-first" };
}
function renderInitialize() {
  const button = $("#initialize");
  button.hidden = !CloudStore.isOperator() || !!latestEvent?.program;
  button.textContent = t(localProgram() ? "importLocal" : "createSample");
}
function renderEmployees() {
  const query = $("#search").value.trim().toLocaleLowerCase();
  const directory = publicProgram || state;
  const matches = (directory?.employees || []).filter(person => `${person.code} ${person.name}`.toLocaleLowerCase().includes(query));
  $("#employees").innerHTML = matches.map(person => `<div class="employee"><strong>${escapeHtml(person.code)}</strong> · ${escapeHtml(person.name || "")} <span class="hint">· ${t((directory.winners || []).some(w => DrawPlan.codeKey(w.code) === DrawPlan.codeKey(person.code)) ? "won" : "pending")}</span></div>`).join("") || t("noMatches");
}
function readDraft() {
  const assignments = [];
  document.querySelectorAll("textarea[data-prize]").forEach(input => {
    input.value.split(/[\s,;]+/).filter(Boolean).forEach(code => assignments.push({ prizeId: input.dataset.prize, code: DrawPlan.codeKey(code) }));
  });
  return { enabled: assignments.length > 0 || $("#enabled").checked, assignments };
}
function render(plan) {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "vi";
  document.title = t("title");
  document.querySelectorAll("[data-i18n]").forEach(node => { node.textContent = t(node.dataset.i18n); });
  $("#adminEmail").placeholder = t("emailPlaceholder");
  $("#adminPassword").placeholder = t("passwordPlaceholder");
  $("#language").textContent = language === "vi" ? "中文" : "VI";
  $("#search").placeholder = t("search"); $("#search").setAttribute("aria-label", t("search"));
  $("#enabled").checked = plan.enabled;
  $("#save").disabled = !state;
  $("#prizes").innerHTML = (state?.prizes || []).map((prize, index) => {
    const used = state.winners.filter(w => w.prizeId === prize.id).length;
    const available = state.employees.filter(person => !state.winners.some(w => DrawPlan.codeKey(w.code) === DrawPlan.codeKey(person.code)));
    const codes = plan.assignments.filter(item => item.prizeId === prize.id).map(item => item.code).join("\n");
    return `<section><h2>${escapeHtml(prizeName(prize.name))}</h2><p class="hint">${t("slots")}: ${Math.max(0, prize.quantity - used)} · ${t("perTurn")}: ${prize.drawQuantity || 1}</p>
      <label for="codes-${index}">${t("codes")}</label><textarea id="codes-${index}" data-prize="${escapeHtml(prize.id)}">${escapeHtml(codes)}</textarea>
      <div class="picker"><select aria-label="${t("choose")}"><option value="">${t("choose")}</option>${available.map(person => `<option value="${escapeHtml(person.code)}">${escapeHtml(person.code)} · ${escapeHtml(person.name || "")}</option>`).join("")}</select><button type="button" data-add>${t("add")}</button></div></section>`;
  }).join("");
  renderEmployees();
  renderInitialize();
}
function reload() {
  try {
    snapshot = JSON.stringify(latestEvent?.program || null);
    state = latestEvent?.program || null;
    if (!state || !Array.isArray(state.employees) || !Array.isArray(state.prizes) || !Array.isArray(state.winners)) state = null;
    planSnapshot = JSON.stringify(latestEvent?.plan || { enabled: false, assignments: [] });
    revision = latestEvent?.revision ?? null;
    const plan = latestEvent?.plan || { enabled: false, assignments: [] };
    dirty = false;
    render(plan);
    const issues = state ? DrawPlan.validate(state, plan) : [];
    status(!state ? t("empty") : issues.map(issue => `${t(issue.type)}: ${issue.value}`).join("\n"), issues.length > 0);
  } catch { render({ enabled: false, assignments: [] }); status(t("invalidPlan"), true); }
}
$("#planForm").addEventListener("submit", async event => {
  event.preventDefault();
  if (!state) return status(t("empty"), true);
  try {
    if (latestEvent?.revision !== revision) return status(t("changed"), true);
    const plan = readDraft();
    const issues = DrawPlan.validate(state, plan);
    if (issues.length) return status(issues.map(issue => `${t(issue.type)}: ${issue.value}`).join("\n"), true);
    const saved = await CloudStore.mutate(current => {
      const latestIssues = DrawPlan.validate(current.program, plan);
      if (latestIssues.length) throw Error(latestIssues.map(issue => `${t(issue.type)}: ${issue.value}`).join("\n"));
      return { ...current, plan, program: { ...current.program, assignedMode: plan.enabled } };
    }, revision);
    latestEvent = saved; reload();
    status(t("saved"));
  } catch (error) { status(error.message || t("unavailable"), true); }
});
$("#prizes").addEventListener("click", event => {
  if (!event.target.closest("[data-add]")) return;
  const section = event.target.closest("section");
  const code = section.querySelector("select").value;
  if (!code) return;
  if (readDraft().assignments.some(item => DrawPlan.codeKey(item.code) === DrawPlan.codeKey(code))) return status(`${t("duplicate")}: ${code}`, true);
  const input = section.querySelector("textarea");
  input.value = [input.value.trim(), code].filter(Boolean).join("\n");
  $("#enabled").checked = true;
  dirty = true;
});
$("#reload").addEventListener("click", () => { if (!dirty || confirm(t("confirmReload"))) reload(); });
$("#search").addEventListener("input", renderEmployees);
$("#planForm").addEventListener("input", () => { dirty = true; });
$("#language").addEventListener("click", () => { const draft = readDraft(); language = language === "vi" ? "zh" : "vi"; localStorage.setItem(LANGUAGE_KEY, language); render(draft); status(""); });
$("#initialize").addEventListener("click", async () => {
  const local = localProgram();
  if (!local && !confirm(t("createConfirm"))) return;
  try {
    const plan = local ? DrawPlan.load() : { enabled: false, assignments: [] };
    latestEvent = await CloudStore.ensureInitialized({ ...(local || sampleProgram()), assignedMode: plan.enabled }, plan);
    reload(); status(t("initialized"));
  } catch (error) { status(error.message || t("unavailable"), true); }
});
$("#clear").addEventListener("click", async () => {
  if (!confirm(t("confirmClear"))) return;
  try {
    latestEvent = await CloudStore.mutate(current => ({ ...current, plan: { enabled: false, assignments: [] }, program: { ...current.program, assignedMode: false } }), revision);
    reload(); status(t("cleared"));
  } catch (error) { status(error.message || t("unavailable"), true); }
});
$("#authForm").addEventListener("submit", async event => {
  event.preventDefault();
  try { await CloudStore.signIn($("#adminEmail").value.trim(), $("#adminPassword").value); $("#adminPassword").value = ""; }
  catch (error) { status(error.message, true); }
});
$("#signOut").addEventListener("click", () => CloudStore.signOut());
CloudStore.onAuth((user, authorized) => {
  $("#authForm").hidden = authorized;
  $("#signOut").hidden = !authorized;
  $("#planForm").hidden = !authorized;
  $("#reload").disabled = !authorized;
  renderInitialize();
  if (user && !authorized && !user.isAnonymous) status(t("noAccess"), true);
  else if (authorized && !state) status(t("loading"));
});
CloudStore.onEvent(event => {
  if (!CloudStore.isOperator()) return;
  latestEvent = event;
  if (!dirty) reload();
  else if (event?.revision !== revision) status(t("changed"), true);
});
CloudStore.onError(error => status(error.message || t("unavailable"), true));
CloudStore.onProgram(program => { publicProgram = program; renderEmployees(); });
render({ enabled: false, assignments: [] });
