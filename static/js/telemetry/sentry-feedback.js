/**
 * On-demand, theme-synced Sentry Feedback integration.
 * Disables Sentry's floating bottom-right autoInject pill so mobile scroll-to-top
 * and page content remain unobstructed, and opens Sentry's modal from native UI triggers.
 */

import { getConfig } from "../core/config.js";
import { appendScriptOnce } from "../core/resource-loader.js";

const SENTRY_LOAD_TIMEOUT_MS = 10000;
const FALLBACK_ISSUE_URL =
  "https://github.com/kascit/kascit.github.io/issues/new";

const SENTRY_THEME_DARK = {
  background: "#0d1117",
  backgroundHover: "#161b22",
  foreground: "#e6edf3",
  accentBackground: "#58a6ff",
  accentForeground: "#010409",
  successColor: "#3fb950",
  errorColor: "#f85149",
  outline: "1px solid #30363d",
  borderRadius: "0.375rem",
};

const SENTRY_THEME_LIGHT = {
  background: "#ffffff",
  backgroundHover: "#f6f8fa",
  foreground: "#1f2328",
  accentBackground: "#0969da",
  accentForeground: "#ffffff",
  successColor: "#1a7f37",
  errorColor: "#cf222e",
  outline: "1px solid #d0d7de",
  borderRadius: "0.375rem",
};

let sentryReadyPromise = null;
let themeObserverBound = false;
let openingFeedback = false;

function getResolvedTheme() {
  const theme = (
    document.documentElement.getAttribute("data-theme") || ""
  ).toLowerCase();
  if (theme === "light" || theme === "dark") return theme;
  if (document.documentElement.classList.contains("light")) return "light";
  if (document.documentElement.classList.contains("dark")) return "dark";
  return window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function getPageStyleNonce() {
  const node = document.querySelector("style[nonce], script[nonce]");
  if (!node) return undefined;
  const nonce = node.nonce || node.getAttribute("nonce") || "";
  return nonce || undefined;
}

function syncFeedbackTheme() {
  const feedback =
    window.Sentry && typeof window.Sentry.getFeedback === "function"
      ? window.Sentry.getFeedback()
      : null;
  if (feedback && typeof feedback.setTheme === "function") {
    feedback.setTheme(getResolvedTheme());
  }
}

function bindThemeSync() {
  if (themeObserverBound || typeof MutationObserver === "undefined") return;
  themeObserverBound = true;
  const observer = new MutationObserver(() => syncFeedbackTheme());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme", "class"],
  });
}

function buildFeedbackIntegration(Sentry) {
  if (typeof Sentry.feedbackIntegration !== "function") return null;
  const options = {
    autoInject: false,
    showBranding: false,
    colorScheme: getResolvedTheme(),
    themeDark: SENTRY_THEME_DARK,
    themeLight: SENTRY_THEME_LIGHT,
    formTitle: "Report a bug",
    submitButtonLabel: "Send report",
    messagePlaceholder: "What broke or looked off?",
    isNameRequired: false,
    isEmailRequired: false,
  };
  const styleNonce = getPageStyleNonce();
  if (styleNonce) options.styleNonce = styleNonce;
  return Sentry.feedbackIntegration(options);
}

function initializeLoadedSentry() {
  const Sentry = window.Sentry;
  if (!Sentry) return false;

  if (!window.__sentryInitialized) {
    const integrations = [];
    const feedback = buildFeedbackIntegration(Sentry);
    if (feedback) integrations.push(feedback);

    Sentry.init({
      autoInjectFeedback: false,
      tracesSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
      integrations,
    });
    window.__sentryInitialized = true;
  }

  // Defensive cleanup if a cached loader injected a default trigger before init.
  const injectedHost = document.getElementById("sentry-feedback");
  if (injectedHost) {
    const feedback =
      typeof Sentry.getFeedback === "function" ? Sentry.getFeedback() : null;
    if (feedback && typeof feedback.remove === "function") {
      feedback.remove();
    } else {
      injectedHost.remove();
    }
  }

  bindThemeSync();
  syncFeedbackTheme();
  return true;
}

export function initSentry(scriptUrl) {
  const resolvedUrl = scriptUrl || getConfig().sentryScriptUrl || "";
  if (!resolvedUrl) return Promise.resolve(false);

  if (
    window.__sentryInitialized &&
    window.Sentry &&
    typeof window.Sentry.getFeedback === "function"
  ) {
    syncFeedbackTheme();
    return Promise.resolve(true);
  }

  if (sentryReadyPromise) return sentryReadyPromise;

  sentryReadyPromise = new Promise((resolve) => {
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!ok) sentryReadyPromise = null;
      resolve(ok);
    };

    const timer = setTimeout(() => finish(false), SENTRY_LOAD_TIMEOUT_MS);

    const onLoaderReady = () => {
      const Sentry = window.Sentry;
      if (!Sentry) {
        finish(false);
        return;
      }

      if (typeof Sentry.onLoad === "function") {
        Sentry.onLoad(() => {
          finish(initializeLoadedSentry());
        });
        if (typeof Sentry.forceLoad === "function") {
          Sentry.forceLoad();
        }
        return;
      }

      finish(initializeLoadedSentry());
    };

    appendScriptOnce({
      src: resolvedUrl,
      async: true,
      crossOrigin: "anonymous",
      loadedAttribute: "data-sentry-loaded",
      onLoad: onLoaderReady,
      onError: () => finish(false),
    });
  });

  return sentryReadyPromise;
}

function closeMobileDrawerIfOpen() {
  const checkbox = document.getElementById("my-drawer-2");
  if (checkbox && checkbox.checked) {
    checkbox.checked = false;
    checkbox.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

export async function openBugReport(fallbackHref = FALLBACK_ISSUE_URL) {
  if (openingFeedback) return;
  openingFeedback = true;

  closeMobileDrawerIfOpen();

  try {
    const ready = await initSentry();
    const feedback =
      ready && window.Sentry && typeof window.Sentry.getFeedback === "function"
        ? window.Sentry.getFeedback()
        : null;

    if (feedback && typeof feedback.createForm === "function") {
      syncFeedbackTheme();
      const form = await feedback.createForm();
      if (form && typeof form.appendToDom === "function") {
        form.appendToDom();
      }
      if (form && typeof form.open === "function") {
        form.open();
        return;
      }
    }
  } catch {
    // Fall through to GitHub issue tracker fallback when Sentry is blocked/offline.
  } finally {
    openingFeedback = false;
  }

  window.open(fallbackHref || FALLBACK_ISSUE_URL, "_blank", "noopener,noreferrer");
}

export function initBugReportTriggers() {
  if (document.body.getAttribute("data-bug-report-bound") === "1") return;
  document.body.setAttribute("data-bug-report-bound", "1");

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-report-bug]");
    if (!trigger) return;
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    const fallbackHref = trigger.getAttribute("href") || FALLBACK_ISSUE_URL;
    openBugReport(fallbackHref);
  });
}
