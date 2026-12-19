const dialog = document.querySelector("#search-dialog");
const input = document.querySelector("#search-input");
const results = [...dialog.querySelectorAll(".results a")];
const menu = document.querySelector("#open-menu");
const nav = document.querySelector("#navigation");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("expanded")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});

function filterNotes() {
  const query = input.value.trim().toLowerCase();
  const terms = query.split(/\s+/);
  let count = 0;
  for (const result of results) {
    const text = (result.textContent + " " + result.dataset.keywords).toLowerCase();
    result.hidden = !terms.every(term => text.includes(term));
    if (!result.hidden) count++;
  }
  dialog.querySelector(".result-label").textContent = !count
    ? "没有找到匹配的笔记" : query ? `找到 ${count} 篇笔记` : "全部笔记";
}

function showSearch() {
  setMenu(false);
  dialog.showModal();
  input.value = "";
  filterNotes();
  input.focus();
}
document.querySelector("#open-search").addEventListener("click", showSearch);
dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
input.addEventListener("input", filterNotes);
dialog.addEventListener("keydown", event => {
  const visible = results.filter(link => !link.hidden);
  if (!visible.length) return;
  if (event.key === "Enter" && event.target === input && !event.isComposing) visible[0].click();
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const i = visible.indexOf(document.activeElement);
    const next = i + (event.key === "ArrowDown" ? 1 : -1);
    (visible[next] || input).focus();
  }
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") setMenu(false);
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (dialog.open) dialog.close();
    else showSearch();
  }
});

for (const button of document.querySelectorAll(".copy-code")) {
  button.addEventListener("click", async () => {
    const code = button.closest(".code-block").querySelector("code");
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = "已复制";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "已选中，请手动复制";
    }
    setTimeout(() => { button.textContent = "复制代码"; }, 2200);
  });
}

const progress = document.querySelector(".reading-progress");
if (progress) {
  const links = [...document.querySelectorAll(".toc a")];
  const sections = links.map(link => document.querySelector(link.hash));
  function updateReading() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
    progress.style.transform = `scaleX(${ratio})`;
    const current = ratio > 0.995 ? sections.length - 1
      : sections.findLastIndex(section => section.getBoundingClientRect().top <= 100);
    links.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", updateReading, { passive: true });
  window.addEventListener("resize", updateReading);
  window.addEventListener("load", updateReading);
  updateReading();
}

// 支持直接双击打开构建后的 docs/index.html。
if (location.protocol === "file:") {
  for (const link of document.querySelectorAll('a[href$="/"]')) {
    if (link.protocol === "file:") link.href += "index.html";
  }
}
