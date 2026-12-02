
const phrases = [
  "Electrical and Computer Engineering Major",
  "IEEE President @ Temple University",
  "Machine Learning Enthusiast",
  "Dark Souls 3 Lover",
  "Fencer 🤺",
  "IEEE Alan L. Kirsch Award Recipient",
  "2026 Butz Scholarship Recipient"
];

let phraseIndex = 0;
let charIndex = 0;
let isDeleting = false;

function type() {
  const el = document.getElementById("typing-text");
  if (!el) return;

  const current = phrases[phraseIndex];

  if (isDeleting) {
    el.textContent = current.substring(0, charIndex--);
  } else {
    el.textContent = current.substring(0, charIndex++);
  }

  if (!isDeleting && charIndex === current.length + 1) {
    isDeleting = true;
    setTimeout(type, 1800);
    return;
  }

  if (isDeleting && charIndex === 0) {
    isDeleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
  }

  setTimeout(type, isDeleting ? 40 : 70);
}

document.addEventListener("DOMContentLoaded", () => {
  setTimeout(type, 800);
});
// ==========================================================
// Carousel
// Every slide sits in a fixed-ratio frame, so switching photos
// never changes the size of the page. Slides cross-fade instead
// of swapping the src, so there's no flash or reload.
//
// Slide options:
//   src      – image path (required)
//   alt      – description for screen readers
//   fit      – "cover" (fill the frame, crop edges) or
//              "contain" (show whole photo on a blurred backdrop;
//              good for portrait shots in a landscape frame)
//   position – which part to keep when cropping, e.g. "50% 30%"
// ==========================================================
function createCarousel(carouselId, slides, options = {}) {
  const carousel = document.getElementById(carouselId);
  if (!carousel || !slides.length) return;

  const viewport = carousel.querySelector(".carousel-viewport");
  const prevBtn = carousel.querySelector(".prev");
  const nextBtn = carousel.querySelector(".next");
  if (options.ratio) carousel.style.setProperty("--ratio", options.ratio);

  // Build slides
  const slideEls = slides.map((slide, i) => {
    const fig = document.createElement("figure");
    fig.className = "carousel-slide";
    fig.setAttribute("aria-roledescription", "slide");
    fig.setAttribute("aria-label", `${i + 1} of ${slides.length}`);

    if (slide.fit === "contain") {
      const bg = document.createElement("img");
      bg.className = "carousel-bg";
      bg.src = slide.src;
      bg.alt = "";
      bg.setAttribute("aria-hidden", "true");
      fig.appendChild(bg);
    }

    const img = document.createElement("img");
    img.className = "carousel-img";
    img.src = slide.src;
    img.alt = slide.alt || "";
    img.decoding = "async";
    if (i === 0) img.fetchPriority = "high";
    img.style.objectFit = slide.fit || "cover";
    img.style.objectPosition = slide.position || "50% 50%";
    fig.appendChild(img);

    viewport.appendChild(fig);
    return fig;
  });

  // Dots
  const dots = document.createElement("div");
  dots.className = "carousel-dots";
  const dotEls = slides.map((slide, i) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel-dot";
    dot.setAttribute("aria-label", `Show photo ${i + 1}`);
    dot.addEventListener("click", () => show(i));
    dots.appendChild(dot);
    return dot;
  });
  carousel.appendChild(dots);

  // Hide controls if there's only one photo
  if (slides.length < 2) {
    [prevBtn, nextBtn, dots].forEach((el) => el && (el.hidden = true));
  }

  let current = 0;

  function show(index) {
    slideEls[current].classList.remove("is-active");
    dotEls[current].removeAttribute("aria-current");
    current = (index + slides.length) % slides.length;
    slideEls[current].classList.add("is-active");
    dotEls[current].setAttribute("aria-current", "true");
  }

  prevBtn && prevBtn.addEventListener("click", () => show(current - 1));
  nextBtn && nextBtn.addEventListener("click", () => show(current + 1));

  // Keyboard: arrow keys when the carousel is focused
  carousel.tabIndex = 0;
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
  });

  // Swipe on touch screens
  let startX = null;
  viewport.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });

  show(0);
}

// Home page carousel (4:3 frame)
createCarousel("cover-carousel", [
  { src: "./images/web/Headshot.jpg", alt: "Headshot of Shahzad Khan", position: "50% 30%" },
  { src: "./images/web/cover_page.jpg", alt: "Shahzad Khan" },
  { src: "./images/web/Fencing-Image.jpg", alt: "Shahzad fencing" },
  { src: "./images/web/fire.jpg", alt: "Photo by a fire", fit: "contain" }
], { ratio: "4 / 3" });

// Projects carousel (3:2 frame)
createCarousel("project-carousel", [
  { src: "./images/web/zumobot.jpg", alt: "Zumo robot project" },
  { src: "./images/web/Mini-Pupper.jpg", alt: "Mini Pupper quadruped robot" }
], { ratio: "3 / 2" });

// ==========================================================
// Terminal logo: hovering a nav link types its command into
// the prompt (e.g. "cd projects"); leaving deletes it again.
// Give any other link a data-cmd="..." attribute to do the same.
// ==========================================================
(function () {
  const brand = document.querySelector(".brand");
  const cmdEl = brand && brand.querySelector(".brand-cmd");
  if (!cmdEl) return;

  // Commands for each link. Anything not listed becomes "cd <link text>".
  const commands = {
    whoami: "whoami"
  };

  const TYPE_MS = 45;
  const DELETE_MS = 25;
  let target = "";
  let timer = null;

  function commandFor(link) {
    if (link === brand) return "cd ~";
    if (link.dataset.cmd) return link.dataset.cmd;
    const name = link.textContent.trim().toLowerCase();
    return commands[name] || `cd ${name}`;
  }

  // Step the text one character at a time toward `target`:
  // delete back to the shared prefix, then type the rest.
  function step() {
    const current = cmdEl.textContent.slice(1); // skip leading space
    let next;
    if (!target.startsWith(current)) {
      next = current.slice(0, -1);
    } else if (current.length < target.length) {
      next = target.slice(0, current.length + 1);
    } else {
      timer = null;
      return;
    }
    const deleting = next.length < current.length;
    cmdEl.textContent = next ? " " + next : "";
    timer = setTimeout(step, deleting ? DELETE_MS : TYPE_MS);
  }

  function typeTo(text) {
    target = text;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      cmdEl.textContent = text ? " " + text : "";
      return;
    }
    if (!timer) step();
  }

  // Nav links, plus anything on the page with a data-cmd="..." attribute
  const links = [brand, ...document.querySelectorAll(".top-nav a, [data-cmd]")];
  links.forEach((link) => {
    link.addEventListener("mouseenter", () => typeTo(commandFor(link)));
    link.addEventListener("focus", () => typeTo(commandFor(link)));
    link.addEventListener("mouseleave", () => typeTo(""));
    link.addEventListener("blur", () => typeTo(""));
  });
})();

// ==========================================================
// Easter egg: a faint ASCII bonfire in the corner of every
// page, plus a note for anyone who opens the dev console.
// ==========================================================
(function () {
  const bonfire = String.raw`
               _
              (_)
              |#|
              |#|
         _____|#|_____
        '-----. .-----'
              |/|
              |\|
              |/|
          )   |\|   (
         ( (  |/|  ) )
        ) ) ) |\| ( ( (
       ( ( ( )|/|( ) ) )
        ) ) ) |\| ( ( (
        \ \ \ |/| / / /
         \ \ \|\|/ / /
     _.~~-\_\_|/|_/_/-~~._
   .'  ,_   ~  V  ~   _,  '.
  /  (o o)  _.---._  (o o)  \
 (___/'-'\_/_______\_/'-'\___)

          ~ bonfire lit ~`;

  const dino = String.raw`
                              __
                             / o)
                            / /
                           / /
                          / /
                         / /
               _.-----._/ /
             .'            \
            /   .     .     |
     ______/   (     (      |
   <______.---'|  |'---|  |-'
               |  |    |  |
               |__|    |__|
              (___)   (___)

               ~ rawr ~`;

  function addArt(art, side) {
    const pre = document.createElement("pre");
    pre.className = `ascii-egg ascii-egg--${side}`;
    pre.setAttribute("aria-hidden", "true");
    pre.textContent = art.replace(/^\n/, "");
    document.body.appendChild(pre);
  }

  addArt(bonfire, "right");
  addArt(dino, "left");

  console.log(
    "%c" + bonfire + "\n\n   You found the bonfire. Rest here, traveler.\n   Want to build something together? linkedin.com/in/shahzad-khan000\n",
    "color:#c9a27a;font-family:monospace;"
  );
})();

// ==========================================================
// Projects page: filter tabs
// ==========================================================
(function () {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  const count = document.querySelector(".project-count");
  if (!buttons.length || !cards.length) return;

  function applyFilter(filter) {
    let shown = 0;
    cards.forEach((card) => {
      const tags = (card.dataset.tags || "").split(" ");
      const match = filter === "all" || tags.includes(filter);
      card.hidden = !match;
      card.classList.remove("is-entering");
      if (match) {
        shown++;
        void card.offsetWidth; // restart the fade-in animation
        card.classList.add("is-entering");
      }
    });
    buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    if (count) count.textContent = `${shown} project${shown === 1 ? "" : "s"}`;
  }

  buttons.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));
  applyFilter("all");
})();

// ==========================================================
// Graph tabs inside project cards (e.g. DTMF)
// ==========================================================
document.querySelectorAll("[data-figure-tabs]").forEach((fig) => {
  const tabs = [...fig.querySelectorAll('[role="tab"]')];
  function select(tab) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next);
      next.focus();
    });
  });
});
