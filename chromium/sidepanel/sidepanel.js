// sidepanel.js - Pure Edge-to-Edge Webpage Loader for Slide Bar

(() => {
  let currentUrl = "";
  let lastLoadedTimestamp = 0;

  const iframe = document.getElementById("sp-iframe");
  const loader = document.getElementById("sp-loader");
  const emptyState = document.getElementById("sp-empty-state");

  function isSafeHttpUrl(rawUrl) {
    try {
      const parsed = new URL(rawUrl);
      return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
      return false;
    }
  }

  async function init() {
    // 1. Check if there is an active preview URL in storage
    const data = await chrome.storage.session.get(["currentPreviewUrl", "currentPreviewTimestamp"]);
    if (data.currentPreviewUrl) {
      loadUrl(data.currentPreviewUrl, data.currentPreviewTimestamp);
    }

    bindEvents();
  }

  function bindEvents() {
    // Listen for direct runtime messages from context menu or shortcuts
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === "SIDEPANEL_LOAD_URL" && message.url) {
        loadUrl(message.url, message.timestamp);
        sendResponse({ success: true });
      }
    });

    // Sync across tabs/windows via session storage
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "session" && changes.currentPreviewUrl?.newValue) {
        loadUrl(changes.currentPreviewUrl.newValue, changes.currentPreviewTimestamp?.newValue);
      }
    });

    // Hide loader once the iframe has completed loading
    iframe.addEventListener("load", () => {
      loader.classList.add("sp-hidden");
    });

    iframe.addEventListener("error", () => {
      loader.classList.add("sp-hidden");
    });
  }

  // Load URL into Viewport
  function loadUrl(url, timestamp) {
    if (!isSafeHttpUrl(url)) return;
    if (timestamp && timestamp === lastLoadedTimestamp && url === currentUrl) return;
    if (timestamp) lastLoadedTimestamp = timestamp;
    currentUrl = url;
    if (emptyState) emptyState.style.display = "none";
    loader.classList.remove("sp-hidden");
    iframe.src = url;
  }

  init();
})();
