"use strict";

const scene = document.querySelector(".scene");
const cards = document.querySelectorAll(".topic");
const filters = document.querySelectorAll("[data-filter]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
function flip(panel, open) {
  panel.classList.toggle("flipped", open);
  panel.querySelector(".front").inert = open;
  panel.querySelector(".reverse").inert = !open;
  const control = panel.querySelector("button");
  control.setAttribute("aria-expanded", String(open));
  const label = open ? "Zamknij opis" : "Pokaż opis";
  control.setAttribute("aria-label", label + " – " + panel.querySelector("h3").textContent);
}

for (const panel of cards) {
  const button = panel.querySelector("button");
  flip(panel, false);
  button.addEventListener("click", event => {
    const opening = !panel.classList.contains("flipped");
    flip(panel, opening);
    if (opening && event.detail === 0) {
      panel.querySelector(".reverse a").focus({preventScroll: true});
    }
  });
  panel.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      flip(panel, false);
      button.focus();
    }
  });
}

for (const panel of [scene, ...cards]) {
  const surface = panel === scene ? panel.querySelector(".city-light") : panel;
  surface.addEventListener("pointermove", event => {
    if (reducedMotion.matches || event.pointerType === "touch" || panel.classList.contains("flipped")) return;
    const rect = panel.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    surface.style.setProperty("--x", x * 100 + "%");
    surface.style.setProperty("--y", y * 100 + "%");
    if (panel === scene) {
      panel.style.setProperty("--pitch", (0.5 - y) * 13 + "deg");
      panel.style.setProperty("--yaw", (x - 0.5) * 16 + "deg");
    }
  });
  surface.addEventListener("pointerleave", () => {
    surface.style.removeProperty("--x");
    surface.style.removeProperty("--y");
    panel.style.removeProperty("--pitch");
    panel.style.removeProperty("--yaw");
  });
}
const reveal = scene.querySelector(".reveal");
reveal.addEventListener("click", () => {
  const full = scene.classList.toggle("full-color");
  const label = full ? "Przywróć złoty filtr" : "Pokaż zdjęcie w pełnym kolorze";
  reveal.setAttribute("aria-pressed", String(full));
  reveal.setAttribute("aria-label", label);
  reveal.title = label;
});

for (const filter of filters) {
  filter.addEventListener("click", () => {
    for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
    let count = 0;
    for (const card of cards) {
      card.hidden = filter.dataset.filter !== "all" && card.dataset.category !== filter.dataset.filter;
      if (card.hidden) flip(card, false);
      else count++;
    }
    document.getElementById("results").textContent = "Liczba widocznych materiałów: " + count;
  });
}
document.documentElement.classList.add("interactive");

const page = document.documentElement;
const skip = document.getElementById("skip-intro");

const content = document.querySelectorAll("header, main, footer");
let finishTimer;
let unlockTimer;

function unlockIntro() {
  for (const section of content) section.inert = false;
  if (document.activeElement === skip) {
    document.querySelector(".brand").focus({preventScroll: true});
  }
  skip.hidden = true;
}

function finishIntro() {
  window.stopOrbit?.();
  clearTimeout(unlockTimer);
  clearTimeout(finishTimer);
  unlockIntro();
  page.classList.remove("premiere");

}

function startIntro() {
  if (reducedMotion.matches) return;

  skip.hidden = false;
  page.classList.add("premiere");
  for (const section of content) section.inert = true;
  const jump = parseFloat(getComputedStyle(page).getPropertyValue("--jump")) * 1000;
  unlockTimer = setTimeout(unlockIntro, jump + 3680);
  finishTimer = setTimeout(finishIntro, jump + 5100);
  window.startOrbit?.(jump);
}

clearTimeout(window.introSafety);
if (page.classList.contains("premiere")) startIntro();
skip.addEventListener("click", finishIntro);

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && page.classList.contains("premiere")) finishIntro();
});
window.addEventListener("scroll", () => {
  if (window.scrollY > 24 && page.classList.contains("premiere")) finishIntro();
}, {passive: true});
reducedMotion.addEventListener("change", finishIntro);

for (const shortcut of document.querySelectorAll("[data-topic]")) {
  shortcut.addEventListener("click", () => {
    const category = shortcut.dataset.topic;
    document.querySelector('[data-filter="' + category + '"]').click();
    const card = document.querySelector('[data-category="' + category + '"]');
    flip(card, true);
    card.querySelector("a").focus({preventScroll: true});
  });
}

if ("IntersectionObserver" in window) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrance.unobserve(entry.target);
      if (reducedMotion.matches) continue;
      entry.target.animate([
        {opacity: 0, transform: "perspective(950px) translateY(44px) rotateX(-24deg)"},
        {opacity: 1, transform: "none"}
      ], {duration: 620, easing: "cubic-bezier(.2,.8,.2,1)"});
    }
  }, {threshold: 0.1});
  for (const section of document.querySelectorAll(".topic, .aboutgrid, .contact")) entrance.observe(section);
}
