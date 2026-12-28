const $ = (s) => document.querySelector(s);
const portrait = $("#portrait");
function fallback() {
  portrait.hidden = true;
}
portrait.addEventListener("error", fallback);
if (portrait.complete && !portrait.naturalWidth) fallback();
const mode = $("#theme");
function theme(light) {
  document.documentElement.classList.toggle("light", light);
  mode.setAttribute("aria-pressed", String(light));
  mode.textContent = light ? "☾" : "☀";
}
try {
  theme(localStorage.getItem("theme") === "light");
} catch {
  theme(false);
}
mode.onclick = () => {
  const light = mode.getAttribute("aria-pressed") !== "true";
  theme(light);
  try {
    localStorage.setItem("theme", light ? "light" : "dark");
  } catch {}
};
$("#switch").onclick = (e) => {
  e.currentTarget.hash = location.hash;
  e.currentTarget.search = location.search;
};
const filters = document.querySelectorAll("[data-filter]");
filters.forEach(
  (b) =>
    (b.onclick = () => {
      filters.forEach((other) =>
        other.setAttribute("aria-pressed", String(b === other)),
      );
      document
        .querySelectorAll("[data-tags]")
        .forEach(
          (a) =>
            (a.hidden =
              b.dataset.filter !== "all" &&
              !a.dataset.tags.split(" ").includes(b.dataset.filter)),
        );
    }),
);
const modal = $("dialog"),
  player = $("video");
document.querySelectorAll("[data-video]").forEach(
  (b) =>
    (b.onclick = () => {
      const path = "media/" + b.dataset.video;
      $("#movieTitle").textContent = b.dataset.title;
      $("#save").href = player.src = path + ".mp4";
      const track = document.createElement("track");
      track.kind = "subtitles";
      track.srclang = "he";
      track.label = "עברית";
      track.default = document.documentElement.lang === "he";
      track.src = path + ".vtt";
      player.replaceChildren(track);
      modal.showModal();
      player.play().catch(() => {});
    }),
);
modal.onclose = () => {
  player.pause();
  player.removeAttribute("src");
  player.replaceChildren();
  player.load();
};

function revealCard() {
  const card = document.getElementById(location.hash.slice(1));
  if (card?.matches("article[hidden]")) {
    document.querySelector('[data-filter="all"]').click();
    card.scrollIntoView();
  }
}
window.addEventListener("hashchange", revealCard);
const tour = new URLSearchParams(location.search).get("tour");
const launch = document.getElementById(tour)?.querySelector("[data-video]");
if (tour && launch) {
  launch.click();
  modal.addEventListener("close", () =>
    history.replaceState(null, "", location.pathname + location.hash),
  );
}

// Reveal a project before following its About link if a filter hid it.
document.querySelectorAll(".story a[href^='#']").forEach((link) => {
  link.addEventListener("click", () => {
    if (document.getElementById(link.hash.slice(1))?.hidden) {
      document.querySelector('[data-filter="all"]').click();
    }
  });
});
