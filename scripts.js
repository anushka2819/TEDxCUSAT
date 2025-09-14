// Countdown Timer
const eventDate = new Date('2025-12-01T09:00:00'); // Set your event date & time here

function updateCountdown() {
  const now = new Date();
  const diff = eventDate - now;

  if (diff <= 0) {
    document.getElementById('timer').textContent = "Event Started!";
    clearInterval(timerInterval);
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  document.getElementById('timer').textContent =
    `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

const timerInterval = setInterval(updateCountdown, 1000);
updateCountdown();


// GSAP Animation for Speaker Cards
gsap.from(".card", {
  opacity: 0,
  y: 50,
  stagger: 0.3,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".speaker-cards",
    start: "top 80%",
  },
});

// Smooth Scroll for navbar links (fallback if browser does not support CSS scroll-behavior)
document.querySelectorAll('.nav-links a').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    const targetID = this.getAttribute('href').substring(1);
    const target = document.getElementById(targetID);
    if (target) {
      window.scrollTo({
        top: target.offsetTop - 55, // offset for fixed navbar height
        behavior: 'smooth'
      });
    }
  });
});
