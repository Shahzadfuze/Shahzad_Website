
const phrases = [
  "Electrical and Computer Engineering Major",
  "IEEE President @ Temple University",
  "Machine Learning Enthusiast",
  "Dark Souls 3 Lover",
  "Fencer 🤺"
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

const images = [
  './images/cover_page.JPG',
  './images/Fencing-Image.jpg',
  './images/fire.JPEG'
  // add as many as you want here
];

let currentIndex = 0;
const carouselImg = document.getElementById('carousel-img');
const prevBtn = document.querySelector('.carousel-btn.prev');
const nextBtn = document.querySelector('.carousel-btn.next');

function showImage(index) {
  currentIndex = (index + images.length) % images.length; // wraps around
  carouselImg.src = images[currentIndex];
}

prevBtn.addEventListener('click', () => showImage(currentIndex - 1));
nextBtn.addEventListener('click', () => showImage(currentIndex + 1));
