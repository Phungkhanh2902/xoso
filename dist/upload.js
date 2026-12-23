"use strict";
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const employeeSelect = $("#employee");
const fileInput = $("#photo");
const cropEditor = $("#cropEditor");
const cropPreview = $("#cropPreview");
const cropZoom = $("#cropZoom");
let crop = null;
let drag = null;
let loadingPhoto = 0;
let submitting = false;
let currentUser = null;
let reviewItems = [];
let directory = [];
let approvedPhotos = {};
let adminBusy = false;

function setStatus(selector, message, error = false) {
  const node = $(selector); node.textContent = message; node.classList.toggle("error", error);
}
function updateSubmit() {
  $("#submitPhoto").disabled = submitting || !crop || !employeeSelect.value || Boolean(currentUser && !currentUser.isAnonymous && !CloudStore.isOperator());
}

function loadEmployees(program) {
  const current = employeeSelect.value;
  const people = program?.employees || [];
  const placeholder = people.length ? "Chọn nhân viên" : "Chưa có danh sách nhân viên";
  employeeSelect.replaceChildren(new Option(placeholder, ""), ...people.map(person =>
    new Option(person.name ? `${person.code} · ${person.name}` : person.code, person.code)));
  if (people.some(person => person.code === current)) employeeSelect.value = current;
  updateSubmit();
}

function cropBounds() {
  const { bitmap, zoom } = crop;
  const side = Math.min(bitmap.width, bitmap.height) / zoom;
  return {
    side,
    x: Math.max(0, Math.min(crop.x - side / 2, bitmap.width - side)),
    y: Math.max(0, Math.min(crop.y - side / 2, bitmap.height - side))
  };
}

function drawCrop(canvas) {
  const { x, y, side } = cropBounds();
  const context = canvas.getContext("2d", { alpha: false });
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(crop.bitmap, x, y, side, side, 0, 0, canvas.width, canvas.height);
}

function moveCrop(dx, dy) {
  const { side } = cropBounds();
  crop.x += dx * side;
  crop.y += dy * side;
  constrainCrop();
}

function constrainCrop() {
  const { x, y, side } = cropBounds();
  crop.x = x + side / 2;
  crop.y = y + side / 2;
  drawCrop(cropPreview);
}

function resetCrop() {
  cropZoom.value = "1";
  crop.zoom = 1;
  crop.x = crop.bitmap.width / 2;
  crop.y = crop.bitmap.height / 2;
  drawCrop(cropPreview);
}

function clearCrop() {
  drag = null;
  crop?.bitmap.close();
  crop = null;
  cropEditor.hidden = true;
  updateSubmit();
}

async function compressCrop() {
  const canvas = document.createElement("canvas");
  let size = Math.min(cropPreview.width, Math.max(1, Math.round(cropBounds().side)));
  for (let attempt = 0; attempt < 6; attempt++) {
    canvas.width = canvas.height = size;
    drawCrop(canvas);
    for (const quality of [.86, .76, .66, .56, .46, .36]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
      if (blob?.type === "image/jpeg" && blob.size <= 75 * 1024) return blob;
    }
    size = Math.max(1, Math.round(size * .78));
  }
  throw Error("Không thể nén ảnh. Hãy chọn ảnh khác.");
}

fileInput.addEventListener("change", async () => {
  const request = ++loadingPhoto;
  clearCrop();
  const file = fileInput.files?.[0];
  setStatus("#uploadStatus", "");
  if (!file) return;
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    setStatus("#uploadStatus", "Vui lòng chọn ảnh JPG, PNG hoặc WebP.", true);
    return;
  }
  setStatus("#uploadStatus", "Đang mở ảnh…");
  try {
    const bitmap = await createImageBitmap(file);
    if (request !== loadingPhoto) { bitmap.close(); return; }
    crop = { bitmap };
    resetCrop();
    cropEditor.hidden = false;
    setStatus("#uploadStatus", "");
    updateSubmit();
  } catch {
    if (request === loadingPhoto) {
      clearCrop();
      setStatus("#uploadStatus", "Không thể mở ảnh. Hãy chọn ảnh khác.", true);
    }
  }
});

cropZoom.addEventListener("input", () => {
  if (!crop || submitting) return;
  crop.zoom = Number(cropZoom.value);
  constrainCrop();
});
$("#resetCrop").addEventListener("click", () => {
  if (crop && !submitting) resetCrop();
});
cropPreview.addEventListener("pointerdown", event => {
  if (!crop || submitting || drag || event.button !== 0) return;
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
  cropPreview.setPointerCapture(event.pointerId);
});
cropPreview.addEventListener("pointermove", event => {
  if (!crop || submitting || drag?.id !== event.pointerId) return;
  const size = cropPreview.getBoundingClientRect().width;
  if (!size) return;
  moveCrop((drag.x - event.clientX) / size, (drag.y - event.clientY) / size);
  drag.x = event.clientX;
  drag.y = event.clientY;
});
cropPreview.addEventListener("lostpointercapture", event => {
  if (drag?.id === event.pointerId) drag = null;
});
cropPreview.addEventListener("keydown", event => {
  if (!crop || submitting) return;
  const direction = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
  if (!direction) return;
  event.preventDefault();
  const step = event.shiftKey ? .1 : .025;
  moveCrop(direction[0] * step, direction[1] * step);
});
employeeSelect.addEventListener("change", updateSubmit);
$("#uploadForm").addEventListener("submit", async event => {
  event.preventDefault();
  const button = $("#submitPhoto");
  if (button.disabled) return;
  submitting = true;
  drag = null;
  const code = employeeSelect.value;
  const manual = CloudStore.isOperator();
  const controls = [employeeSelect, fileInput, cropZoom, $("#resetCrop")];
  controls.forEach(control => { control.disabled = true; });
  updateSubmit();
  button.textContent = "Đang gửi ảnh…";
  setStatus("#uploadStatus", "");
  try {
    const blob = await compressCrop();
    const photo = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error("Không đọc được ảnh."));
      reader.readAsDataURL(blob);
    });
    if (manual) await CloudStore.setEmployeePhoto(code, photo);
    else await CloudStore.submitPhoto(code, photo);
    setStatus("#uploadStatus", manual ? `Đã lưu ảnh cho ${code}.` : "Đã gửi ảnh. Ảnh sẽ được sử dụng sau khi quản trị viên phê duyệt.");
    $("#uploadForm").reset();
    clearCrop();
  } catch (error) {
    setStatus("#uploadStatus", error.message || "Không thể gửi ảnh. Vui lòng thử lại.", true);
  } finally {
    submitting = false;
    controls.forEach(control => { control.disabled = false; });
    button.textContent = CloudStore.isOperator() ? "Lưu ảnh trực tiếp" : "Gửi ảnh chờ duyệt";
    updateSubmit();
  }
});
function renderDirectory() {
  const query = $("#employeeSearch").value.trim().toLocaleLowerCase("vi");
  const filter = $("#photoFilter").value;
  const entries = directory.map(person => {
    const key = CloudStore.photoCodeKey(person.code);
    const approved = approvedPhotos[key];
    const pending = reviewItems.filter(item => CloudStore.photoCodeKey(item.itemCode) === key);
    return { person, approved, pending };
  });
  const approvedCount = entries.filter(entry => entry.approved).length;
  const pendingCount = entries.filter(entry => entry.pending.length).length;
  const missingCount = entries.filter(entry => !entry.approved && !entry.pending.length).length;
  $("#employeeStats").innerHTML = [
    ["Nhân viên", entries.length], ["Đã có ảnh", approvedCount],
    ["Chờ duyệt", pendingCount], ["Chưa có ảnh", missingCount]
  ].map(([label, count]) => `<div><strong>${count}</strong><span>${label}</span></div>`).join("");
  const matches = entries.filter(({ person, approved, pending }) =>
    `${person.code} ${person.name || ""}`.toLocaleLowerCase("vi").includes(query) &&
    (filter === "all" || (filter === "approved" && approved) ||
      (filter === "pending" && pending.length) || (filter === "missing" && !approved && !pending.length)));
  $("#employeeDirectory").innerHTML = matches.map(({ person, approved, pending }) => {
    const code = escapeHtml(person.code);
    const photo = approved || pending[0]?.photo;
    return `<article class="employee-row">
      ${photo ? `<img loading="lazy" src="${escapeHtml(photo)}" alt="Ảnh ${code}">` : '<div class="photo-placeholder">Chưa có ảnh</div>'}
      <div><strong>${code}</strong><div>${escapeHtml(person.name || "")}</div>
        <div class="badges">${approved ? '<span class="badge approved">Đã có ảnh</span>' : ""}
        ${pending.length ? `<span class="badge pending">${pending.length} ảnh chờ duyệt</span>` : ""}
        ${!photo ? '<span class="badge missing">Chưa có ảnh</span>' : ""}</div>
      </div>
      <div class="actions employee-actions">
        <button class="secondary" type="button" data-action="photo" data-code="${code}">${approved ? "Thay ảnh" : "Thêm ảnh"}</button>
        ${approved ? `<button class="reject" type="button" data-action="delete-photo" data-code="${code}">Xóa ảnh</button>` : ""}
        <button class="reject" type="button" data-action="delete-employee" data-code="${code}">Xóa NV</button>
      </div>
    </article>`;
  }).join("") || "<p>Không tìm thấy nhân viên phù hợp.</p>";
  updateAdminControls();
}
function renderQueue() {
  $("#reviewQueue").innerHTML = reviewItems.map(item => {
    const person = directory.find(person => person.code === item.itemCode);
    return `<article class="submission"><img loading="lazy" src="${escapeHtml(item.photo)}" alt="Ảnh ${escapeHtml(item.itemCode)}"><div><strong>${escapeHtml(item.itemCode)} · ${escapeHtml(person?.name || "")}</strong><p>Gửi lúc ${escapeHtml(new Date(item.createdAt).toLocaleString("vi-VN"))}</p><div class="actions"><button class="approve" type="button" data-review="approve" data-id="${escapeHtml(item.id)}">Duyệt ảnh</button><button class="reject" type="button" data-review="reject" data-id="${escapeHtml(item.id)}">Từ chối</button></div></div></article>`;
  }).join("") || "<p>Hiện không có ảnh chờ duyệt.</p>";
  updateAdminControls();
}
function updateAdminControls() {
  $("#adminPanel").querySelectorAll("button").forEach(button => { button.disabled = adminBusy; });
}
async function runAdminAction(action, message) {
  if (adminBusy || !CloudStore.isOperator()) return;
  adminBusy = true;
  updateAdminControls();
  try {
    const result = await action();
    if (CloudStore.isOperator()) setStatus("#adminStatus", typeof message === "function" ? message(result) : message);
  } catch (error) {
    if (CloudStore.isOperator()) setStatus("#adminStatus", error.message || "Không thể lưu thay đổi.", true);
  } finally {
    adminBusy = false;
    updateAdminControls();
  }
}

function createEmployeeBackup(data, exportedAt) {
  const files = {};
  const photoPaths = new Set();
  const employees = Object.values(data.employees).filter(Boolean);
  const photos = data.photos || {};
  const approved = {};
  const pending = {};
  const encoder = new TextEncoder();

  function addPhoto(folder, preferredName, photo) {
    const match = /^data:image\/(jpeg|png|webp|gif);base64,([A-Za-z0-9+/=]+)$/.exec(photo);
    if (!match) throw Error(`Không thể đọc ảnh của ${preferredName}.`);
    const extension = match[1] === "jpeg" ? "jpg" : match[1];
    let name = String(preferredName).replace(/[<>:"/\\|?*\x00-\x1f]/g, "_").replace(/[. ]+$/g, "") || "anh";
    if (encoder.encode(name).length > 220) name = Array.from(name).slice(0, 55).join("");
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(name)) name = "_" + name;
    let path = `${folder}/${name}.${extension}`;
    let suffix = 2;
    while (photoPaths.has(path.toLocaleLowerCase("vi"))) {
      path = `${folder}/${name}-${suffix++}.${extension}`;
    }
    photoPaths.add(path.toLocaleLowerCase("vi"));
    files[path] = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0));
    return path;
  }

  const employeesByKey = new Map(employees.map(person => [CloudStore.photoCodeKey(person.code), person]));
  for (const [key, photo] of Object.entries(photos.approved || {})) {
    if (!photo) continue;
    const code = employeesByKey.get(key)?.code || key;
    approved[key] = addPhoto("anh-da-duyet", code, photo);
  }
  for (const [id, item] of Object.entries(photos.pending || {})) {
    if (!item) continue;
    pending[id] = {
      ...item,
      photo: addPhoto("anh-cho-duyet", `${item.itemCode}-${id}`, item.photo)
    };
  }

  function csvCell(value) {
    let text = String(value ?? "");
    if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  }
  const rows = [["Mã nhân viên", "Họ tên", "Ảnh đã duyệt"],
    ...employees.map(person => [person.code, person.name, approved[CloudStore.photoCodeKey(person.code)] || ""])];
  files["danh-sach-nhan-vien.csv"] = encoder.encode("\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n"));
  files["danh-sach-import.txt"] = encoder.encode(employees.map(person => person.name ? `${person.code}, ${person.name}` : person.code).join("\r\n"));
  files["backup.json"] = encoder.encode(JSON.stringify({
    version: 1,
    exportedAt,
    employees: data.employees,
    photos: { approved, published: photos.published || {}, pending }
  }, null, 2));
  return fflate.zipSync(files, { level: 0 });
}

$("#downloadBackup").addEventListener("click", () => {
  runAdminAction(async () => {
    setStatus("#adminStatus", "Đang tạo bản sao lưu…");
    const data = await CloudStore.getEmployeeBackup();
    const exportedAt = new Date().toISOString();
    const zip = createEmployeeBackup(data, exportedAt);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([zip], { type: "application/zip" }));
    link.download = `backup-nhan-vien-${exportedAt.replace(/[:.]/g, "-")}.zip`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }, "Đã tải bản sao lưu danh sách và ảnh.");
});

function readEmployeeBackup(bytes) {
  const files = fflate.unzipSync(bytes, {
    filter: file => file.name === "backup.json" || /^(anh-da-duyet|anh-cho-duyet)\//.test(file.name)
  });
  if (!files["backup.json"]) throw Error("File ZIP thiếu backup.json. Hãy chọn file backup tải từ trang này.");
  const manifest = JSON.parse(new TextDecoder().decode(files["backup.json"]));
  const isCollection = value => value !== null && typeof value === "object";
  if (manifest.version !== 1 || !isCollection(manifest.employees) || !isCollection(manifest.photos) ||
    !isCollection(manifest.photos.approved) || !isCollection(manifest.photos.pending)) {
    throw Error("Cấu trúc file backup không hợp lệ.");
  }

  const codes = new Set();
  const employees = Object.values(manifest.employees).filter(Boolean).map(person => {
    if (typeof person.code !== "string" || !person.code.trim() || person.code.length > 64 ||
      (person.name != null && typeof person.name !== "string") ||
      (person.avatar != null && typeof person.avatar !== "string")) {
      throw Error("Danh sách nhân viên trong backup không hợp lệ.");
    }
    const code = CloudStore.photoCodeKey(person.code);
    if (codes.has(code)) throw Error(`Mã nhân viên bị trùng trong backup: ${person.code}.`);
    codes.add(code);
    return { code: person.code, name: person.name || "", ...(person.avatar ? { avatar: person.avatar } : {}) };
  });

  function readPhoto(path, folder) {
    if (typeof path !== "string" || !path.startsWith(folder + "/") || !Object.hasOwn(files, path)) {
      throw Error(`Thiếu ảnh trong file backup: ${path}.`);
    }
    const extension = path.split(".").at(-1).toLowerCase();
    const type = { jpg: "jpeg", jpeg: "jpeg", png: "png", webp: "webp", gif: "gif" }[extension];
    const photo = files[path];
    if (!type || !photo.length) throw Error(`Ảnh không hợp lệ: ${path}.`);
    let binary = "";
    for (let offset = 0; offset < photo.length; offset += 32768) {
      binary += String.fromCharCode(...photo.subarray(offset, offset + 32768));
    }
    return `data:image/${type};base64,${btoa(binary)}`;
  }

  const approved = Object.fromEntries(Object.entries(manifest.photos.approved).map(([key, path]) => {
    if (CloudStore.photoCodeKey(decodeURIComponent(key)) !== key) throw Error("Mã ảnh đã duyệt không hợp lệ.");
    return [key, readPhoto(path, "anh-da-duyet")];
  }));
  const pending = Object.fromEntries(Object.entries(manifest.photos.pending).map(([id, item]) => {
    if (!/^[0-9A-Za-z_-]+$/.test(id) || !item || typeof item.itemCode !== "string" ||
      !item.itemCode.trim() || item.itemCode.length > 64 || typeof item.uid !== "string" ||
      !Number.isFinite(item.createdAt)) throw Error("Dữ liệu ảnh chờ duyệt không hợp lệ.");
    const photo = readPhoto(item.photo, "anh-cho-duyet");
    if (!photo.startsWith("data:image/jpeg;base64,") || photo.length > 102423) {
      throw Error(`Ảnh chờ duyệt của ${item.itemCode} không hợp lệ.`);
    }
    return [id, { itemCode: item.itemCode, uid: item.uid, createdAt: item.createdAt, photo }];
  }));
  return { employees, approved, pending };
}

$("#restoreBackup").addEventListener("click", () => $("#backupFile").click());
$("#backupFile").addEventListener("change", event => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  runAdminAction(async () => {
    setStatus("#adminStatus", "Đang đọc file backup…");
    const backup = readEmployeeBackup(new Uint8Array(await file.arrayBuffer()));
    if (!CloudStore.isOperator()) return null;
    const message = `Khôi phục ${backup.employees.length} nhân viên, ${Object.keys(backup.approved).length} ảnh đã duyệt và ${Object.keys(backup.pending).length} ảnh chờ duyệt?\n\nDanh sách sẽ được ghép theo mã nhân viên. Họ tên và ảnh có trong backup sẽ cập nhật dữ liệu hiện tại.`;
    if (!confirm(message)) return null;
    setStatus("#adminStatus", "Đang khôi phục dữ liệu…");
    return CloudStore.restoreEmployeeBackup(backup);
  }, result => result
    ? `Đã khôi phục: thêm ${result.added}, cập nhật ${result.updated} nhân viên, ${result.approved} ảnh đã duyệt và ${result.pending} ảnh chờ duyệt.` +
      (result.skipped ? ` Bỏ qua ${result.skipped} ảnh chờ duyệt không còn nhân viên tương ứng.` : "")
    : "Đã hủy khôi phục.");
});

$("#employeeSearch").addEventListener("input", renderDirectory);
$("#photoFilter").addEventListener("change", renderDirectory);
$("#addEmployeeForm").addEventListener("submit", event => {
  event.preventDefault();
  const code = $("#newCode").value.trim();
  const name = $("#newName").value.trim();
  if (!code || !name) return setStatus("#adminStatus", "Vui lòng nhập mã và họ tên.", true);
  runAdminAction(async () => {
    await CloudStore.addEmployee(code, name);
    event.target.reset();
  }, `Đã thêm nhân viên ${code}.`);
});
$("#employeeDirectory").addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button || adminBusy || !CloudStore.isOperator()) return;
  const { code, action } = button.dataset;
  if (action === "photo") {
    if (submitting) return;
    ++loadingPhoto;
    clearCrop();
    fileInput.value = "";
    employeeSelect.value = code;
    updateSubmit();
    setStatus("#uploadStatus", "");
    $("#uploadCard").scrollIntoView({ behavior: "smooth", block: "start" });
    fileInput.click();
  } else if (action === "delete-photo") {
    if (confirm(`Xóa ảnh đã duyệt của ${code}?`)) {
      runAdminAction(() => CloudStore.deleteEmployeePhoto(code), `Đã xóa ảnh của ${code}.`);
    }
  } else if (action === "delete-employee") {
    if (confirm(`Xóa nhân viên ${code} cùng ảnh, kết quả trúng thưởng của nhân viên này (nếu có)?`)) {
      runAdminAction(() => CloudStore.deleteEmployee(code), `Đã xóa nhân viên ${code}.`);
    }
  }
});
$("#reviewQueue").addEventListener("click", async event => {
  const button = event.target.closest("[data-review]"); if (!button) return;
  const item = reviewItems.find(entry => entry.id === button.dataset.id); if (!item) return;
  const approve = button.dataset.review === "approve";
  await runAdminAction(() => CloudStore.reviewPhoto(item, approve), approve ? `Đã duyệt ảnh cho ${item.itemCode}.` : `Đã từ chối ảnh của ${item.itemCode}.`);
});
$("#adminLogin").addEventListener("submit", async event => {
  event.preventDefault();
  try { await CloudStore.signIn($("#adminEmail").value.trim(), $("#adminPassword").value); $("#adminPassword").value = ""; setStatus("#adminStatus", ""); }
  catch (error) { setStatus("#adminStatus", error.message || "Đăng nhập thất bại.", true); }
});
$("#signOut").addEventListener("click", () => CloudStore.signOut());
CloudStore.onProgram(loadEmployees);
CloudStore.onEvent(event => {
  if (!CloudStore.isOperator()) return;
  directory = event?.program?.employees || [];
  approvedPhotos = event?.photos?.approved || {};
  reviewItems = Object.entries(event?.photos?.pending || {}).filter(([, value]) => value)
    .map(([id, value]) => ({ ...value, id })).sort((a, b) => b.createdAt - a.createdAt);
  renderDirectory();
  renderQueue();
});
CloudStore.onAuth(user => {
  currentUser = user;
  const authorized = CloudStore.isOperator();
  $("#adminLogin").hidden = authorized;
  $("#signOut").hidden = !authorized;
  $("#adminPanel").hidden = !authorized;
  $("#manualPhotoHeading").hidden = !authorized;
  $("#submitPhoto").textContent = authorized ? "Lưu ảnh trực tiếp" : "Gửi ảnh chờ duyệt";
  $("#intro").textContent = authorized ? "Quản lý danh sách nhân viên, ảnh đã gửi và ảnh đang sử dụng." : "Chọn tên trong danh sách và gửi ảnh. Ảnh chỉ được sử dụng sau khi quản trị viên phê duyệt.";
  if (authorized) {
    $("#employeeDirectory").textContent = "Đang tải danh sách…";
    updateSubmit();
  }
  else {
    directory = [];
    approvedPhotos = {};
    reviewItems = [];
    $("#employeeDirectory").replaceChildren();
    $("#employeeStats").replaceChildren();
    $("#reviewQueue").replaceChildren();
    if (user && !user.isAnonymous) setStatus("#adminStatus", "Tài khoản này không có quyền quản trị.");
    else setStatus("#adminStatus", "");
    updateSubmit();
  }
});
CloudStore.onError(error => setStatus("#adminStatus", error.message || "Lỗi kết nối Firebase.", true));
