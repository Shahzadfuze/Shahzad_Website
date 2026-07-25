
const phrases = [
  "Electrical and Computer Engineering Major",
  "IEEE President @ Temple University",
  "Machine Learning Enthusiast",
  "Dark Souls 3 Lover",
  "Fencer 🤺",
  "Alan L. Kirsch Student Member Award Recipent",
  "Dr. Brian & Susan Butz Endowed Scholarship Recipent"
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
// Reusable Carousel Function
function createCarousel(carouselId, imageId, images) {
    const carousel = document.getElementById(carouselId);
    const img = document.getElementById(imageId);

    // Exit if this carousel doesn't exist on the page
    if (!carousel || !img) return;

    let currentIndex = 0;

    const prevBtn = carousel.querySelector(".prev");
    const nextBtn = carousel.querySelector(".next");

    function showImage(index) {
        currentIndex = (index + images.length) % images.length;
        img.src = images[currentIndex];
    }

    prevBtn.addEventListener("click", () => {
        showImage(currentIndex - 1);
    });

    nextBtn.addEventListener("click", () => {
        showImage(currentIndex + 1);
    });

    // Show the first image
    showImage(0);
}

// Home Page Carousel
createCarousel("cover-carousel", "carousel-img", [
    "./images/cover_page.JPG",
    "./images/Fencing-Image.jpg",
    "./images/fire.JPEG"
]);

// Projects Carousel
createCarousel("project-carousel", "project-carousel-img", [
    "./images/zumobot.JPG",
    "./images/Mini-Pupper.jpg"
]);
