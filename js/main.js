// ===== HEADER SCROLL EFFECT =====
const header = document.querySelector('.header');
const backToTop = document.querySelector('.back-to-top');

window.addEventListener('scroll', () => {
  if (window.scrollY > 80) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  if (window.scrollY > 500) {
    backToTop.classList.add('visible');
  } else {
    backToTop.classList.remove('visible');
  }
});

// ===== MOBILE NAVIGATION =====
const hamburger = document.querySelector('.hamburger');
const mobileNav = document.querySelector('.mobile-nav');
const mobileNavOverlay = document.querySelector('.mobile-nav-overlay');
const mobileNavLinks = document.querySelectorAll('.mobile-nav a');

function toggleMobileNav() {
  hamburger.classList.toggle('active');
  mobileNav.classList.toggle('active');
  mobileNavOverlay.classList.toggle('active');
  document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
}

hamburger.addEventListener('click', toggleMobileNav);
mobileNavOverlay.addEventListener('click', toggleMobileNav);
mobileNavLinks.forEach(link => {
  link.addEventListener('click', () => {
    if (mobileNav.classList.contains('active')) {
      toggleMobileNav();
    }
  });
});

// ===== SMOOTH SCROLL =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      const offset = 80;
      const position = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: position, behavior: 'smooth' });
    }
  });
});

// ===== SCROLL ANIMATIONS =====
const observerOptions = {
  threshold: 0.05,
  rootMargin: '0px 0px 0px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

const fadeElements = document.querySelectorAll('.fade-in, .fade-in-left, .fade-in-right');
fadeElements.forEach(el => {
  observer.observe(el);
});

// Fallback: reveal all elements after 3 seconds in case observer doesn't fire
setTimeout(() => {
  fadeElements.forEach(el => el.classList.add('visible'));
}, 3000);

// ===== COUNTER ANIMATION =====
function animateCounter(el) {
  const target = parseInt(el.getAttribute('data-count'));
  const suffix = el.getAttribute('data-suffix') || '';
  const duration = 2000;
  const step = target / (duration / 16);
  let current = 0;

  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = Math.floor(current).toLocaleString() + suffix;
  }, 16);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => {
  counterObserver.observe(el);
});

// ===== QUOTE CALCULATOR =====
const quoteItems = {
  domestic: [
    { id: 'general-waste', name: 'General Waste Bin (240L)', price: 6 },
    { id: 'recycling', name: 'Recycling Bin', price: 6 },
    { id: 'garden-waste', name: 'Garden Waste Bin', price: 6 },
    { id: 'food-caddy', name: 'Food Waste Caddy', price: 3 },
    { id: 'recycling-box', name: 'Recycling Box / Crate', price: 4 }
  ],
  commercial: [
    { id: 'comm-240', name: 'Commercial Bin (240L)', price: 10 },
    { id: 'comm-660', name: 'Commercial Bin (660L)', price: 20 },
    { id: 'comm-1100', name: 'Commercial Bin (1100L)', price: 30 }
  ]
};

const frequencyMeta = {
  'one-off': { multiplier: 1, label: 'One-off clean', priceLabel: 'Estimated Total' },
  'monthly': { multiplier: 0.7, label: 'Every 4 weeks (30% off)', priceLabel: 'Per Clean (every 4 weeks)' },
  'fortnightly': { multiplier: 0.65, label: 'Every 2 weeks (35% off)', priceLabel: 'Per Clean (every 2 weeks)' }
};

let selections = {};
let currentFrequency = 'one-off';

function getFrequency() {
  const checked = document.querySelector('input[name="frequency"]:checked');
  return checked ? checked.value : 'one-off';
}

function updateQuoteSummary() {
  const summaryItems = document.getElementById('summary-items');
  const summaryTotal = document.getElementById('summary-total-price');
  const summaryDiscount = document.getElementById('summary-discount');
  const summaryDiscountRow = document.getElementById('summary-discount-row');
  const summaryEmpty = document.getElementById('summary-empty');
  const summaryTotalLabel = document.getElementById('summary-total-label');
  const hiddenQuoteDetails = document.getElementById('hidden-quote-details');
  const hiddenFrequency = document.getElementById('hidden-frequency');

  currentFrequency = getFrequency();
  const meta = frequencyMeta[currentFrequency];

  if (hiddenFrequency) hiddenFrequency.value = meta.label;
  if (summaryTotalLabel) summaryTotalLabel.textContent = meta.priceLabel;

  const items = Object.values(selections).filter(s => s.qty > 0);

  if (items.length === 0) {
    summaryItems.innerHTML = '';
    summaryEmpty.style.display = 'block';
    summaryTotal.textContent = '£0';
    summaryDiscountRow.style.display = 'none';
    if (hiddenQuoteDetails) hiddenQuoteDetails.value = '';
    return;
  }

  summaryEmpty.style.display = 'none';

  let subtotal = 0;
  let html = '';
  let detailsText = `Plan: ${meta.label}\n\n`;

  items.forEach(item => {
    const lineTotal = item.price * item.qty;
    subtotal += lineTotal;
    const qtyLabel = item.qty > 1 ? ` x${item.qty}` : '';
    html += `
      <div class="summary-item">
        <span class="item-name">${item.name}${qtyLabel}</span>
        <span class="item-price">£${lineTotal}</span>
      </div>
    `;
    detailsText += `${item.name} x${item.qty} = £${lineTotal}\n`;
  });

  summaryItems.innerHTML = html;

  const discountRate = 1 - meta.multiplier;
  const discountAmount = Math.round(subtotal * discountRate);
  const total = subtotal - discountAmount;

  if (discountRate > 0) {
    summaryDiscountRow.style.display = 'flex';
    summaryDiscount.textContent = `-£${discountAmount}`;
    document.getElementById('summary-discount-label').textContent = `Plan discount (${Math.round(discountRate * 100)}%)`;
  } else {
    summaryDiscountRow.style.display = 'none';
  }

  summaryTotal.textContent = `£${total}`;

  if (hiddenQuoteDetails) {
    let fullDetails = detailsText;
    fullDetails += `\nSubtotal: £${subtotal}`;
    if (discountRate > 0) {
      fullDetails += `\nPlan discount (${Math.round(discountRate * 100)}%): -£${discountAmount}`;
    }
    fullDetails += `\nTotal: £${total}`;
    hiddenQuoteDetails.value = fullDetails;
  }

  const hiddenTotal = document.getElementById('hidden-quote-total');
  if (hiddenTotal) {
    hiddenTotal.value = `£${total}`;
  }
}

function changeQty(itemId, delta) {
  const item = [...quoteItems.domestic, ...quoteItems.commercial].find(i => i.id === itemId);
  if (!item) return;

  if (!selections[itemId]) {
    selections[itemId] = { name: item.name, price: item.price, qty: 0 };
  }

  selections[itemId].qty = Math.max(0, selections[itemId].qty + delta);

  const qtyDisplay = document.querySelector(`[data-qty="${itemId}"]`);
  if (qtyDisplay) {
    qtyDisplay.textContent = selections[itemId].qty;
  }

  const quoteItemEl = document.querySelector(`[data-item="${itemId}"]`);
  if (quoteItemEl) {
    quoteItemEl.classList.toggle('selected', selections[itemId].qty > 0);
  }

  updateQuoteSummary();
}

// Listen for frequency changes
document.addEventListener('change', (e) => {
  if (e.target.matches('input[name="frequency"]')) {
    updateQuoteSummary();
  }
});

// ===== CONTACT FORM HANDLING =====
function setupFormSubmission(formId) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', function(e) {
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    }
  });
}

// ===== ACTIVE NAV LINK ON SCROLL =====
const sections = document.querySelectorAll('section[id]');

function updateActiveNav() {
  const scrollPos = window.scrollY + 100;

  sections.forEach(section => {
    const top = section.offsetTop;
    const height = section.offsetHeight;
    const id = section.getAttribute('id');

    if (scrollPos >= top && scrollPos < top + height) {
      document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
      const activeLink = document.querySelector(`.nav-links a[href="#${id}"]`);
      if (activeLink) activeLink.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateActiveNav);

// ===== BACK TO TOP =====
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ===== INITIALIZE =====
document.addEventListener('DOMContentLoaded', () => {
  setupFormSubmission('contact-form');
  setupFormSubmission('quote-form');

  window.dispatchEvent(new Event('scroll'));
});
