// DevGo Mobile App
// Full UI: QR scan (native barcode scanner), WebView preview, history.

const $ = (sel) => document.querySelector(sel);

/* ---------- debug log ---------- */
const dbg = $("#debug");
function dlog(msg) {
  if (!dbg) return;
  dbg.textContent += msg + "\n";
  dbg.scrollTop = dbg.scrollHeight;
}
window.addEventListener("error", (e) => dlog("ERR: " + e.message));
window.addEventListener("unhandledrejection", (e) => dlog("REJ: " + (e.reason?.message ?? e.reason)));

const views = {
  scan: $("#view-scan"),
  history: $("#view-history"),
  preview: $("#view-preview"),
};

const frame = $("#preview-frame");
const errorBanner = $("#preview-error");
const controlBar = $("#control-bar");
const bottomNav = $("#bottom-nav");
const scanMsg = $("#scan-msg");

const HISTORY_KEY = "devgo_history";
const THEME_KEY = "devgo_theme";
const MAX_HISTORY = 10;

/* ---------- theme (dark/light) ---------- */
function systemTheme() {
  return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
}
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "light" ? "#f5f7fb" : "#0b1220";
}
function initTheme() {
  applyTheme(localStorage.getItem(THEME_KEY) || systemTheme());
}
function toggleTheme() {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}
initTheme();
$("#btn-theme").addEventListener("click", toggleTheme);

dlog("TAURI keys: " + Object.keys(window.__TAURI__ || {}).join(", "));

let currentPayload = null;
let hideTimer = null;

/* ---------- views ---------- */

function showView(name) {
  Object.entries(views).forEach(([key, el]) => {
    el.classList.toggle("active", key === name);
  });
  document.body.classList.toggle("previewing", name === "preview");
  if (name !== "preview") {
    frame.src = "about:blank";
    errorBanner.classList.add("hidden");
  }
  if (name === "history") renderHistory();
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    showView(btn.dataset.view);
  });
});

/* ---------- scan ---------- */

function setScanMsg(text, type = "") {
  scanMsg.textContent = text;
  scanMsg.className = `msg ${type}`;
}

const scanOverlay = $("#scan-overlay");

async function doScan() {
  setScanMsg("Opening camera...");
  scanOverlay.classList.remove("hidden");
  try {
    const scanner = window.__TAURI__?.barcodeScanner;
    if (!scanner) {
      setScanMsg("Scanner not available. Use manual input.", "error");
      return;
    }
    // Ask for camera permission at runtime before opening the scanner.
    try {
      if (typeof scanner.checkPermissions === "function") {
        const state = await scanner.checkPermissions();
        if (state !== "granted" && typeof scanner.requestPermissions === "function") {
          await scanner.requestPermissions();
        }
      } else if (typeof scanner.requestPermissions === "function") {
        await scanner.requestPermissions();
      }
    } catch {
      // proceed anyway; scan() will surface a clear error if denied
    }
    const options = scanner.Format ? { formats: [scanner.Format.QRCode] } : {};
    const result = await scanner.scan(options);
    // Debug: surface the raw shape so we can fix parsing.
    try {
      const raw = typeof result === "string" ? result : JSON.stringify(result);
      console.log("scan result:", raw);
      dlog("scan raw: " + String(raw).slice(0, 120));
      setScanMsg("raw: " + String(raw).slice(0, 80));
    } catch { /* ignore */ }
    const text =
      typeof result === "string"
        ? result
        : result?.text ?? result?.value ?? result?.rawValue ?? result?.displayValue ?? result?.data ?? result?.rawText ?? "";
    if (!text) {
      setScanMsg("No QR detected. Try again or use manual input.", "error");
      return;
    }
    setScanMsg("QR read: " + text.slice(0, 60), "ok");
    handlePayload(text);
  } catch (err) {
    const msg = String(err?.message ?? err);
    if (/cancel/i.test(msg)) {
      setScanMsg("Scan cancelled.");
    } else if (/permission/i.test(msg)) {
      setScanMsg("Camera permission denied. Allow it in settings, or use manual input below.", "error");
    } else {
      setScanMsg(`Scan failed: ${msg}`, "error");
    }
  } finally {
    scanOverlay.classList.add("hidden");
  }
}

$("#btn-scan").addEventListener("click", doScan);

$("#btn-open").addEventListener("click", () => {
  const url = $("#manual-url").value.trim();
  if (!url) {
    setScanMsg("Enter a URL first.", "error");
    return;
  }
  openUrl(url);
});

/* ---------- payload ---------- */

function handlePayload(text) {
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    openUrl(text); // plain URL fallback
    return;
  }

  if (payload.version !== 1 || payload.type !== "devgo-connection") {
    setScanMsg("Not a DevGo QR code.", "error");
    return;
  }
  if (payload.expiresAt && new Date(payload.expiresAt) < new Date()) {
    setScanMsg("Session expired.", "error");
    return;
  }

  currentPayload = payload;
  saveHistory(payload);
  openUrl(payload.url, payload);
}

let loadWatchdog = null;
let previewWin = null;

function openInBrowser(url) {
  dlog("openInBrowser: " + url);
  try {
    const opener = window.__TAURI__?.opener;
    dlog("opener? " + Boolean(opener?.openUrl));
    if (opener?.openUrl) {
      opener.openUrl(url, { openWith: "browser" });
      return true;
    }
  } catch (err) {
    dlog("opener ERR: " + String(err?.message ?? err));
  }
  // Last resort: plain window.open
  try { window.open(url, "_blank"); return true; } catch (err) { dlog("window.open ERR: " + String(err?.message ?? err)); return false; }
}

$("#btn-browser").addEventListener("click", () => {
  const url = $("#manual-url").value.trim() || currentPayload?.url;
  if (!url) {
    setScanMsg("Enter a URL first.", "error");
    return;
  }
  if (!openInBrowser(url)) setScanMsg("Could not open browser.", "error");
});

function openUrl(url, payload = currentPayload) {
  currentPayload = payload || currentPayload;
  dlog("openUrl: " + url);
  // Prefer a dedicated native window: its top-level origin IS the local IP,
  // which avoids Android's "local network" block on iframes from the app origin.
  try {
    const WebviewWindow = window.__TAURI__?.webviewWindow?.WebviewWindow;
    dlog("WebviewWindow? " + Boolean(WebviewWindow));
    if (WebviewWindow) {
      if (previewWin) {
        try { previewWin.close(); } catch { /* ignore */ }
      }
      previewWin = new WebviewWindow("preview", {
        url,
        title: "DevGo Preview",
        fullscreen: true,
        resizable: false,
      });
      previewWin.once("tauri://destroyed", () => {
        previewWin = null;
        showView("scan");
      });
      return;
    }
  } catch (err) {
    setScanMsg("Preview window failed: " + String(err?.message ?? err), "error");
    // fall through to iframe
  }

  showView("preview");
  hideError();
  clearTimeout(loadWatchdog);
  loadWatchdog = setTimeout(() => {
    showError("Cannot reach the preview server. Check that your phone and computer are on the same Wi-Fi.");
  }, 12000);
  frame.src = url;
  scheduleHideControls();
}

/* ---------- history ---------- */

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveHistory(payload) {
  const list = loadHistory().filter((h) => h.url !== payload.url);
  list.unshift({
    url: payload.url,
    sessionId: payload.sessionId,
    hostname: new URL(payload.url).hostname,
    time: Date.now(),
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
}

function renderHistory() {
  const list = loadHistory();
  const ul = $("#history-list");
  const empty = $("#history-empty");
  ul.innerHTML = "";
  empty.style.display = list.length ? "none" : "block";

  list.forEach((item) => {
    const li = document.createElement("li");
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `<div class="host"></div><div class="time"></div>`;
    meta.querySelector(".host").textContent = item.hostname || item.url;
    meta.querySelector(".time").textContent = new Date(item.time).toLocaleString();

    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "✕";
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(loadHistory().filter((h) => h.url !== item.url))
      );
      renderHistory();
    });

    li.append(meta, del);
    li.addEventListener("click", () => openUrl(item.url));
    ul.appendChild(li);
  });
}

$("#btn-clear").addEventListener("click", () => {
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

/* ---------- preview controls ---------- */

function reloadFrame() {
  if (!frame.src || frame.src === "about:blank") return;
  frame.src = frame.src; // reassign to reload
}

function hideError() {
  errorBanner.classList.add("hidden");
}

function showError(text) {
  $("#preview-error-text").textContent = text;
  errorBanner.classList.remove("hidden");
}

$("#btn-retry").addEventListener("click", () => {
  hideError();
  reloadFrame();
});

$("#ctl-back").addEventListener("click", () => showView("scan"));
$("#ctl-close").addEventListener("click", () => showView("scan"));
$("#ctl-reload").addEventListener("click", () => {
  hideError();
  reloadFrame();
});
$("#ctl-reconnect").addEventListener("click", () => {
  hideError();
  reloadFrame();
  showError("Reconnected.");
  setTimeout(hideError, 1500);
});

/* auto-hide control bar on tap */
function scheduleHideControls() {
  controlBar.classList.remove("hidden");
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => controlBar.classList.add("hidden"), 4000);
}

views.preview.addEventListener("click", (e) => {
  if (e.target === frame) scheduleHideControls();
});

frame.addEventListener("load", () => {
  clearTimeout(loadWatchdog);
  hideError();
});

showView("scan");
