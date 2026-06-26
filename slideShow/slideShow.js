const $ = (id) => document.getElementById(id);

let bnrCntr = 0;
let slides = [];
let timer = null;
let isPaused = false;

const showError = (msg) => {
  const box = $("error_box");
  if (box) {
    box.style.display = "block";
    box.textContent = msg;
  }
  console.error(msg);
};

const normalizeSlides = (data) => {
  // Accept either:
  // 1) { vacation_spots: [...] }  (your current JSON)
  // 2) [...]                     (simple array)
  const arr = Array.isArray(data) ? data : data?.vacation_spots;
  if (!Array.isArray(arr)) return [];

  return arr
    .map((s) => ({
      image_url: s.image_url,
      link_url: s.link_url,
      caption: s.caption,
    }))
    .filter((s) => s.image_url && s.link_url && s.caption);
};

const renderSlide = (slide) => {
  const img = $("slide_image");
  const link = $("slide_link");
  const caption = $("slide_text");

  if (!img || !link || !caption) return;

  img.src = slide.image_url;
  img.alt = slide.caption;

  // Fade-in reset trick
  img.classList.remove("fade-in");
  void img.offsetWidth;
  img.classList.add("fade-in");

  link.href = slide.link_url;
  link.setAttribute("aria-label", `Open: ${slide.caption}`);

  caption.textContent = slide.caption;
};

const scheduleNext = () => {
  clearTimeout(timer);
  timer = setTimeout(cycle, 3000);
};

const cycle = () => {
  if (isPaused) return;
  if (!slides.length) return;

  const current = slides[bnrCntr];
  renderSlide(current);

  bnrCntr = (bnrCntr + 1) % slides.length;
  scheduleNext();
};

const pauseSlideshow = () => {
  isPaused = true;
  clearTimeout(timer);

  const btn = $("btnToggle");
  if (btn) {
    btn.textContent = "Continue";
    btn.classList.add("paused");
    btn.setAttribute("aria-pressed", "true");
  }
};

const resumeSlideshow = () => {
  isPaused = false;

  const btn = $("btnToggle");
  if (btn) {
    btn.textContent = "Pause";
    btn.classList.remove("paused");
    btn.setAttribute("aria-pressed", "false");
  }

  // Immediately continue cycling
  cycle();
};

const setupControls = () => {
  const btn = $("btnToggle");
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (isPaused) resumeSlideshow();
    else pauseSlideshow();
  });
};

const loadSlides = async () => {
  try {
    const response = await fetch("slideShow.json", { cache: "no-store" });
    if (!response.ok) {
      showError(
        "Could not load slideShow.json. Make sure you're running a local server (not file://).",
      );
      return;
    }

    const data = await response.json();
    slides = normalizeSlides(data);

    if (!slides.length) {
      showError(
        "No valid slides found. Check slideShow.json keys: image_url, link_url, caption.",
      );
      return;
    }

    setupControls();

    // Start on first slide immediately
    bnrCntr = 0;
    isPaused = false;
    cycle();
  } catch (err) {
    showError(
      "Error loading slideshow. If you opened index.html directly, fetch() will fail. Use a local server.",
    );
    console.error(err);
  }
};

document.addEventListener("DOMContentLoaded", loadSlides);
