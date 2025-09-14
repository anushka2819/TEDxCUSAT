// Initialize AOS (Animate On Scroll)
document.addEventListener('DOMContentLoaded', function() {
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      once: true,
      offset: 100,
      easing: 'ease-out-cubic'
    });
  }
});

// Navigation functionality
class Navigation {
  constructor() {
    this.navbar = document.getElementById('navbar');
    this.mobileMenu = document.getElementById('mobileMenu');
    this.mobileNavOverlay = document.getElementById('mobileNavOverlay');
    this.navLinks = document.querySelectorAll('.nav-links a, .mobile-nav-links a');
    
    this.init();
  }

  init() {
    this.setupScrollEffect();
    this.setupMobileMenu();
    this.setupSmoothScrolling();
  }

  setupScrollEffect() {
    let ticking = false;
    
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          if (window.pageYOffset > 100) {
            this.navbar.classList.add('scrolled');
          } else {
            this.navbar.classList.remove('scrolled');
          }
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  setupMobileMenu() {
    if (this.mobileMenu && this.mobileNavOverlay) {
      this.mobileMenu.addEventListener('click', () => {
        this.toggleMobileMenu();
      });

      // Close mobile menu when clicking on overlay
      this.mobileNavOverlay.addEventListener('click', (e) => {
        if (e.target === this.mobileNavOverlay) {
          this.closeMobileMenu();
        }
      });

      // Close mobile menu on escape key
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.mobileNavOverlay.classList.contains('active')) {
          this.closeMobileMenu();
        }
      });
    }
  }

  toggleMobileMenu() {
    this.mobileMenu.classList.toggle('active');
    this.mobileNavOverlay.classList.toggle('active');
    
    // Prevent body scroll when menu is open
    if (this.mobileNavOverlay.classList.contains('active')) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  closeMobileMenu() {
    this.mobileMenu.classList.remove('active');
    this.mobileNavOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  setupSmoothScrolling() {
    this.navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        // Only handle internal links
        if (href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          
          if (target) {
            // Close mobile menu if open
            this.closeMobileMenu();
            
            // Smooth scroll to target
            const offsetTop = target.offsetTop - 80; // Account for fixed navbar
            
            window.scrollTo({
              top: offsetTop,
              behavior: 'smooth'
            });
          }
        }
      });
    });
  }
}

// Countdown Timer functionality
class CountdownTimer {
  constructor(targetDate) {
    this.targetDate = new Date(targetDate).getTime();
    this.timerElement = document.getElementById('timer');
    this.interval = null;
    
    if (this.timerElement) {
      this.start();
    }
  }

  start() {
    this.updateTimer();
    this.interval = setInterval(() => this.updateTimer(), 1000);
  }

  updateTimer() {
    const now = new Date().getTime();
    const distance = this.targetDate - now;

    if (distance < 0) {
      this.timerElement.innerHTML = 'Event has started! 🎉';
      if (this.interval) {
        clearInterval(this.interval);
      }
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    this.timerElement.innerHTML = `${days}d ${hours}h ${minutes}m ${seconds}s`;
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
    }
  }
}

// Statistics Counter Animation
class StatsCounter {
  constructor() {
    this.statsObserver = null;
    this.hasAnimated = false;
    this.init();
  }

  init() {
    const statsSection = document.querySelector('.tedx-stats');
    if (!statsSection) return;

    this.statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !this.hasAnimated) {
            this.animateStats();
            this.hasAnimated = true;
          }
        });
      },
      { threshold: 0.5 }
    );

    this.statsObserver.observe(statsSection);
  }

  animateStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
      const target = parseInt(stat.textContent.replace(/\D/g, ''));
      const suffix = stat.textContent.replace(/[0-9]/g, '');
      let current = 0;
      const increment = Math.ceil(target / 100);
      const duration = 2000; // 2 seconds
      const stepTime = duration / (target / increment);
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        stat.textContent = current.toLocaleString() + suffix;
      }, stepTime);
    });
  }
}

// Card Animations
class CardAnimations {
  constructor() {
    this.cards = document.querySelectorAll('.card');
    this.observer = null;
    this.init();
  }

  init() {
    if (this.cards.length === 0) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              entry.target.style.opacity = '1';
              entry.target.style.transform = 'translateY(0)';
            }, index * 100); // Staggered animation
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    // Set initial state and observe cards
    this.cards.forEach(card => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(50px)';
      card.style.transition = 'all 0.6s ease';
      this.observer.observe(card);
    });
  }
}

// Contact Form Handler
class ContactForm {
  constructor() {
    this.form = document.getElementById('contactForm');
    this.submitButton = null;
    
    if (this.form) {
      this.submitButton = this.form.querySelector('.submit-btn');
      this.init();
    }
  }

  init() {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    
    // Add input validation
    const inputs = this.form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearErrors(input));
    });
  }

  async handleSubmit(e) {
    e.preventDefault();
    
    if (!this.validateForm()) {
      return;
    }

    const formData = new FormData(this.form);
    const data = Object.fromEntries(formData);
    
    this.setLoading(true);
    
    try {
      // Simulate API call
      await this.submitData(data);
      this.showSuccess();
      this.form.reset();
    } catch (error) {
      this.showError('Something went wrong. Please try again.');
    } finally {
      this.setLoading(false);
    }
  }

  async submitData(data) {
    // Simulate network delay
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Form submitted:', data);
        resolve();
      }, 2000);
    });
  }

  validateForm() {
    const requiredFields = this.form.querySelectorAll('[required]');
    let isValid = true;

    requiredFields.forEach(field => {
      if (!this.validateField(field)) {
        isValid = false;
      }
    });

    return isValid;
  }

  validateField(field) {
    const value = field.value.trim();
    let isValid = true;
    let errorMessage = '';

    // Clear previous errors
    this.clearErrors(field);

    if (field.hasAttribute('required') && !value) {
      errorMessage = 'This field is required';
      isValid = false;
    } else if (field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        errorMessage = 'Please enter a valid email address';
        isValid = false;
      }
    }

    if (!isValid) {
      this.showFieldError(field, errorMessage);
    }

    return isValid;
  }

  showFieldError(field, message) {
    field.style.borderColor = '#e62b1e';
    
    let errorElement = field.parentNode.querySelector('.error-message');
    if (!errorElement) {
      errorElement = document.createElement('div');
      errorElement.className = 'error-message';
      errorElement.style.cssText = 'color: #e62b1e; font-size: 0.8rem; margin-top: 0.25rem;';
      field.parentNode.appendChild(errorElement);
    }
    
    errorElement.textContent = message;
  }

  clearErrors(field) {
    field.style.borderColor = '';
    const errorElement = field.parentNode.querySelector('.error-message');
    if (errorElement) {
      errorElement.remove();
    }
  }

  setLoading(isLoading) {
    if (isLoading) {
      this.submitButton.disabled = true;
      this.submitButton.textContent = 'Sending...';
    } else {
      this.submitButton.disabled = false;
      this.submitButton.textContent = 'Subscribe to Updates';
    }
  }

  showSuccess() {
    // Create and show success message
    const successMessage = document.createElement('div');
    successMessage.className = 'success-message';
    successMessage.style.cssText = `
      background: rgba(46, 160, 67, 0.1);
      border: 1px solid rgba(46, 160, 67, 0.3);
      color: #2ea043;
      padding: 1rem;
      border-radius: 10px;
      margin-top: 1rem;
      text-align: center;
    `;
    successMessage.textContent = 'Thank you! We\'ll be in touch soon.';
    
    this.form.appendChild(successMessage);
    
    setTimeout(() => {
      successMessage.remove();
    }, 5000);
  }

  showError(message) {
    const errorMessage = document.createElement('div');
    errorMessage.className = 'error-message';
    errorMessage.style.cssText = `
      background: rgba(230, 43, 30, 0.1);
      border: 1px solid rgba(230, 43, 30, 0.3);
      color: #e62b1e;
      padding: 1rem;
      border-radius: 10px;
      margin-top: 1rem;
      text-align: center;
    `;
    errorMessage.textContent = message;
    
    this.form.appendChild(errorMessage);
    
    setTimeout(() => {
      errorMessage.remove();
    }, 5000);
  }
}

// Parallax Effects
class ParallaxEffects {
  constructor() {
    this.hero = document.querySelector('.hero');
    this.isEnabled = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    if (this.isEnabled && this.hero) {
      this.init();
    }
  }

  init() {
    let ticking = false;
    
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          this.updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  updateParallax() {
    const scrolled = window.pageYOffset;
    const heroHeight = this.hero.offsetHeight;
    
    // Only apply parallax while hero is visible
    if (scrolled < heroHeight) {
      const translateY = scrolled * 0.5;
      this.hero.style.transform = `translateY(${translateY}px)`;
    }
  }
}

// Image Loading Handler
class ImageLoader {
  constructor() {
    this.images = document.querySelectorAll('img');
    this.init();
  }

  init() {
    this.images.forEach(img => {
      // Add loading placeholder
      img.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
      
      // Handle load success
      img.addEventListener('load', () => {
        img.style.backgroundColor = '';
        img.style.opacity = '1';
      });
      
      // Handle load error
      img.addEventListener('error', () => {
        img.style.display = 'none';
        console.warn(`Failed to load image: ${img.src}`);
      });
    });
  }
}

// Responsive Handler
class ResponsiveHandler {
  constructor() {
    this.breakpoints = {
      mobile: 768,
      tablet: 1024
    };
    
    this.init();
  }

  init() {
    window.addEventListener('resize', this.debounce(() => {
      this.handleResize();
    }, 250));
    
    // Initial check
    this.handleResize();
  }

  handleResize() {
    const width = window.innerWidth;
    
    // Handle navigation visibility
    const navLinks = document.querySelector('.nav-links');
    const mobileNavOverlay = document.getElementById('mobileNavOverlay');
    
    if (width > this.breakpoints.mobile) {
      if (navLinks) navLinks.style.display = 'flex';
      if (mobileNavOverlay) {
        mobileNavOverlay.classList.remove('active');
        document.body.style.overflow = '';
      }
    }
  }

  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }
}

// Performance Monitor
class PerformanceMonitor {
  constructor() {
    this.observer = null;
    this.init();
  }

  init() {
    // Lazy load images that are not immediately visible
    this.setupLazyLoading();
    
    // Monitor performance
    if ('PerformanceObserver' in window) {
      this.setupPerformanceObserver();
    }
  }

  setupLazyLoading() {
    const images = document.querySelectorAll('img[src*="unsplash"]');
    
    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.classList.add('loaded');
            observer.unobserve(img);
          }
        });
      });

      images.forEach(img => imageObserver.observe(img));
    }
  }

  setupPerformanceObserver() {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        entries.forEach(entry => {
          if (entry.entryType === 'largest-contentful-paint') {
            console.log('LCP:', entry.startTime);
          }
        });
      });

      observer.observe({ entryTypes: ['largest-contentful-paint'] });
    } catch (e) {
      console.warn('Performance observer not supported');
    }
  }
}

// Initialize all components when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
  // Initialize core functionality
  new Navigation();
  new CountdownTimer('2025-12-31T10:00:00');
  new StatsCounter();
  new CardAnimations();
  new ContactForm();
  new ParallaxEffects();
  new ImageLoader();
  new ResponsiveHandler();
  new PerformanceMonitor();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', function() {
  if (document.hidden) {
    // Pause animations when page is not visible
    document.body.classList.add('page-hidden');
  } else {
    document.body.classList.remove('page-hidden');
  }
});

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js')
      .then(function(registration) {
        console.log('ServiceWorker registration successful');
      })
      .catch(function(err) {
        console.log('ServiceWorker registration failed');
      });
  });
}