// sidepanel.js - Pure Edge-to-Edge Webpage Loader for Slide Bar (Firefox Version)

(() => {
  const api = typeof browser !== "undefined" ? browser : chrome;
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

  function getSessionStore() {
    return (api.storage && api.storage.session) ? api.storage.session : api.storage.local;
  }

  async function init() {
    // 1. Check if there is an active preview URL in storage
    try {
      const store = getSessionStore();
      const data = await store.get(["currentPreviewUrl", "currentPreviewTimestamp"]);
      if (data && data.currentPreviewUrl) {
        loadUrl(data.currentPreviewUrl, data.currentPreviewTimestamp);
      }
    } catch (e) {
      console.warn("Could not retrieve initial preview URL:", e);
    }

    bindEvents();
  }

  function bindEvents() {
    // Listen for direct runtime messages from context menu or shortcuts
    api.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === "SIDEPANEL_LOAD_URL" && message.url) {
        loadUrl(message.url, message.timestamp);
        sendResponse({ success: true });
      }
    });

    // Sync across tabs/windows via storage listener (session or local)
    if (api.storage && api.storage.onChanged) {
      api.storage.onChanged.addListener((changes, area) => {
        if ((area === "session" || area === "local") && changes.currentPreviewUrl?.newValue) {
          loadUrl(changes.currentPreviewUrl.newValue, changes.currentPreviewTimestamp?.newValue);
        }
      });
    }

    // Hide loader once the iframe has completed loading
    if (iframe) {
      iframe.addEventListener("load", () => {
        if (loader) loader.classList.add("sp-hidden");
      });

      iframe.addEventListener("error", () => {
        if (loader) loader.classList.add("sp-hidden");
      });
    }
  }

  // Load URL into Viewport
  function loadUrl(url, timestamp) {
    if (!isSafeHttpUrl(url)) return;
    if (timestamp && timestamp === lastLoadedTimestamp && url === currentUrl) return;
    if (timestamp) lastLoadedTimestamp = timestamp;
    currentUrl = url;
    if (emptyState) emptyState.style.display = "none";
    if (loader) loader.classList.remove("sp-hidden");
    if (iframe) iframe.src = url;
  }

  init();
})();
