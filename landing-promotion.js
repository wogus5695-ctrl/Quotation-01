/**
 * AI견적 비서 공식 홈페이지 — 플로팅 무료 체험 프로모션 (landing-promotion.js)
 * STEP 18-F1: 메모리 기반 닫기 상태(새로고침 시 초기화), 레거시 storage 키 무시/정리,
 * 스크롤 30% 도달 시 1회 등장 후 수동 닫기(X) 전까지 지속 노출 (모바일 메뉴 오픈 시에만 일시 숨김)
 */
(function () {
  'use strict';

  var LEGACY_DISMISS_KEY = 'ai-estimate-floating-promo-dismissed';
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

    // 닫기 상태는 현재 페이지 실행 중 JavaScript 메모리 상태로만 관리 (새로고침 시 초기화)
    var isDismissed = false;
    var hasReachedThreshold = false;
    var isMenuOpen = false;
    var scrollTicking = false;

    // 기존 저장된 sessionStorage 닫기 기록이 노출을 차단하지 않도록 무시 및 정리
    try {
      if (window.sessionStorage && window.sessionStorage.getItem(LEGACY_DISMISS_KEY) !== null) {
        window.sessionStorage.removeItem(LEGACY_DISMISS_KEY);
      }
    } catch (e) {
      // storage 접근 불가 환경 무시
    }

    // 모바일 Sticky CTA 실제 높이 동기화 (겹침 방지)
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

    // 모바일 메뉴 열림 상태 확인 (유일한 일시 숨김 예외)
    function checkMenuState() {
      if (!hamburgerBtn || !mobileMenu) {
        isMenuOpen = false;
        return;
      }
      isMenuOpen =
        hamburgerBtn.getAttribute('aria-expanded') === 'true' ||
        (!mobileMenu.hidden && mobileMenu.classList.contains('is-open'));
    }

    // 최종 노출 여부 판정 및 DOM 반영 (스크롤 30% 도달 이후 수동 닫기 전까지 계속 유지)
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

    // 스크롤 진행률(30%) 계산 (document.scrollingElement 기준 + 0 나누기 방지)
    function checkScrollProgress() {
      if (isDismissed) return;

      var se = document.scrollingElement || document.documentElement;
      var scrollTop = Math.max(
        window.scrollY || window.pageYOffset || 0,
        se ? se.scrollTop : 0
      );
      var docHeight = Math.max(
        se ? se.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0,
        document.body ? document.body.scrollHeight : 0
      );
      var scrollableHeight = docHeight - window.innerHeight;

      if (scrollableHeight > 0 && !hasReachedThreshold) {
        var progress = scrollTop / scrollableHeight;
        if (progress >= SCROLL_THRESHOLD) {
          hasReachedThreshold = true;
        }
      }

      updateVisibility();
    }

    // 모바일 햄버거 메뉴 열림/닫힘 감시 (열리면 숨김, 닫히면 복원 — 단 수동 닫기 시 제외)
    if (hamburgerBtn && 'MutationObserver' in window) {
      var menuObserver = new MutationObserver(function () {
        checkMenuState();
        updateVisibility();
      });
      menuObserver.observe(hamburgerBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
    }

    // X 닫기 버튼 클릭 핸들러 (현재 페이지 메모리 상태만 닫힘 처리)
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        isDismissed = true;
        updateVisibility();
      });
    }

    // PC CTA 클릭 시 #pricing 부드러운 스크롤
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

    // 스크롤 리스너 (passive + rAF)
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

    // 리사이즈, 이미지 로드, 페이지 표시(bfcache), 앵커 이동 시 상태 재평가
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

    window.addEventListener('load', function () {
      syncStickyOffset();
      checkMenuState();
      checkScrollProgress();
    });

    window.addEventListener('pageshow', function () {
      syncStickyOffset();
      checkMenuState();
      checkScrollProgress();
    });

    window.addEventListener('hashchange', function () {
      window.setTimeout(checkScrollProgress, 60);
    });

    // 초기 상태 동기화 (30% 미만이면 미노출, 30% 이상 복원 상태면 즉시 노출)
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
