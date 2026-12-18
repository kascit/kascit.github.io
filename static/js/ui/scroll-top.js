/**
 * Mobile Scroll To Top Button
 */
import { isMobile } from "../core/responsive.js";

export function initScrollToTop() {
  if (!isMobile()) return;
  if (document.body.getAttribute("data-scroll-top-init") === "1") return;
  document.body.setAttribute("data-scroll-top-init", "1");

  const btn = document.createElement("button");
  btn.id = "scroll-to-top";
  btn.type = "button";
  btn.className = "btn btn-circle btn-primary btn-lg";
  btn.setAttribute("aria-label", "Scroll to top");
  btn.setAttribute("aria-hidden", "true");
  btn.tabIndex = -1;

  const svgNs = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(svgNs, "svg");
  icon.setAttribute("class", "h-6 w-6");
  icon.setAttribute("fill", "none");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svgNs, "path");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("d", "M5 10l7-7m0 0l7 7m-7-7v18");
  icon.appendChild(path);
  btn.appendChild(icon);

  document.body.appendChild(btn);

  let lastScrollY = Math.max(0, window.scrollY || 0);
  const scrollThreshold = 300;
  let ticking = false;

  function setVisible(visible) {
    btn.classList.toggle("is-visible", visible);
    btn.setAttribute("aria-hidden", visible ? "false" : "true");
    btn.tabIndex = visible ? 0 : -1;
    if (!visible && document.activeElement === btn) {
      btn.blur();
    }
  }

  function updateButton() {
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight,
    );
    const currentScrollY = Math.max(0, Math.min(window.scrollY, maxScroll));
    const scrollingUp = currentScrollY < lastScrollY;
    lastScrollY = currentScrollY;

    setVisible(currentScrollY > scrollThreshold && scrollingUp);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateButton);
        ticking = true;
      }
    },
    { passive: true },
  );

  btn.addEventListener("click", () => {
    const reduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
}
