"use strict";

/* ---------- Данные ---------- */
const IMG = "https://image.msar.me/unsplash/random?query=";

const cars = [
  { id: 1, brand: "Ferrari", name: "Ferrari SF90 Stradale", year: 2023, speed: 340, power: 1000, price: 625000, query: "Ferrari", popular: true,
    desc: "Гибридный суперкар с тремя электромоторами и полным приводом. Разгон до 100 км/ч за 2,5 секунды." },
  { id: 2, brand: "Lamborghini", name: "Lamborghini Huracán EVO", year: 2022, speed: 325, power: 640, price: 248000, query: "Lamborghini", popular: true,
    desc: "Атмосферный V10, острая аэродинамика и узнаваемый итальянский характер." },
  { id: 3, brand: "BMW", name: "BMW M4 Competition", year: 2023, speed: 290, power: 510, price: 85000, query: "BMW", popular: false,
    desc: "Заднеприводное купе с рядной «шестёркой» и отточенной управляемостью." },
  { id: 4, brand: "Mercedes", name: "Mercedes-AMG GT", year: 2022, speed: 318, power: 585, price: 140000, query: "Mercedes", popular: true,
    desc: "Ручная сборка двигателя V8 biturbo и классические пропорции длинного капота." },
  { id: 5, brand: "Tesla", name: "Tesla Model S Plaid", year: 2023, speed: 322, power: 1020, price: 90000, query: "Tesla", popular: false,
    desc: "Электроседан с тремя моторами и запасом хода более 600 км." },
  { id: 6, brand: "BMW", name: "BMW M5 CS", year: 2022, speed: 305, power: 635, price: 142000, query: "BMW-M5", popular: false,
    desc: "Самый мощный серийный M5 — облегчённый кузов, карбон и спортивная подвеска." },
  { id: 7, brand: "Mercedes", name: "Mercedes-AMG S 63 E", year: 2023, speed: 290, power: 802, price: 185000, query: "Mercedes-S-Class", popular: false,
    desc: "Флагманский седан с гибридной силовой установкой и роскошным салоном." },
  { id: 8, brand: "Ferrari", name: "Ferrari 296 GTB", year: 2023, speed: 330, power: 830, price: 322000, query: "Ferrari-296", popular: false,
    desc: "Компактный V6 plug-in hybrid: яркая динамика и звук, достойный Ferrari." },
  { id: 9, brand: "Lamborghini", name: "Lamborghini Urus", year: 2023, speed: 305, power: 666, price: 230000, query: "Lamborghini-Urus", popular: false,
    desc: "Суперкар в формате SUV: комфорт на каждый день и спортивные эмоции." },
  { id: 10, brand: "Tesla", name: "Tesla Model 3 Performance", year: 2023, speed: 261, power: 510, price: 55000, query: "Tesla-Model-3", popular: false,
    desc: "Быстрый, тихий и умный электрокар с минималистичным интерьером." }
];

const brands = ["Все", ...new Set(cars.map(c => c.brand))];
const state = { brand: "Все", search: "" };

/* ---------- Утилиты ---------- */
const $ = (sel) => document.querySelector(sel);
const fmtPrice = (n) => "$" + n.toLocaleString("en-US");
const imgUrl = (c) => `${IMG}${encodeURIComponent(c.query)}&sig=${c.id}`;

/* ---------- Карточки ---------- */
function cardHTML(c) {
  return `
    <article class="card reveal">
      <div class="card-img"><img src="${imgUrl(c)}" alt="${c.name}" loading="lazy"></div>
      <div class="card-body">
        <h3>${c.name}</h3>
        <span class="year">Год выпуска: ${c.year}</span>
        <div class="stats-row">
          <div><b>${c.speed} км/ч</b>макс. скорость</div>
          <div><b>${c.power} л.с.</b>мощность</div>
        </div>
        <div class="bottom">
          <span class="price">${fmtPrice(c.price)}</span>
          <button class="btn small" data-id="${c.id}">Подробнее</button>
        </div>
      </div>
    </article>`;
}

function render(container, list) {
  container.innerHTML = list.map(cardHTML).join("");
  container.querySelectorAll(".reveal").forEach((el, i) => {
    el.style.transitionDelay = `${i * 80}ms`;
    observer.observe(el);
  });
}

function renderCatalog() {
  const q = state.search.trim().toLowerCase();
  const list = cars.filter(c =>
    (state.brand === "Все" || c.brand === state.brand) &&
    c.name.toLowerCase().includes(q)
  );
  render($("#carGrid"), list);
  $("#empty").hidden = list.length > 0;
}

/* ---------- Анимация при прокрутке ---------- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("visible"); observer.unobserve(e.target); }
  });
}, { threshold: 0.12 });

/* ---------- Фильтры и поиск ---------- */
function initFilters() {
  const box = $("#filters");
  box.innerHTML = brands.map(b =>
    `<button class="filter${b === state.brand ? " active" : ""}" data-brand="${b}">${b}</button>`).join("");
  box.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    state.brand = btn.dataset.brand;
    box.querySelectorAll(".filter").forEach(b => b.classList.toggle("active", b === btn));
    renderCatalog();
  });
  $("#search").addEventListener("input", (e) => { state.search = e.target.value; renderCatalog(); });
}

/* ---------- Модальное окно ---------- */
const modal = $("#modal");

function openModal(id) {
  const c = cars.find(x => x.id === id);
  if (!c) return;
  $("#mImg").src = imgUrl(c);
  $("#mImg").alt = c.name;
  $("#mTitle").textContent = c.name;
  $("#mDesc").textContent = c.desc;
  $("#mPrice").textContent = fmtPrice(c.price);
  $("#mSpecs").innerHTML = `
    <li><span>Марка</span><b>${c.brand}</b></li>
    <li><span>Год выпуска</span><b>${c.year}</b></li>
    <li><span>Макс. скорость</span><b>${c.speed} км/ч</b></li>
    <li><span>Мощность</span><b>${c.power} л.с.</b></li>`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function initModal() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-id]");
    if (btn) openModal(Number(btn.dataset.id));
  });
  $("#modalClose").addEventListener("click", closeModal);
  $("#mBuy").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
}

/* ---------- Тема ---------- */
function initTheme() {
  const root = document.documentElement;
  const btn = $("#themeToggle");
  const apply = (t) => { root.dataset.theme = t; btn.textContent = t === "dark" ? "☾" : "☀"; };
  apply(localStorage.getItem("theme") || "dark");
  btn.addEventListener("click", () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (_) {}
  });
}

/* ---------- Меню, шапка, кнопка «наверх» ---------- */
function initNav() {
  const nav = $("#nav");
  $("#burger").addEventListener("click", () => nav.classList.toggle("open"));
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

  const header = $("#header");
  const toTop = $("#toTop");
  const onScroll = () => {
    header.classList.toggle("scrolled", window.scrollY > 60);
    toTop.classList.toggle("show", window.scrollY > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

/* ---------- Форма контактов ---------- */
function initForm() {
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    e.target.reset();
    const ok = $("#formOk");
    ok.hidden = false;
    setTimeout(() => (ok.hidden = true), 4000);
  });
}

/* ---------- Запуск ---------- */
document.addEventListener("DOMContentLoaded", () => {
  render($("#popularGrid"), cars.filter(c => c.popular));
  initFilters();
  renderCatalog();
  initModal();
  initTheme();
  initNav();
  initForm();
  document.querySelectorAll(".reveal").forEach(el => observer.observe(el));
});