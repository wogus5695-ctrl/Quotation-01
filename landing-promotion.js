/**
 * AI견적 비서 공식 홈페이지 — 플로팅 무료 체험 프로모션 (landing-promotion.js)
 * STEP 17-B: 스크롤 30% 트리거, 세션 닫기 유지, 일시 숨김(PRICING/FINAL/FOOTER/모바일 메뉴) 제어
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
    var finalCtaSection = document.querySelector('.landing-final-cta-section');
    var footerSection = document.querySelector('footer.compact-footer');
    var hamburgerBtn = document.querySelector('.landing-hamburger-btn');
    var mobileMenu = document.getElementById('landing-mobile-menu');
    var stickyBar = document.querySelector('.mobile-sticky-bar');

    var isDismissed = false;
    var hasReachedThreshold = false;
    var isPricingVisible = false;
    var isFinalVisible = false;
    var isFooterVisible = false;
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

    // 3. 요소 뷰포트 진입 확인 (IntersectionObserver 미지원/즉시 계산 보조)
    function isElementInViewport(el) {
      if (!el) return false;
      var rect = el.getBoundingClientRect();
      return rect.top < window.innerHeight && rect.bottom > 0;
    }

    // 4. 모바일 메뉴 열림 상태 확인
    function checkMenuState() {
      if (!hamburgerBtn || !mobileMenu) {
        isMenuOpen = false;
        return;
      }
      isMenuOpen =
        hamburgerBtn.getAttribute('aria-expanded') === 'true' ||
        (!mobileMenu.hidden && mobileMenu.classList.contains('is-open'));
    }

    // 5. 최종 노출 여부 판정 및 DOM 반영 (포커스 강제 이동 없음)
    function updateVisibility() {
      var isLowHeightLandscape = window.innerWidth <= 920 && window.innerHeight <= 480;
      var shouldTempHide =
        isPricingVisible ||
        isFinalVisible ||
        isFooterVisible ||
        isMenuOpen ||
        isLowHeightLandscape;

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

    // 6. 스크롤 진행률(30%) 체크
    function checkScrollProgress() {
      if (isDismissed) return;

      var scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollableHeight > 0 && !hasReachedThreshold) {
        var progress = window.scrollY / scrollableHeight;
        if (progress >= SCROLL_THRESHOLD) {
          hasReachedThreshold = true;
        }
      }

      // 뷰포트 겹침 방지를 위한 실시간 섹션 상태 보정
      if (pricingSection) isPricingVisible = isElementInViewport(pricingSection);
      if (finalCtaSection) isFinalVisible = isElementInViewport(finalCtaSection);
      if (footerSection) isFooterVisible = isElementInViewport(footerSection);

      updateVisibility();
    }

    // 이미 닫힌 세션이면 이벤트 최소 등록
    if (isDismissed) {
      promo.classList.remove('is-visible');
      promo.setAttribute('aria-hidden', 'true');
      return;
    }

    // 7. IntersectionObserver로 일시 숨김 섹션 감시
    if ('IntersectionObserver' in window) {
      var sectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.target === pricingSection) {
              isPricingVisible = entry.isIntersecting;
            } else if (entry.target === finalCtaSection) {
              isFinalVisible = entry.isIntersecting;
            } else if (entry.target === footerSection) {
              isFooterVisible = entry.isIntersecting;
            }
          });
          updateVisibility();
        },
        { threshold: 0.02 }
      );

      if (pricingSection) sectionObserver.observe(pricingSection);
      if (finalCtaSection) sectionObserver.observe(finalCtaSection);
      if (footerSection) sectionObserver.observe(footerSection);
    }

    // 8. 모바일 햄버거 메뉴 열림/닫힘 감시
    if (hamburgerBtn && 'MutationObserver' in window) {
      var menuObserver = new MutationObserver(function () {
        checkMenuState();
        updateVisibility();
      });
      menuObserver.observe(hamburgerBtn, { attributes: true, attributeFilter: ['aria-expanded'] });
    }

    // 9. 닫기 버튼 클릭 핸들러
    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        persistDismiss();
        updateVisibility();
      });
    }

    // 10. PC CTA 클릭 시 #pricing 부드러운 스크롤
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

    // 11. 스크롤 및 리사이즈 리스너 (passive + rAF)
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

    // 12. 초기 상태 동기화 (최초 진입 시 0%에서는 숨김 유지)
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
