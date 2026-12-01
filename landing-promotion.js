/**
 * AI견적 비서 공식 홈페이지 — 플로팅 무료 체험 프로모션 (landing-promotion.js)
 * STEP 17-D: 스크롤 30% 최초 도달 후 수동 닫기(X) 전까지 지속 노출 (모바일 메뉴 오픈 시에만 일시 숨김)
 */
(function () {
  'use strict';

  var DISMISS_KEY = 'ai-estimate-floating-promo-dismissed';
  var SCROLL_THRESHOLD = 0.30;

  function initFloatingPromotion() {
    var promo = document.getElementById('floating-promotion');
    if (!promo) return;

    var closeBtn = document.getElementById('floating-promo-close');
    var pcCta = document.getElementById('floating-promo-cta');
    var pricingSection = document.getElementById('pricing');
    var hamburgerBtn = document.querySelector('.landing-hamburger-btn');
    var mobileMenu = document.getElementById('landing-mobile-menu');
    var stickyBar = document.querySelector('.mobile-sticky-bar');

    var isDismissed = false;
    var hasReachedThreshold = false;
    var isMenuOpen = false;
    var scrollTicking = false;

    // 1. 세션 닫기 상태 읽기 (sessionStorage 차단 환경 대비 try/catch)
    try {
      if (window.sessionStorage && window.sessionStorage.getItem(DISMISS_KEY) === '1') {
        isDismissed = true;
      }
    } catch (e) {
      // sessionStorage 접근 불가 환경에서는 메모리 상태만 유지
    }

    function persistDismiss() {
      isDismissed = true;
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(DISMISS_KEY, '1');
        }
      } catch (e) {
        // 무시
      }
    }

    // 2. 모바일 Sticky CTA 실제 높이 동기화 (겹침 방지)
    function syncStickyOffset() {
      if (!stickyBar) return;
      var style = window.getComputedStyle(stickyBar);
      if (style && style.display !== 'none') {
        var rect = stickyBar.getBoundingClientRect();
        if (rect && rect.height > 0) {
          promo.style.setProperty('--fp-sticky-offset', Math.round(rect.height) + 'px');
        }
      } else {
        promo.style.removeProperty('--fp-sticky-offset');
      }
    }

    // 3. 모바일 메뉴 열림 상태 확인 (유일한 일시 숨김 예외)
    function checkMenuState() {
      if (!hamburgerBtn || !mobileMenu) {
        isMenuOpen = false;
        return;
      }
      isMenuOpen =
        hamburgerBtn.getAttribute('aria-expanded') === 'true' ||
        (!mobileMenu.hidden && mobileMenu.classList.contains('is-open'));
    }

    // 4. 최종 노출 여부 판정 및 DOM 반영 (스크롤 30% 도달 이후 수동 닫기 전까지 계속 유지)
    function updateVisibility() {
      var isLowHeightLandscape = window.innerWidth <= 920 && window.innerHeight <= 480;
      var shouldTempHide = isMenuOpen || isLowHeightLandscape;
      var shouldShow = !isDismissed && hasReachedThreshold && !shouldTempHide;

      if (shouldShow) {
        if (!promo.classList.contains('is-visible')) {
          promo.classList.add('is-visible');
          promo.setAttribute('aria-hidden', 'false');
        }
      } else {
        if (promo.classList.contains('is-visible')) {
          promo.classList.remove('is-visible');
          promo.setAttribute('aria-hidden', 'true');
        }
      }
    }

    // 5. 스크롤 진행률(30%) 체크
    function checkScrollProgress() {
      if (isDismissed) return;

      var scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollableHeight > 0 && !hasReachedThreshold) {
        var progress = window.scrollY / scrollableHeight;
        if (progress >= SCROLL_THRESHOLD) {
          hasReachedThreshold = true;
        }
      }

      updateVisibility();
    }

    // 이미 닫힌 세션이면 숨김 유지 후 종료
    if (isDismissed) {
      promo.classList.remove('is-visible');
      promo.setAttribute('aria-hidden', 'true');
      return;
    }

    // 6. 모바일 햄버거 메뉴 열림/닫힘 감시 (열리면 숨김, 닫히면 재표시)
    if (hamburgerBtn && 'MutationObserver' in window) {
      var menuObserver = new MutationObserver(function () {
        checkMenuState();
        updateVisibility();
      });
      menuObserver.observe(hamburgerBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
    }

    // 7. 닫기 버튼 클릭 핸들러 (유일한 영구 닫기 트리거)
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        persistDismiss();
        updateVisibility();
      });
    }

    // 8. PC CTA 클릭 시 #pricing 부드러운 스크롤
    if (pcCta) {
      pcCta.addEventListener('click', function (e) {
        if (pricingSection) {
          e.preventDefault();
          pricingSection.scrollIntoView({ behavior: 'smooth' });
          if (window.history && window.history.pushState) {
            window.history.pushState(null, '', '#pricing');
          }
        }
      });
    }

    // 9. 스크롤 및 리사이즈 리스너 (passive + rAF)
    window.addEventListener(
      'scroll',
      function () {
        if (!scrollTicking) {
          scrollTicking = true;
          window.requestAnimationFrame(function () {
            scrollTicking = false;
            checkScrollProgress();
          });
        }
      },
      { passive: true }
    );

    var resizeTimer = null;
    window.addEventListener(
      'resize',
      function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
          syncStickyOffset();
          checkMenuState();
          checkScrollProgress();
        }, 80);
      },
      { passive: true }
    );

    // 10. 초기 상태 동기화 (최초 진입 시 0%에서는 숨김 유지)
    syncStickyOffset();
    checkMenuState();
    checkScrollProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFloatingPromotion);
  } else {
    initFloatingPromotion();
  }
})();
