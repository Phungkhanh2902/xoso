const STORAGE_KEY = "lucky-draw-v2";
const LANGUAGE_KEY = "lucky-draw-language";
const translations = {
  vi: {
    allDrawn: "ĐÃ QUAY HẾT GIẢI",
    resultTitle: "Kết quả {prize}", spinningTitle: "Đang quay {prize}", drawPrize: "QUAY {prize}",
    chooseImageFolder: "Chọn thư mục ảnh", noImageFolder: "Chưa chọn thư mục ảnh trên máy này", imageFolderSelected: "Đã chọn {folder}: tìm thấy {count} ảnh, khớp {matched} mã nhân viên.",
    loadingCloud: "Đang tải dữ liệu chung...", setupNeeded: "Chưa có dữ liệu chung. Hãy đăng nhập quản trị tại /upload rồi mở lại trang quay.", cloudError: "Không thể kết nối dữ liệu chung", conflict: "Dữ liệu đã đổi trên thiết bị khác. Vui lòng thử lại.",
    title: "Vòng quay may mắn", description: "Ứng dụng quay thưởng mã nhân viên trực tiếp, không trùng người trúng.",
    brand: "LỘC XUÂN", appName: "Vòng quay may mắn", companyTitle: "Cable Tự Động Hóa", tetBadge: "TẾT ĐOÀN VIÊN", settings: "Thiết lập",
    luckySpring: "KHAI XUÂN MAY MẮN", drawing: "Sắp quay", drawNow: "QUAY NGAY", completed: "ĐÃ HOÀN TẤT",
    remainingCodes: "mã còn lại trong vòng quay", results: "KẾT QUẢ", winnerList: "Danh sách trúng thưởng",
    exportCsv: "Xuất CSV", noWinners: "Chưa có người trúng thưởng", resultsAfterDraw: "Kết quả sẽ xuất hiện sau mỗi lượt quay",
    overview: "TỔNG QUAN", programInfo: "Thông tin chương trình", totalEmployees: "Tổng nhân viên", won: "Đã trúng",
    totalPrizes: "Tổng suất giải", prizeProgress: "Tiến độ trao giải", undo: "Hoàn tác lượt quay gần nhất",
    clearResults: "Xóa kết quả quay thưởng", footer: "Chúc mừng năm mới · Vạn sự như ý · Dữ liệu được lưu riêng trên thiết bị này",
    programSettings: "CẤU HÌNH CHƯƠNG TRÌNH", drawSettings: "Thiết lập vòng quay", employeeList: "Danh sách nhân viên",
    employeeHint: "Mỗi dòng là một nhân viên. Có thể nhập <b>Mã</b> hoặc <b>Mã, Họ tên</b>.", importFile: "Nhập file CSV/TXT",
    sampleData: "Dùng dữ liệu mẫu", prizes: "Các giải thưởng", addPrize: "+ Thêm giải",
    prizeHint: "Mỗi giải có tổng số suất, số người/lượt và thời gian quay cho mỗi người (giây). Hệ thống tự giảm số người ở lượt cuối nếu số suất còn lại ít hơn.",
    resetData: "Xóa toàn bộ dữ liệu", cancel: "Hủy", saveSettings: "Lưu thiết lập", validCodes: "{count} mã hợp lệ",
    prizeName: "Tên giải", totalSlots: "Tổng suất", peoplePerTurn: "Người/lượt", secondsPerPerson: "Giây/người", moveUp: "Đưa lên", moveDown: "Đưa xuống",
    deletePrize: "Xóa giải thưởng", turnCount: "{count} người/lượt", nextTurn: "Lượt tiếp theo: {count} người · Thiết lập riêng cho {prize}.",
    luckyAvatar: "ẢNH ĐẠI DIỆN MAY MẮN", ready: "Sẵn sàng quay", spinning: "Đang quay...", noEmployees: "Không còn nhân viên để quay",
    choosing: "ĐANG CHỌN {count} GƯƠNG MẶT MAY MẮN", chosenProgress: "ĐÃ CHỌN {current}/{total} · CÁC ẢNH CÒN LẠI ĐANG QUAY",
    chosenEnough: "ĐÃ CHỌN ĐỦ {count} NGƯỜI MAY MẮN", congratulations: "CHÚC MỪNG {count} NHÂN VIÊN TRÚNG {prize}",
    unknownName: "Chưa có tên", noName: "Không có tên", firstPrize: "Giải Nhất", secondPrize: "Giải Nhì", thirdPrize: "Giải Ba",
    newPrize: "Giải {count}", needEmployee: "Vui lòng nhập ít nhất một mã nhân viên", needPrize: "Vui lòng tạo ít nhất một giải thưởng",
    incompatibleConfirm: "Thay đổi này sẽ loại bỏ một số kết quả cũ không còn phù hợp. Tiếp tục?", saved: "Đã lưu thiết lập",
    resetConfirm: "Xóa toàn bộ danh sách, giải thưởng và kết quả? Thao tác này không thể hoàn tác.", restored: "Đã khôi phục dữ liệu mẫu",
    undone: "Đã hoàn tác {count} kết quả gần nhất", clearConfirm: "Xóa toàn bộ kết quả đã quay và bắt đầu lại? Danh sách nhân viên và giải thưởng vẫn được giữ nguyên.",
    cleared: "Đã xóa toàn bộ kết quả quay thưởng", noExport: "Chưa có kết quả để xuất", csvIndex: "STT", csvCode: "Mã nhân viên",
    csvName: "Họ tên", csvPrize: "Giải thưởng", csvTime: "Thời gian", exportFile: "ket-qua-quay-thuong", fullscreen: "Toàn màn hình",
    choosePrize: "Chọn giải thưởng", close: "Đóng", languageLabel: "切换中文"
  },
  zh: {
    allDrawn: "所有奖项已抽完",
    resultTitle: "{prize}抽奖结果", spinningTitle: "正在抽取{prize}", drawPrize: "抽取{prize}",
    chooseImageFolder: "选择头像文件夹", noImageFolder: "此设备尚未选择头像文件夹", imageFolderSelected: "已选择 {folder}：找到 {count} 张图片，匹配 {matched} 个员工编号。",
    loadingCloud: "正在加载共享数据...", setupNeeded: "暂无共享数据。请在 /upload 登录管理员账户后重新打开抽奖页面。", cloudError: "无法连接共享数据", conflict: "其他设备已修改数据，请重试。",
    title: "幸运抽奖", description: "员工编号在线抽奖应用，中奖人员不重复。",
    brand: "新春好运", appName: "幸运抽奖", companyTitle: "CABLE 自动化", tetBadge: "新春团圆", settings: "设置",
    luckySpring: "新春幸运抽奖", drawing: "即将抽取", drawNow: "立即抽奖", completed: "抽奖完成",
    remainingCodes: "名员工仍在奖池中", results: "抽奖结果", winnerList: "中奖名单",
    exportCsv: "导出 CSV", noWinners: "暂无中奖人员", resultsAfterDraw: "每轮抽奖后结果将显示在这里",
    overview: "概览", programInfo: "活动信息", totalEmployees: "员工总数", won: "已中奖",
    totalPrizes: "奖项总名额", prizeProgress: "颁奖进度", undo: "撤销最近一轮抽奖",
    clearResults: "清除抽奖结果", footer: "新春快乐 · 万事如意 · 数据仅保存在本设备上",
    programSettings: "活动配置", drawSettings: "抽奖设置", employeeList: "员工名单",
    employeeHint: "每行一名员工。可输入<b>编号</b>或<b>编号, 姓名</b>。", importFile: "导入 CSV/TXT",
    sampleData: "使用示例数据", prizes: "奖项设置", addPrize: "+ 添加奖项",
    prizeHint: "每个奖项可分别设置总名额、每轮抽取人数和抽取每人的时间（秒）。若最后一轮剩余名额不足，系统会自动减少抽取人数。",
    resetData: "清除全部数据", cancel: "取消", saveSettings: "保存设置", validCodes: "{count} 个有效编号",
    prizeName: "奖项名称", totalSlots: "总名额", peoplePerTurn: "每轮人数", secondsPerPerson: "秒/人", moveUp: "上移", moveDown: "下移",
    deletePrize: "删除奖项", turnCount: "每轮 {count} 人", nextTurn: "下一轮：{count} 人 · 使用 {prize} 的设置。",
    luckyAvatar: "幸运头像", ready: "准备抽奖", spinning: "抽取中...", noEmployees: "没有可抽取的员工",
    choosing: "正在选择 {count} 位幸运员工", chosenProgress: "已选 {current}/{total} · 其余头像继续滚动",
    chosenEnough: "已选出全部 {count} 位幸运员工", congratulations: "恭喜 {count} 位员工获得{prize}",
    unknownName: "未填写姓名", noName: "无姓名", firstPrize: "一等奖", secondPrize: "二等奖", thirdPrize: "三等奖",
    newPrize: "奖项 {count}", needEmployee: "请至少输入一个员工编号", needPrize: "请至少创建一个奖项",
    incompatibleConfirm: "此次更改会移除部分不再匹配的旧结果。是否继续？", saved: "设置已保存",
    resetConfirm: "确定清除员工、奖项和全部结果吗？此操作无法撤销。", restored: "已恢复示例数据",
    undone: "已撤销最近一轮的 {count} 个结果", clearConfirm: "确定清除全部抽奖结果并重新开始吗？员工名单和奖项设置会保留。",
    cleared: "已清除全部抽奖结果", noExport: "暂无可导出的结果", csvIndex: "序号", csvCode: "员工编号",
    csvName: "姓名", csvPrize: "奖项", csvTime: "时间", exportFile: "抽奖结果", fullscreen: "全屏",
    choosePrize: "选择奖项", close: "关闭", languageLabel: "Chuyển sang tiếng Việt"
  }
};
let currentLanguage = localStorage.getItem(LANGUAGE_KEY) === "zh" ? "zh" : "vi";
function t(key, values = {}) {
  return (translations[currentLanguage][key] || key).replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}
const createId = () => typeof crypto.randomUUID === "function"
  ? crypto.randomUUID()
  : `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const familyNames = ["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Võ", "Đặng", "Bùi", "Đỗ", "Phan"];
const middleNames = ["Minh", "Hoàng", "Thanh", "Ngọc", "Gia", "Thu", "Đức", "Hải", "Quốc", "Khánh"];
const givenNames = ["An", "Anh", "Bảo", "Châu", "Dũng", "Giang", "Hà", "Hưng", "Lan", "Linh", "Mai", "Minh", "Nam", "Ngân", "Phong", "Phương", "Quân", "Thảo", "Trang", "Tuấn"];
const sampleEmployees = Array.from({ length: 100 }, (_, index) => {
  const number = index + 1;
  const code = `NV${String(number).padStart(3, "0")}`;
  return {
    code,
    name: `${familyNames[index % familyNames.length]} ${middleNames[Math.floor(index / familyNames.length) % middleNames.length]} ${givenNames[(index * 7) % givenNames.length]}`,
    avatar: `test-portraits/${code}.jpg`
  };
});

const defaultState = {
  employees: sampleEmployees,
  prizes: [
    { id: createId(), name: "Giải Nhất", quantity: 1, drawQuantity: 1, drawSeconds: 2 },
    { id: createId(), name: "Giải Nhì", quantity: 2, drawQuantity: 2, drawSeconds: 2 },
    { id: createId(), name: "Giải Ba", quantity: 3, drawQuantity: 3, drawSeconds: 2 }
  ],
  winners: [],
  selectedPrizeId: null
};

let state = loadState();
const legacyState = structuredClone(state);
state = { employees: [], prizes: [], winners: [], selectedPrizeId: null };
let cloudEvent = null;
let cloudLoaded = false;
let operator = false;
let pendingCloudEvent = null;
let bootstrapping = false;
let settingsRevision = null;
let spinning = false;
let spinningPrize = null;

function latestResult() {
  const last = state.winners.at(-1);
  if (!last) return [];
  return last.batchId ? state.winners.filter(w => w.batchId === last.batchId) : [last];
}
let toastTimer;
let localPortraitUrls = new Map();
let localPortraitFolderName = "";

const $ = (selector) => document.querySelector(selector);
const elements = {
  drawBtn: $("#drawBtn"), drawDisplay: $("#drawDisplay"), drawSlots: $("#drawSlots"),
  displayLabel: $("#displayLabel"), prizeSelect: $("#prizeSelect"), batchSize: $("#batchSize"),
  remainingCount: $("#remainingCount"), winnerList: $("#winnerList"), emptyWinners: $("#emptyWinners"),
  totalEmployees: $("#totalEmployees"), totalWinners: $("#totalWinners"), totalPrizes: $("#totalPrizes"),
  progressLabel: $("#progressLabel"), progressBar: $("#progressBar"), undoBtn: $("#undoBtn"),
  clearResultsBtn: $("#clearResultsBtn"),
  settingsDialog: $("#settingsDialog"), settingsForm: $("#settingsForm"), employeeInput: $("#employeeInput"),
  employeeDraftCount: $("#employeeDraftCount"), prizeEditor: $("#prizeEditor"), fileInput: $("#fileInput"),
  portraitFolderInput: $("#portraitFolderInput"), portraitFolderStatus: $("#portraitFolderStatus"),
  toast: $("#toast"), confetti: $("#confetti")
};

function translatedPrizeName(name) {
  const keys = {
    "Giải Nhất": "firstPrize", "一等奖": "firstPrize",
    "Giải Nhì": "secondPrize", "二等奖": "secondPrize",
    "Giải Ba": "thirdPrize", "三等奖": "thirdPrize"
  };
  return keys[name] ? t(keys[name]) : name;
}

function applyLanguage() {
  document.documentElement.lang = currentLanguage === "zh" ? "zh-CN" : "vi";
  document.title = t("title");
  document.querySelector('meta[name="description"]').content = t("description");
  document.querySelectorAll("[data-i18n]").forEach(node => { node.textContent = t(node.dataset.i18n); });
  document.querySelectorAll("[data-i18n-html]").forEach(node => { node.innerHTML = t(node.dataset.i18nHtml); });
  $("#languageBtn").textContent = currentLanguage === "vi" ? "中文" : "VI";
  $("#languageBtn").setAttribute("aria-label", t("languageLabel"));
  $("#fullscreenBtn").title = t("fullscreen");
  $("#fullscreenBtn").setAttribute("aria-label", t("fullscreen"));
  $("#prizeSelect").setAttribute("aria-label", t("choosePrize"));
  $(".close-button").setAttribute("aria-label", t("close"));
  elements.employeeInput.placeholder = currentLanguage === "zh"
    ? "NV001, Nguyễn Văn An\nNV002, Trần Minh Châu\nNV003"
    : "NV001, Nguyễn Văn An\nNV002, Trần Minh Châu\nNV003";
  drawAudio.updateLanguage?.();
  render();
  if (elements.settingsDialog.open) {
    renderPrizeEditor(collectDraftPrizes());
    updateEmployeeDraftCount();
    updatePortraitFolderStatus();
  }
  if (!spinning) {
    elements.displayLabel.textContent = t("luckyAvatar");
    renderDrawSlots();
  }
}

function initFallingBlossoms() {
  const layer = $("#petalLayer");
  const palette = ["#ff8ca5", "#ffc1cf", "#ffd23f", "#ffe785", "#f95d83"];
  layer.innerHTML = Array.from({ length: 30 }, (_, index) => {
    const flower = index % 4 === 0 ? "✿" : "❀";
    const style = [
      `--left:${Math.random() * 100}%`,
      `--size:${10 + Math.random() * 15}px`,
      `--duration:${9 + Math.random() * 10}s`,
      `--delay:${-Math.random() * 18}s`,
      `--drift:${-70 + Math.random() * 140}px`,
      `--opacity:${.32 + Math.random() * .5}`,
      `--color:${palette[index % palette.length]}`
    ].join(";");
    return `<span class="falling-petal" style="${style}">${flower}</span>`;
  }).join("");
}

function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed || !Array.isArray(parsed.employees) || !Array.isArray(parsed.prizes) || !Array.isArray(parsed.winners)) return structuredClone(defaultState);
    const legacyBatchSize = clampBatchSize(parsed.batchSize || 1);
    parsed.prizes = parsed.prizes.map(prize => ({
      ...prize,
      drawQuantity: Math.min(Math.max(1, Number(prize.quantity) || 1), clampBatchSize(prize.drawQuantity || legacyBatchSize)),
      drawSeconds: normalizeDrawSeconds(prize.drawSeconds)
    }));
    delete parsed.batchSize;
    return { ...structuredClone(defaultState), ...parsed };
  } catch { return structuredClone(defaultState); }
}

function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function secureRandomIndex(length) {
  if (length <= 0) return -1;
  const max = Math.floor(0x100000000 / length) * length;
  const values = new Uint32Array(1);
  do { crypto.getRandomValues(values); } while (values[0] >= max);
  return values[0] % length;
}

function normalizeEmployees(text) {
  const seen = new Set();
  return text.split(/\r?\n/).map(line => {
    const [rawCode = "", ...nameParts] = line.split(/[,;\t]/);
    const code = rawCode.trim();
    return { code, name: nameParts.join(" ").trim(), avatar: `test-portraits/${encodeURIComponent(code)}.jpg` };
  }).filter(person => {
    const key = person.code.toLocaleUpperCase("vi");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const approvedAvatars = new Map();
let approvedPhotoVersions = {};

function getAvatarUrl(person) {
  const approved = approvedAvatars.get(CloudStore.photoCodeKey(person.code));
  if (approved) return approved;
  const localAvatar = localPortraitUrls.get(String(person?.code || "").trim().toLocaleUpperCase("vi"));
  if (localAvatar) return localAvatar;
  return person.avatar || `test-portraits/${encodeURIComponent(person.code)}.jpg`;
}

function getAvatarFallback(person) {
  const initials = (person.name || person.code || "?").split(/\s+/).filter(Boolean).slice(-2).map(part => part[0]).join("").toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><rect width="160" height="160" fill="#8f1230"/><circle cx="80" cy="62" r="32" fill="#ffd96a"/><path d="M25 160c4-39 25-58 55-58s51 19 55 58" fill="#ffd96a"/><text x="80" y="90" text-anchor="middle" font-family="Arial" font-size="0">${escapeHtml(initials)}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function connectAvatarFallbacks(container, people) {
  container.querySelectorAll("img[data-avatar-index]").forEach(image => {
    const person = people[Number(image.dataset.avatarIndex)];
    image.addEventListener("error", () => {
      image.src = getAvatarFallback(person);
    }, { once: true });
  });
}

function renderDrawSlots(people = [], reveal = false, revealedCount = reveal ? people.length : 0) {
  if (!people.length && !spinning) {
    const result = latestResult();
    if (result.length) {
      elements.displayLabel.textContent = t("congratulations", { count: result.length, prize: translatedPrizeName(result[0].prizeName) });
      return renderDrawSlots(result, true);
    }
    elements.displayLabel.textContent = t("luckyAvatar");
  }
  const idle = !people.length;
  if (idle) people = getRemainingEmployees().slice(0, getDrawCount());
  if (!people.length) {
    elements.drawSlots.className = "draw-slots is-idle";
    elements.drawSlots.innerHTML = `<div class="draw-placeholder"><strong>${t("noEmployees")}</strong></div>`;
    return;
  }
  elements.drawSlots.className = `draw-slots ${reveal ? "is-revealed" : idle ? "is-ready" : "is-spinning"}`;
  elements.drawSlots.style.setProperty("--slot-count", Math.min(people.length, 5));
  elements.drawSlots.innerHTML = people.map((person, index) => {
    const isRevealed = reveal || index < revealedCount;
    return `<article class="draw-person ${isRevealed ? "is-locked" : "is-cycling"}">
    <img data-avatar-index="${index}" src="${escapeHtml(getAvatarUrl(person))}" alt="${escapeHtml(person.code)}" />
    <div class="draw-person-info">${isRevealed ? `<strong>${escapeHtml(person.code)}</strong><span>${escapeHtml(person.name || t("unknownName"))}</span>` : `<span>${idle ? t("ready") : t("spinning")}</span>`}</div>
  </article>`;
  }).join("");
  connectAvatarFallbacks(elements.drawSlots, people);
}

function updateCyclingSlots(people, revealedCount) {
  const cards = [...elements.drawSlots.querySelectorAll(".draw-person")];
  people.forEach((person, index) => {
    if (index < revealedCount || !cards[index]) return;
    const image = cards[index].querySelector("img");
    image.dataset.avatarIndex = index;
    image.alt = person.code;
    image.onerror = () => { image.onerror = null; image.src = getAvatarFallback(person); };
    image.src = getAvatarUrl(person);
  });
}

function lockWinnerSlots(winners, previousCount, revealedCount) {
  const cards = [...elements.drawSlots.querySelectorAll(".draw-person")];
  for (let index = previousCount; index < revealedCount; index += 1) {
    const person = winners[index];
    const card = cards[index];
    if (!person || !card) continue;
    const image = card.querySelector("img");
    image.onerror = () => { image.onerror = null; image.src = getAvatarFallback(person); };
    image.src = getAvatarUrl(person);
    image.alt = person.code;
    card.querySelector(".draw-person-info").innerHTML = `<strong>${escapeHtml(person.code)}</strong><span>${escapeHtml(person.name || t("unknownName"))}</span>`;
    card.classList.remove("is-cycling");
    card.classList.add("is-locked");
  }
}

function getDrawCount() {
  const prize = chooseAvailablePrize();
  if (!prize) return 0;
  return Math.min(clampBatchSize(prize.drawQuantity), Math.max(0, prize.quantity - getPrizeDrawCount(prize.id)), getRemainingEmployees().length);
}

function clampBatchSize(value) { return Math.min(10, Math.max(1, Number.parseInt(value, 10) || 1)); }

function normalizeDrawSeconds(value) {
  const seconds = Number(value);
  return Number.isFinite(seconds * 10000) && seconds >= .1 ? seconds : 2;
}

const avatarLoads = new Map();
function preloadAvatars(people) {
  return Promise.all(people.map(person => {
    const url = getAvatarUrl(person);
    if (!avatarLoads.has(url)) avatarLoads.set(url, new Promise(resolve => {
      const image = new Image();
      image.onload = image.onerror = resolve;
      image.src = url;
    }));
    return avatarLoads.get(url);
  }));
}

function getRemainingEmployees() {
  const wonCodes = new Set(state.winners.map(w => w.code.toLocaleUpperCase("vi")));
  return state.employees.filter(person => !wonCodes.has(person.code.toLocaleUpperCase("vi")));
}

function getPrizeDrawCount(prizeId) { return state.winners.filter(w => w.prizeId === prizeId).length; }
function getSelectedPrize() { return state.prizes.find(p => p.id === state.selectedPrizeId) || state.prizes[0]; }
function getTotalSlots() { return state.prizes.reduce((sum, p) => sum + Number(p.quantity || 0), 0); }

function chooseAvailablePrize() {
  const current = getSelectedPrize();
  if (current && getPrizeDrawCount(current.id) < current.quantity) return current;
  return state.prizes.find(p => getPrizeDrawCount(p.id) < p.quantity) || current;
}

function render() {
  if (!state.selectedPrizeId || !state.prizes.some(p => p.id === state.selectedPrizeId)) state.selectedPrizeId = state.prizes[0]?.id || null;
  const currentPrize = getSelectedPrize();
  if (currentPrize && getPrizeDrawCount(currentPrize.id) >= currentPrize.quantity) {
    state.selectedPrizeId = state.prizes.find(p => getPrizeDrawCount(p.id) < p.quantity)?.id || currentPrize.id;
  }
  const selectedBefore = state.selectedPrizeId;
  elements.prizeSelect.innerHTML = state.prizes.map(prize => {
    const used = getPrizeDrawCount(prize.id);
    return `<option value="${escapeHtml(prize.id)}">${escapeHtml(translatedPrizeName(prize.name))} · ${used}/${prize.quantity}</option>`;
  }).join("");
  elements.prizeSelect.value = selectedBefore || "";

  const remaining = getRemainingEmployees();
  const activePrize = chooseAvailablePrize();
  const allPrizesComplete = state.prizes.length > 0 && state.prizes.every(p => getPrizeDrawCount(p.id) >= p.quantity);
  const result = latestResult();
  const title = spinningPrize
    ? t("spinningTitle", { prize: translatedPrizeName(spinningPrize.name) })
    : result.length ? t("resultTitle", { prize: translatedPrizeName(result[0].prizeName) }) : "";
  $("#drawControls").hidden = Boolean(title) || allPrizesComplete;
  $("#drawComplete").hidden = !title && !allPrizesComplete;
  const displayedPrize = spinningPrize || state.prizes.find(p => p.id === result[0]?.prizeId);
  $("#drawComplete").textContent = displayedPrize && title
    ? `${title} · ${getPrizeDrawCount(displayedPrize.id)}/${displayedPrize.quantity}`
    : title || t("allDrawn");
  elements.batchSize.textContent = t("turnCount", { count: clampBatchSize(activePrize?.drawQuantity) });
  elements.prizeSelect.disabled = spinning || !cloudLoaded;
  $("#settingsBtn").disabled = spinning || !cloudLoaded || !operator;
  elements.remainingCount.textContent = remaining.length;
  elements.totalEmployees.textContent = state.employees.length;
  elements.totalWinners.textContent = state.winners.length;
  elements.totalPrizes.textContent = getTotalSlots();
  const progress = getTotalSlots() ? Math.min(100, Math.round((state.winners.length / getTotalSlots()) * 100)) : 0;
  elements.progressLabel.textContent = `${progress}%`;
  elements.progressBar.style.width = `${progress}%`;
  elements.undoBtn.disabled = !state.winners.length || spinning || !cloudLoaded || !operator;
  elements.clearResultsBtn.disabled = !state.winners.length || spinning || !cloudLoaded || !operator;
  elements.drawBtn.disabled = spinning || !cloudLoaded || !cloudEvent?.program || !remaining.length || !state.prizes.length || allPrizesComplete || !activePrize;
  elements.drawBtn.querySelector("span:nth-of-type(2)").textContent = allPrizesComplete ? t("allDrawn")
    : activePrize ? t("drawPrize", { prize: translatedPrizeName(activePrize.name) }).toLocaleUpperCase(currentLanguage) : t("drawNow");

  elements.winnerList.innerHTML = state.winners.slice().reverse().map((winner, reverseIndex) => {
    const index = state.winners.length - reverseIndex;
    return `<div class="winner-item">
      <div class="winner-rank">${index}</div>
      <img class="winner-avatar" data-winner-code="${escapeHtml(winner.code)}" src="${escapeHtml(getAvatarUrl(winner))}" alt="" />
      <div class="winner-info"><strong>${escapeHtml(winner.code)}</strong><span>${escapeHtml(winner.name || t("noName"))}</span></div>
      <span class="winner-prize">${escapeHtml(translatedPrizeName(winner.prizeName))}</span>
    </div>`;
  }).join("");
  elements.winnerList.querySelectorAll(".winner-avatar").forEach(image => {
    const person = state.winners.find(winner => winner.code === image.dataset.winnerCode);
    image.addEventListener("error", () => { image.src = getAvatarFallback(person); }, { once: true });
  });
  elements.emptyWinners.hidden = state.winners.length > 0;
  elements.winnerList.hidden = state.winners.length === 0;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#039;", '"': "&quot;" }[char]));
}

function openSettings() {
  if (spinning || !cloudLoaded) return;
  settingsRevision = cloudEvent.revision;
  elements.employeeInput.value = state.employees.map(p => p.name ? `${p.code}, ${p.name}` : p.code).join("\n");
  renderPrizeEditor(state.prizes);
  updateEmployeeDraftCount();
  updatePortraitFolderStatus();
  elements.settingsDialog.showModal();
}

function renderPrizeEditor(prizes) {
  elements.prizeEditor.innerHTML = prizes.map((prize, index) => `<div class="prize-row" data-id="${escapeHtml(prize.id)}">
    <span class="prize-position" title="Thứ tự quay">${index + 1}</span>
    <label class="prize-field prize-name-field"><span>${t("prizeName")}</span><input class="prize-name" value="${escapeHtml(translatedPrizeName(prize.name))}" aria-label="${t("prizeName")}" placeholder="${t("prizeName")}" /></label>
    <label class="prize-field"><span>${t("totalSlots")}</span><input class="prize-quantity" type="number" value="${prize.quantity}" min="1" max="999" aria-label="${t("totalSlots")}" /></label>
    <label class="prize-field"><span>${t("peoplePerTurn")}</span><input class="prize-draw-quantity" type="number" value="${prize.drawQuantity || 1}" min="1" max="10" aria-label="${t("peoplePerTurn")}" /></label>
    <label class="prize-field"><span>${t("secondsPerPerson")}</span><input class="prize-draw-seconds" type="number" value="${normalizeDrawSeconds(prize.drawSeconds)}" min="0.1" step="any" required aria-label="${t("secondsPerPerson")}" /></label>
    <div class="prize-order-actions">
      <button class="move-prize move-up" type="button" aria-label="${t("moveUp")}" title="${t("moveUp")}">↑</button>
      <button class="move-prize move-down" type="button" aria-label="${t("moveDown")}" title="${t("moveDown")}">↓</button>
    </div>
    <button class="remove-prize" type="button" aria-label="${t("deletePrize")}">×</button>
  </div>`).join("");
  refreshPrizeOrderControls();
}

function refreshPrizeOrderControls() {
  const rows = [...elements.prizeEditor.querySelectorAll(".prize-row")];
  rows.forEach((row, index) => {
    row.querySelector(".prize-position").textContent = index + 1;
    row.querySelector(".move-up").disabled = index === 0;
    row.querySelector(".move-down").disabled = index === rows.length - 1;
  });
}

function collectDraftPrizes() {
  return [...elements.prizeEditor.querySelectorAll(".prize-row")].map(row => ({
    id: row.dataset.id,
    name: row.querySelector(".prize-name").value.trim(),
    quantity: Math.max(1, Number.parseInt(row.querySelector(".prize-quantity").value, 10) || 1),
    drawQuantity: clampBatchSize(row.querySelector(".prize-draw-quantity").value),
    drawSeconds: normalizeDrawSeconds(row.querySelector(".prize-draw-seconds").value)
  })).map(prize => ({
    ...prize,
    drawQuantity: Math.min(prize.quantity, prize.drawQuantity)
  })).filter(p => p.name);
}

function updateEmployeeDraftCount() {
  elements.employeeDraftCount.textContent = t("validCodes", { count: normalizeEmployees(elements.employeeInput.value).length });
}

function updatePortraitFolderStatus() {
  if (!localPortraitUrls.size) {
    elements.portraitFolderStatus.textContent = t("noImageFolder");
    return;
  }
  const codes = new Set(normalizeEmployees(elements.employeeInput.value).map(person => person.code.toLocaleUpperCase("vi")));
  const matched = [...localPortraitUrls.keys()].filter(code => codes.has(code)).length;
  elements.portraitFolderStatus.textContent = t("imageFolderSelected", {
    folder: localPortraitFolderName,
    count: localPortraitUrls.size,
    matched
  });
}

async function spin() {
  if (spinning || !cloudEvent?.program) return;
  const remaining = getRemainingEmployees();
  const prize = chooseAvailablePrize();
  if (!remaining.length || !prize || getPrizeDrawCount(prize.id) >= prize.quantity) return;
  const batchId = createId();
  const wonAt = new Date().toISOString();
  spinning = true;
  spinningPrize = prize;
  render();
  let savedEvent;
  try {
    savedEvent = await CloudStore.draw(prize.id, batchId, wonAt, secureRandomIndex);
  } catch (error) {
    spinning = false; spinningPrize = null; pendingCloudEvent = null;
    elements.drawDisplay.classList.remove("spinning");
    render(); showToast(error.message || t("conflict")); return;
  }
  const winners = savedEvent.program.winners.filter(person => person.batchId === batchId);
  const drawCount = winners.length;
  drawAudio.start();
  elements.drawBtn.disabled = true;
  elements.undoBtn.disabled = true;
  elements.drawDisplay.classList.add("spinning");
  elements.displayLabel.textContent = t("choosing", { count: drawCount });
  renderDrawSlots(remaining.slice(0, drawCount));
  preloadAvatars(remaining);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealInterval = normalizeDrawSeconds(prize.drawSeconds) * 1000;
  const duration = drawCount * revealInterval + (reducedMotion ? 100 : 650);
  const start = performance.now();
  let lastSwap = 0;
  let lastRevealedCount = 0;
  let previews = Array.from({ length: drawCount }, () => remaining[secureRandomIndex(remaining.length)]);

  await new Promise(resolve => {
    function frame(now) {
      const elapsed = now - start;
      const interval = reducedMotion ? Infinity : 45 + Math.pow(elapsed / duration, 3) * 270;
      const revealedCount = Math.min(drawCount, Math.floor(elapsed / revealInterval));
      const revealChanged = revealedCount !== lastRevealedCount;
      if (now - lastSwap > interval || revealChanged) {
        previews = previews.map((preview, index) => index < revealedCount
          ? winners[index]
          : remaining[secureRandomIndex(remaining.length)]);
        if (revealChanged) lockWinnerSlots(winners, lastRevealedCount, revealedCount);
        updateCyclingSlots(previews, revealedCount);
        elements.displayLabel.textContent = revealedCount === drawCount
          ? t("chosenEnough", { count: drawCount })
          : revealedCount
          ? ""
          : t("choosing", { count: drawCount });
        drawAudio.tick();
        lastSwap = now;
        lastRevealedCount = revealedCount;
      }
      if (elapsed < duration) requestAnimationFrame(frame); else resolve();
    }
    requestAnimationFrame(frame);
  });

  elements.drawDisplay.classList.remove("spinning");
  spinning = false;
  spinningPrize = null;
  acceptCloudEvent(pendingCloudEvent?.revision >= savedEvent.revision ? pendingCloudEvent : savedEvent, false);
  pendingCloudEvent = null;
  elements.displayLabel.textContent = t("congratulations", { count: drawCount, prize: translatedPrizeName(prize.name).toLocaleUpperCase(currentLanguage === "zh" ? "zh-CN" : "vi") });
  drawAudio.win();
  launchConfetti();
}

function launchConfetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const canvas = elements.confetti;
  const ctx = canvas.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  canvas.style.width = `${innerWidth}px`; canvas.style.height = `${innerHeight}px`;
  ctx.scale(dpr, dpr);
  const colors = ["#ffd447", "#f44367", "#ff8ba2", "#fff4c2", "#36d6b7", "#ff9f1c"];
  const particles = [];
  const confetti = Array.from({ length: 90 }, () => ({
    x: innerWidth * (.25 + Math.random() * .5), y: innerHeight * .33,
    vx: (Math.random() - .5) * 12, vy: -5 - Math.random() * 10,
    size: 4 + Math.random() * 7, color: colors[Math.floor(Math.random() * colors.length)],
    rotation: Math.random() * Math.PI, vr: (Math.random() - .5) * .24
  }));

  function burst(x, y, color) {
    for (let i = 0; i < 72; i += 1) {
      const angle = (Math.PI * 2 * i) / 72 + Math.random() * .08;
      const speed = 2.5 + Math.random() * 6.5;
      particles.push({
        x, y, previousX: x, previousY: y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        color, life: 1, decay: .011 + Math.random() * .009,
        size: 1.2 + Math.random() * 1.8
      });
    }
  }

  burst(innerWidth * .2, innerHeight * .3, colors[0]);
  burst(innerWidth * .8, innerHeight * .26, colors[2]);
  let frame = 0;
  function animate() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (frame === 26) burst(innerWidth * .5, innerHeight * .18, colors[4]);
    if (frame === 54) {
      burst(innerWidth * .32, innerHeight * .22, colors[5]);
      burst(innerWidth * .69, innerHeight * .34, colors[1]);
    }

    ctx.globalCompositeOperation = "lighter";
    particles.forEach(p => {
      p.previousX = p.x; p.previousY = p.y;
      p.x += p.vx; p.vy += .045; p.y += p.vy; p.vx *= .986; p.life -= p.decay;
      if (p.life <= 0) return;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.strokeStyle = p.color; ctx.lineWidth = p.size * p.life;
      ctx.beginPath(); ctx.moveTo(p.previousX, p.previousY); ctx.lineTo(p.x, p.y); ctx.stroke();
    });
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    confetti.forEach(p => {
      p.x += p.vx; p.vy += .28; p.y += p.vy; p.rotation += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation); ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .65); ctx.restore();
    });
    frame += 1;
    if (frame < 190) requestAnimationFrame(animate);
    else { ctx.globalAlpha = 1; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  animate();
}

function showToast(message) {
  clearTimeout(toastTimer); elements.toast.textContent = message; elements.toast.classList.add("visible");
  toastTimer = setTimeout(() => elements.toast.classList.remove("visible"), 2500);
}

function exportCsv() {
  if (!state.winners.length) return showToast(t("noExport"));
  const rows = [[t("csvIndex"), t("csvCode"), t("csvName"), t("csvPrize"), t("csvTime")], ...state.winners.map((w, i) => [i + 1, w.code, w.name, translatedPrizeName(w.prizeName), new Date(w.wonAt).toLocaleString(currentLanguage === "zh" ? "zh-CN" : "vi-VN")])];
  const csv = "\uFEFF" + rows.map(row => row.map(cell => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  const link = document.createElement("a"); link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  link.download = `${t("exportFile")}-${new Date().toISOString().slice(0, 10)}.csv`; link.click(); URL.revokeObjectURL(link.href);
}

$("#settingsBtn").addEventListener("click", openSettings);
$("#languageBtn").addEventListener("click", () => {
  currentLanguage = currentLanguage === "vi" ? "zh" : "vi";
  localStorage.setItem(LANGUAGE_KEY, currentLanguage);
  applyLanguage();
});
$("#fullscreenBtn").addEventListener("click", () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
elements.prizeSelect.addEventListener("change", event => {
  if (spinning) return;
  state.selectedPrizeId = event.target.value;
  render(); renderDrawSlots(); elements.displayLabel.textContent = t("luckyAvatar");
});
elements.drawBtn.addEventListener("click", spin);
$("#exportBtn").addEventListener("click", exportCsv);
elements.employeeInput.addEventListener("input", () => { updateEmployeeDraftCount(); updatePortraitFolderStatus(); });
$("#loadSampleBtn").addEventListener("click", () => { elements.employeeInput.value = sampleEmployees.map(p => `${p.code}, ${p.name}`).join("\n"); updateEmployeeDraftCount(); updatePortraitFolderStatus(); });
$("#addPrizeBtn").addEventListener("click", () => {
  const prizes = collectDraftPrizes(); prizes.push({ id: createId(), name: t("newPrize", { count: prizes.length + 1 }), quantity: 1, drawQuantity: 1, drawSeconds: 2 }); renderPrizeEditor(prizes);
});
elements.prizeEditor.addEventListener("click", event => {
  const row = event.target.closest(".prize-row");
  if (!row) return;
  if (event.target.closest(".move-up")) {
    const previous = row.previousElementSibling;
    if (previous) elements.prizeEditor.insertBefore(row, previous);
    refreshPrizeOrderControls();
    return;
  }
  if (event.target.closest(".move-down")) {
    const next = row.nextElementSibling;
    if (next) elements.prizeEditor.insertBefore(next, row);
    refreshPrizeOrderControls();
    return;
  }
  const button = event.target.closest(".remove-prize");
  if (!button) return;
  if (elements.prizeEditor.children.length <= 1) return showToast(t("needPrize"));
  row.remove();
  refreshPrizeOrderControls();
});
elements.fileInput.addEventListener("change", async event => {
  const file = event.target.files[0]; if (!file) return;
  elements.employeeInput.value = await file.text(); updateEmployeeDraftCount(); updatePortraitFolderStatus(); event.target.value = "";
});
elements.portraitFolderInput.addEventListener("change", event => {
  const files = [...event.target.files].filter(file => file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(file.name));
  localPortraitUrls.forEach(url => URL.revokeObjectURL(url));
  localPortraitUrls = new Map();
  localPortraitFolderName = files[0]?.webkitRelativePath?.split("/")[0] || "";
  files.forEach(file => {
    const code = file.name.replace(/\.[^.]+$/, "").trim().toLocaleUpperCase("vi");
    if (code) localPortraitUrls.set(code, URL.createObjectURL(file));
  });
  event.target.value = "";
  updatePortraitFolderStatus();
  render();
  renderDrawSlots();
  preloadAvatars(state.employees);
});
window.addEventListener("pagehide", () => localPortraitUrls.forEach(url => URL.revokeObjectURL(url)));
elements.settingsForm.addEventListener("submit", async event => {
  if (event.submitter?.value !== "default") return;
  event.preventDefault();
  const employees = normalizeEmployees(elements.employeeInput.value);
  const prizes = collectDraftPrizes();
  if (!employees.length) return showToast(t("needEmployee"));
  if (!prizes.length) return showToast(t("needPrize"));
  const employeeCodes = new Set(employees.map(p => p.code.toLocaleUpperCase("vi")));
  const compatibleWinners = state.winners.filter(w => employeeCodes.has(w.code.toLocaleUpperCase("vi")) && prizes.some(p => p.id === w.prizeId));
  if (compatibleWinners.length !== state.winners.length && !confirm(t("incompatibleConfirm"))) return;
  try {
    const saved = await CloudStore.mutateProgram(program => {
      program.employees = employees; program.prizes = prizes; program.winners = compatibleWinners;
      program.selectedPrizeId = prizes.find(prize => compatibleWinners.filter(winner => winner.prizeId === prize.id).length < prize.quantity)?.id || prizes[0].id;
      return program;
    });
    acceptCloudEvent(saved);
    elements.settingsDialog.close(); renderDrawSlots();
    preloadAvatars(state.employees); showToast(t("saved"));
  } catch (error) { showToast(error.message || t("conflict")); }
});
$("#resetBtn").addEventListener("click", async () => {
  if (!confirm(t("resetConfirm"))) return;
  try {
    const saved = await CloudStore.mutateProgram(() => structuredClone(defaultState));
    acceptCloudEvent(saved); elements.settingsDialog.close();
    elements.displayLabel.textContent = t("luckyAvatar");
    renderDrawSlots(); showToast(t("restored"));
  } catch (error) { showToast(error.message || t("conflict")); }
});
elements.undoBtn.addEventListener("click", async () => {
  if (spinning || !state.winners.length) return;
  try {
    const before = state.winners.length;
    const saved = await CloudStore.mutateProgram(program => {
      const latest = program.winners.at(-1);
      if (!latest) throw Error(t("conflict"));
      program.winners = latest.batchId ? program.winners.filter(winner => winner.batchId !== latest.batchId) : program.winners.slice(0, -1);
      return program;
    });
    acceptCloudEvent(saved);
    elements.displayLabel.textContent = t("luckyAvatar"); renderDrawSlots();
    showToast(t("undone", { count: before - state.winners.length }));
  } catch (error) { showToast(error.message || t("conflict")); }
});
elements.clearResultsBtn.addEventListener("click", async () => {
  if (spinning) return;
  if (!state.winners.length) return;
  if (!confirm(t("clearConfirm"))) return;
  try {
    const saved = await CloudStore.mutateProgram(program => {
      program.winners = []; program.selectedPrizeId = program.prizes[0]?.id || null;
      return program;
    });
    acceptCloudEvent(saved);
    elements.displayLabel.textContent = t("luckyAvatar"); renderDrawSlots();
    showToast(t("cleared"));
  } catch (error) { showToast(error.message || t("conflict")); }
});
document.addEventListener("keydown", event => {
  if (event.code === "Space" && !event.repeat && !document.querySelector("dialog[open]") && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) { event.preventDefault(); spin(); }
});

function acceptCloudEvent(event, refreshSlots = true) {
  if (!event?.program) return;
  cloudEvent = event;
  state = structuredClone(event.program);
  cloudLoaded = true;
  if (operator) saveState();
  render();
  if (refreshSlots && !spinning) renderDrawSlots();
}

const cloudStatus = $("#cloudStatus");
CloudStore.onAuth((_user, authorized) => {
  operator = authorized;
  cloudStatus.textContent = cloudLoaded ? "" : t("loadingCloud");
  render();
});
CloudStore.onPublishedPhotos(async versions => {
  const refresh = Object.keys(versions).filter(key => versions[key] !== approvedPhotoVersions[key] || !approvedAvatars.has(key));
  approvedPhotoVersions = versions;
  for (const key of approvedAvatars.keys()) {
    if (!versions[key]) approvedAvatars.delete(key);
  }
  await Promise.allSettled(refresh.map(async key => {
    const photo = await CloudStore.getApprovedPhoto(decodeURIComponent(key));
    if (approvedPhotoVersions[key] === versions[key] && photo) approvedAvatars.set(key, photo);
  }));
  if (cloudLoaded && !spinning) { render(); renderDrawSlots(); }
});
CloudStore.onEvent(async event => {
  if (spinning) { pendingCloudEvent = event; return; }
  if (!event?.program) {
    cloudLoaded = false; render();
    cloudStatus.textContent = operator ? t("loadingCloud") : t("setupNeeded");
    if (operator && !bootstrapping) {
      bootstrapping = true;
      try {
        acceptCloudEvent(await CloudStore.ensureInitialized(legacyState));
        cloudStatus.textContent = "";
      }
      catch (error) { cloudStatus.textContent = error.message; }
      finally { bootstrapping = false; }
    }
    return;
  }
  acceptCloudEvent(event);
  if (elements.settingsDialog.open && settingsRevision !== event.revision) showToast(t("conflict"));
  cloudStatus.textContent = "";
});
CloudStore.onError(error => {
  cloudLoaded = false; render();
  cloudStatus.textContent = `${t("cloudError")}: ${error.message}`;
});

initFallingBlossoms();
applyLanguage();
renderDrawSlots();
render();
preloadAvatars(state.employees);
