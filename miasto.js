"use strict";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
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
if (page.classList.contains("intro-pending")) {
  page.classList.remove("intro-pending");
  window.scrollTo({top: 0, behavior: "instant"});
  startIntro();
}
skip.addEventListener("click", finishIntro);

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && page.classList.contains("premiere")) finishIntro();
});
// Browser scroll restoration is not a request to dismiss the intro.
function skipOnGesture() {
  if (page.classList.contains("premiere")) finishIntro();
}
window.addEventListener("wheel", skipOnGesture, {passive: true, once: true});
window.addEventListener("touchmove", skipOnGesture, {passive: true, once: true});
reducedMotion.addEventListener("change", finishIntro);

const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
  menu.textContent=open?'Zamknij':'Menu';
}
menu.onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click', e=>{if(!menu.contains(e.target)) toggleMenu(false)});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && nav.classList.contains('open')) {toggleMenu(false);menu.focus()}
});
const photo=document.querySelector('figure button');
photo.onclick=()=>{
  const color=photo.closest('figure').classList.toggle('color');
  photo.textContent=color?'Pokaż w sepii':'Pokaż w kolorze';
};

document.addEventListener('focusin',event=>{
  if(nav.classList.contains('open') && !nav.contains(event.target) && event.target!==menu) toggleMenu(false);
});
const sectionLinks = [...nav.querySelectorAll('a')];
const targets = sectionLinks.map(link=>document.querySelector(link.hash));
let current = -1;
function updateNavigation(){
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight-2;
  const index = bottom ? targets.length-1 : targets.reduce((active,section,i)=>
    section.getBoundingClientRect().top <= Math.max(100,innerHeight*.32) ? i : active,-1);
  if(current === index) return;
  sectionLinks[current]?.removeAttribute('aria-current');
  sectionLinks[index]?.setAttribute('aria-current','location');
  current=index;
}
window.addEventListener('scroll',updateNavigation,{passive:true});
window.addEventListener('resize',updateNavigation);
window.addEventListener('load',updateNavigation);
const credits = document.querySelector('#autor');
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal && location.hash!=='#autor') {
  const panel = document.createElement('dialog');
  panel.id = credits.id;
  panel.setAttribute('aria-label', credits.getAttribute('aria-label'));
  panel.append(...credits.childNodes);
  credits.replaceWith(panel);
  const info = document.querySelector('.info');
  info.setAttribute('aria-haspopup','dialog');
  info.onclick = event => {event.preventDefault();panel.showModal()};
  panel.querySelector(':scope > a').onclick = event => {event.preventDefault();panel.close()};
  panel.onclick = event => {if(event.target===panel && !panel.matches(':hover')) panel.close()};
}
