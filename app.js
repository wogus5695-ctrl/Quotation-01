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
      el.href = s.playStoreUrl || 'https://play.google.com/store/apps/details?id=com.acem11ko.quote_app';
      el.target = '_blank';
      el.rel = 'noopener';
    });
    document.querySelectorAll('[data-store-link="ios"]').forEach(el => {
      el.href = s.appStoreUrl || 'https://apps.apple.com/kr/app/id6829649704';
      el.target = '_blank';
      el.rel = 'noopener';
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

  // OS 식별 기반 스토어 URL 반환 (Android, iOS/iPadOS)
  function getDeviceStoreUrl() {
    const ua = navigator.userAgent || '';
    const platform = navigator.platform || '';
    const maxTouchPoints = navigator.maxTouchPoints || 0;

    // 1. Android 기기 식별
    if (/android/i.test(ua)) {
      return s.playStoreUrl || 'https://play.google.com/store/apps/details?id=com.acem11ko.quote_app';
    }

    // 2. iOS 기기 식별 (iPhone, iPad, iPod 및 iPadOS 데스크톱 UA 지원)
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
    if (isIOS) {
      return s.appStoreUrl || 'https://apps.apple.com/kr/app/id6829649704';
    }

    // 3. PC 및 기타 OS (스토어 선택 영역 이동)
    return null;
  }

  // 공통 다운로드 CTA 클릭 핸들러 (스마트 기기 분기)
  function handleCommonCtaClick(e) {
    const targetUrl = getDeviceStoreUrl();
    if (targetUrl) {
      // 모바일 기기(Android / iOS): 해당 공식 스토어로 직접 이동
      e.preventDefault();
      window.location.href = targetUrl;
    } else {
      // PC 및 식별 불가 환경: 스토어 선택 영역(#pricing-store-links)으로 부드럽게 스크롤
      const storeArea = document.getElementById('pricing-store-links');
      if (storeArea) {
        e.preventDefault();
        storeArea.scrollIntoView({ behavior: 'smooth' });
        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', '#pricing-store-links');
        }
      }
    }
  }

  // 공통 다운로드 CTA 이벤트 바인딩
  function initCommonCTAs() {
    const commonCtas = document.querySelectorAll(
      '[data-common-cta], .mobile-sticky-btn, .landing-pricing-main-cta, .landing-final-primary-btn, .landing-header-cta-btn'
    );
    commonCtas.forEach(btn => {
      // 중복 바인딩 방지
      if (btn.__ctaBound) return;
      btn.__ctaBound = true;
      btn.addEventListener('click', handleCommonCtaClick);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    setText();
    renderShared();
    renderReviews();
    initSlider();
    readiness();
    initCommonCTAs();
  });

  // Run immediately in case DOM is already ready
  setText();
  renderShared();
  renderReviews();
  initSlider();
  readiness();
  initCommonCTAs();
})();
