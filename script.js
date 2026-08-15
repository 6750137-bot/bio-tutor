/* ============================================================
   ห้องเรียนชีวะ — main script
   ============================================================ */

'use strict';

/* ============================================================
   1. NAVBAR — scroll shadow + active link highlight
   ============================================================ */
const navbar   = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id], div[id]');
const navLinks = document.querySelectorAll('.nav-links a');
const backToTop = document.getElementById('backToTop');

window.addEventListener('scroll', () => {
  // shadow when scrolled
  navbar.classList.toggle('scrolled', window.scrollY > 20);

  // back-to-top visibility
  if (backToTop) backToTop.classList.toggle('visible', window.scrollY > 360);

  // active nav link
  let current = '';
  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - 100) current = sec.id;
  });
  navLinks.forEach(a => {
    a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
  });
}, { passive: true });


/* ============================================================
   2. MOBILE NAV — hamburger drawer
   ============================================================ */
const hamburger = document.getElementById('hamburger');

// Create drawer dynamically so it lives outside nav-wrap flow
const drawer = document.createElement('div');
drawer.className = 'nav-drawer';
drawer.id = 'navDrawer';

// Clone nav links into drawer
const linkSources = [
  ['#about',        'ผู้สอน'],
  ['#courses',      'คอร์สเรียน'],
  ['#method',       'วิธีสอน'],
  ['#testimonials', 'รีวิว'],
  ['#resources',    'คลังความรู้'],
  ['#pricing',      'ราคา'],
  ['#faq',          'FAQ'],
  ['#contact',      'จองคอร์สเรียน'],
];
linkSources.forEach(([href, label]) => {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  drawer.appendChild(a);
});

navbar.insertAdjacentElement('afterend', drawer);

hamburger.addEventListener('click', () => {
  const isOpen = drawer.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

// close drawer on link click
drawer.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    drawer.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', false);
  });
});

// close on outside click
document.addEventListener('click', e => {
  if (!navbar.contains(e.target) && !drawer.contains(e.target)) {
    drawer.classList.remove('open');
    hamburger.classList.remove('open');
  }
});


/* ============================================================
   3. SCROLL REVEAL — Intersection Observer
   ============================================================ */
const aosEls = document.querySelectorAll('[data-aos]');

const aosObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('aos-in');
      aosObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

aosEls.forEach(el => aosObserver.observe(el));


/* ============================================================
   4. FAQ ACCORDION
   ============================================================ */
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-q');
  const ans = item.querySelector('.faq-a');
  if (!btn || !ans) return;

  btn.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');

    // close all
    document.querySelectorAll('.faq-item.open').forEach(open => {
      open.classList.remove('open');
      open.querySelector('.faq-a').style.maxHeight = null;
    });

    // open clicked (if wasn't already open)
    if (!isOpen) {
      item.classList.add('open');
      ans.style.maxHeight = ans.scrollHeight + 'px';
    }
  });
});


/* ============================================================
   5. QUIZ — multi-question with score tracking
   ============================================================ */
let quizScore    = 0;
let quizAnswered = 0;
const TOTAL_Q    = 3;

const scoreEl    = document.getElementById('quizScore');
const totalEl    = document.getElementById('quizTotal');
const container  = document.getElementById('quizContainer');

function showSlide(q) {
  document.querySelectorAll('.q-slide').forEach(s => s.classList.remove('active'));
  const target = container
    ? container.querySelector(`[data-q="${q}"]`)
    : null;
  if (target) target.classList.add('active');
}

function showResult() {
  const resultTitle = document.getElementById('resultTitle');
  const resultDesc  = document.getElementById('resultDesc');

  let title, desc;
  if (quizScore === TOTAL_Q) {
    title = `🎉 ยอดเยี่ยม! ${quizScore}/${TOTAL_Q} ข้อ`;
    desc  = 'เก่งมากเลย! พื้นฐานดีมาก ลองเรียนคอร์สขั้นสูงเพื่อต่อยอดได้เลย';
  } else if (quizScore >= 2) {
    title = `👍 ดีมาก! ${quizScore}/${TOTAL_Q} ข้อ`;
    desc  = 'พื้นฐานโอเคแล้ว มีบางส่วนที่ทบทวนเพิ่มได้ ติดต่อมาคุยกันได้เลย';
  } else {
    title = `📚 ${quizScore}/${TOTAL_Q} ข้อ — ยังมีที่พัฒนาได้`;
    desc  = 'ไม่เป็นไร! คอร์สปูพื้นฐานของเราเหมาะกับคุณมาก เริ่มจากศูนย์ได้เลย';
  }

  if (resultTitle) resultTitle.textContent = title;
  if (resultDesc)  resultDesc.textContent  = desc;
  showSlide('result');
}

// attach handlers to all quiz options
document.querySelectorAll('.q-slide[data-q]').forEach(slide => {
  const qNum    = slide.dataset.q;
  if (qNum === 'result') return;

  const opts     = slide.querySelectorAll('.q-opt');
  const feedback = slide.querySelector('.q-feedback');

  opts.forEach(opt => {
    opt.addEventListener('click', () => {
      const correct = opt.dataset.correct === 'true';

      // disable all options
      opts.forEach(o => (o.disabled = true));

      // mark answer
      opt.classList.add(correct ? 'correct' : 'wrong');
      if (!correct) {
        // highlight correct one
        opts.forEach(o => {
          if (o.dataset.correct === 'true') o.classList.add('correct');
        });
      }

      // feedback text
      if (feedback) {
        feedback.textContent = correct
          ? '✓ ถูกต้อง!'
          : '✕ ยังไม่ถูก — ลองดูคำตอบที่ถูกต้องด้านบน';
      }

      if (correct) quizScore++;
      quizAnswered++;
      if (scoreEl) scoreEl.textContent = quizScore;

      // move to next slide after short delay
      setTimeout(() => {
        const next = parseInt(qNum) + 1;
        if (next <= TOTAL_Q) {
          showSlide(next);
        } else {
          showResult();
        }
      }, 900);
    });
  });
});

// reset quiz
const resetBtn = document.getElementById('quizReset');
if (resetBtn) {
  resetBtn.addEventListener('click', () => {
    quizScore    = 0;
    quizAnswered = 0;
    if (scoreEl) scoreEl.textContent = '0';

    // re-enable all options, remove class marks
    document.querySelectorAll('.q-opt').forEach(o => {
      o.disabled = false;
      o.classList.remove('correct', 'wrong');
    });
    // clear feedbacks
    document.querySelectorAll('.q-feedback').forEach(f => (f.textContent = ''));

    showSlide(1);
  });
}


/* ============================================================
   6. CONTACT FORM — validation + mock submit
   ============================================================ */
const contactForm   = document.getElementById('contactForm');
const formSuccess   = document.getElementById('formSuccess');

if (contactForm) {
  contactForm.addEventListener('submit', e => {
    e.preventDefault();

    const submitBtn = contactForm.querySelector('[type="submit"]');
    const original  = submitBtn.innerHTML;

    // loading state
    submitBtn.disabled     = true;
    submitBtn.innerHTML    = 'กำลังส่ง...';

    // simulate async (replace with real fetch/POST when backend is ready)
    setTimeout(() => {
      submitBtn.disabled  = false;
      submitBtn.innerHTML = original;
      contactForm.reset();

      if (formSuccess) {
        formSuccess.style.display = 'block';
        setTimeout(() => (formSuccess.style.display = 'none'), 5000);
      }
    }, 1200);
  });

  // live validation feedback
  contactForm.querySelectorAll('input[required], select[required]').forEach(field => {
    field.addEventListener('blur', () => {
      const empty = !field.value.trim();
      field.style.borderColor = empty ? 'var(--rust-light)' : 'var(--sage)';
    });
    field.addEventListener('focus', () => {
      field.style.borderColor = '';
    });
  });
}


/* ============================================================
   7. BACK TO TOP
   ============================================================ */
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


/* ============================================================
   8. SMOOTH SCROLL for all anchor links (fallback for older browsers)
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href');
    if (id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const offset = navbar ? navbar.offsetHeight : 0;
    const top    = target.getBoundingClientRect().top + window.scrollY - offset - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});


/* ============================================================
   9. HERO STAT COUNTER — count-up animation
   ============================================================ */
function animateCount(el, target, suffix = '') {
  let start     = 0;
  const duration = 1400;
  const step     = 16;
  const increment = target / (duration / step);

  const timer = setInterval(() => {
    start += increment;
    if (start >= target) {
      el.textContent = target + suffix;
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(start) + suffix;
    }
  }, step);
}

// observe hero stats
const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  const statsData = [
    { selector: '.stat:nth-child(1) strong', value: 7,   suffix: ' ปี' },
    { selector: '.stat:nth-child(3) strong', value: 240, suffix: '+'  },
    { selector: '.stat:nth-child(5) strong', value: 92,  suffix: '%'  },
  ];

  const statObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        statsData.forEach(({ selector, value, suffix }) => {
          const el = document.querySelector(selector);
          if (el) animateCount(el, value, suffix);
        });
        statObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statObserver.observe(heroStats);
}


/* ============================================================
   10. COURSE CARD — keyboard navigation a11y
   ============================================================ */
document.querySelectorAll('.course-card').forEach(card => {
  card.setAttribute('tabindex', '0');
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      const link = card.querySelector('.btn-card');
      if (link) link.click();
    }
  });
});


/* ============================================================
   11. PRICING TOGGLE — monthly / term switch
   ============================================================ */
(function () {
  const toggle   = document.getElementById('pricingToggle');
  if (!toggle) return;

  const tabs     = toggle.querySelectorAll('.ptab');
  let   current  = 'monthly';

  // format number with commas
  function fmt(n) {
    return Number(n).toLocaleString('th-TH');
  }

  function updatePrices(freq) {
    document.querySelectorAll('.pc-price').forEach(el => {
      const raw = el.dataset[freq]; // e.g. "600" or "ฟรี"

      const numEl = el.querySelector('.pc-num');
      const curEl = el.querySelector('.pc-currency');

      if (!numEl) {
        // text price (ฟรี / custom) — nothing to animate
        return;
      }

      const isText = isNaN(Number(raw));
      if (isText) {
        numEl.textContent = raw;
        if (curEl) curEl.style.display = 'none';
      } else {
        if (curEl) curEl.style.display = '';
        // flip animation
        numEl.classList.remove('flipping');
        void numEl.offsetWidth; // reflow
        numEl.classList.add('flipping');
        numEl.addEventListener('animationend', () => {
          numEl.textContent = fmt(raw);
          numEl.classList.remove('flipping');
        }, { once: true });
      }
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      if (tab.dataset.freq === current) return;
      current = tab.dataset.freq;

      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      updatePrices(current);
    });
  });
})();


/* ============================================================
   12. 3D TILT — COURSE CARDS
   ============================================================ */
(function () {
  const MAX_TILT    = 12;   // degrees max tilt
  const SCALE_HOVER = 1.04; // scale up on hover

  function initTilt(card) {
    const glare = card.querySelector('.tilt-glare');

    card.addEventListener('mouseenter', () => {
      card.classList.add('tilting');
      card.classList.remove('resetting');
    });

    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2); // -1 … +1
      const dy     = (e.clientY - cy) / (rect.height / 2); // -1 … +1

      const rotateX = -dy * MAX_TILT;
      const rotateY =  dx * MAX_TILT;

      card.style.transform =
        `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(${SCALE_HOVER},${SCALE_HOVER},${SCALE_HOVER})`;

      // move glare radial centre to match cursor
      if (glare) {
        const glareX = ((e.clientX - rect.left) / rect.width)  * 100;
        const glareY = ((e.clientY - rect.top)  / rect.height) * 100;
        glare.style.background =
          `radial-gradient(circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 60%)`;
      }

      // dynamic shadow direction
      const shadowX = rotateY * 1.5;
      const shadowY = -rotateX * 1.5;
      card.style.boxShadow =
        `${shadowX}px ${shadowY + 24}px 48px rgba(23,37,27,0.18),
         0 4px 16px rgba(23,37,27,0.08)`;
    });

    card.addEventListener('mouseleave', () => {
      card.classList.remove('tilting');
      card.classList.add('resetting');
      card.style.transform = '';
      card.style.boxShadow = '';
      if (glare) glare.style.background = '';

      card.addEventListener('transitionend', () => {
        card.classList.remove('resetting');
      }, { once: true });
    });
  }

  // only on non-touch devices
  if (!window.matchMedia('(hover: none)').matches) {
    document.querySelectorAll('.course-card').forEach(initTilt);
  }
})();
