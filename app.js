(function(){
  const s = window.SITE_CONFIG || {};

  function setText() {
    document.querySelectorAll('[data-field]').forEach(el => {
      const k = el.dataset.field;
      if (s[k] !== undefined) {
        el.textContent = s[k];
      }
    });
  }

  function renderShared() {
    document.querySelectorAll('[data-brand]').forEach(el => {
      el.textContent = s.brandName || s.companyName || '모두종합환경';
    });

    document.querySelectorAll('[data-year]').forEach(el => {
      el.textContent = new Date().getFullYear();
    });

    document.querySelectorAll('[data-email-link]').forEach(el => {
      if (s.supportEmail) {
        el.href = 'mailto:' + s.supportEmail;
        el.textContent = s.supportEmail;
      } else {
        el.removeAttribute('href');
        el.textContent = '지원 이메일 미등록';
        el.classList.add('status');
      }
    });

    document.querySelectorAll('[data-phone-link]').forEach(el => {
      if (s.supportPhone) {
        el.href = 'tel:' + s.supportPhone.replace(/[^+0-9]/g, '');
        el.textContent = s.supportPhone;
      } else {
        el.removeAttribute('href');
        el.textContent = '전화번호 미등록';
        el.classList.add('status');
      }
    });

    // App Store & Google Play links
    document.querySelectorAll('[data-store-link="android"]').forEach(el => {
      el.href = s.playStoreUrl || '#download-android';
    });
    document.querySelectorAll('[data-store-link="ios"]').forEach(el => {
      el.href = s.appStoreUrl || '#download-ios';
    });
  }

  function renderReviews() {
    const container = document.querySelector('[data-reviews-container]');
    if (!container || !Array.isArray(s.reviews) || s.reviews.length === 0) return;

    // If reviews container is present, render from config.js
    container.innerHTML = s.reviews.map(rev => `
      <article class="review-card">
        <div class="review-card-top">
          <span class="review-badge">${rev.industry || '현장 사장님'}</span>
          <div class="review-stars" aria-label="5점 만점">★★★★★</div>
        </div>
        <h3 class="review-title">“${rev.title || ''}”</h3>
        <p class="review-content">${rev.content || ''}</p>
        <div class="review-author">
          <div class="author-avatar">${(rev.author || '사장님').charAt(0)}</div>
          <div class="author-info">
            <strong>${rev.author || '고객사 대표님'}</strong>
            <span>실사용자 인증</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  function initSlider() {
    const track = document.querySelector('.step-slider-track');
    const prevBtn = document.querySelector('.slider-btn.prev');
    const nextBtn = document.querySelector('.slider-btn.next');
    const dots = document.querySelectorAll('.slider-dot');

    if (!track) return;

    function getCardWidth() {
      const card = track.querySelector('.step-card');
      if (!card) return 320;
      const style = window.getComputedStyle(track);
      const gap = parseFloat(style.gap) || 20;
      return card.offsetWidth + gap;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        track.scrollBy({ left: -getCardWidth(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: getCardWidth(), behavior: 'smooth' });
      });
    }

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        const cards = track.querySelectorAll('.step-card');
        if (cards[idx]) {
          cards[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
        }
      });
    });

    let scrollTimeout;
    track.addEventListener('scroll', () => {
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        const cardWidth = getCardWidth();
        const activeIndex = Math.min(
          dots.length - 1,
          Math.max(0, Math.round(track.scrollLeft / cardWidth))
        );
        dots.forEach((dot, idx) => {
          dot.classList.toggle('active', idx === activeIndex);
        });
      }, 60);
    }, { passive: true });
  }

  function readiness() {
    const bad = !s.supportEmail || !s.privacyEffectiveDate ||
      ['privacyCollected', 'privacyPurpose', 'privacyRetention', 'privacyThirdParties'].some(k => (s[k] || '').includes('[확인 필요]'));
    document.querySelectorAll('[data-setup-warning]').forEach(el => {
      el.hidden = !bad;
    });
  }

  // Mobile Sticky CTA smooth scroll / action
  function initStickyCTA() {
    const stickyBtn = document.querySelector('.mobile-sticky-btn');
    if (stickyBtn) {
      stickyBtn.addEventListener('click', (e) => {
        const target = document.querySelector('#pricing') || document.querySelector('#hero-cta');
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    setText();
    renderShared();
    renderReviews();
    initSlider();
    readiness();
    initStickyCTA();
  });

  // Run immediately in case DOM is already ready
  setText();
  renderShared();
  renderReviews();
  initSlider();
  readiness();
  initStickyCTA();
})();
