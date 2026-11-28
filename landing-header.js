/**
 * AI견적 비서 메인페이지 전용 헤더 및 반응형 네비게이션 스크립트 (landing-header.js)
 * - 모바일 햄버거 메뉴 토글
 * - 키보드 접근성 (Escape 키 닫기, Focus 복원)
 * - 외부 클릭 시 닫기 및 메뉴 항목 클릭 시 자동 닫기
 * - 뷰포트 확대 시 메뉴 상태 자동 리셋
 */
(function() {
  'use strict';

  function initLandingHeader() {
    const header = document.querySelector('.landing-header');
    const hamburgerBtn = document.querySelector('.landing-hamburger-btn');
    const mobileMenu = document.getElementById('landing-mobile-menu');

    if (!header || !hamburgerBtn || !mobileMenu) return;

    function openMenu() {
      hamburgerBtn.setAttribute('aria-expanded', 'true');
      hamburgerBtn.setAttribute('aria-label', '메뉴 닫기');
      hamburgerBtn.classList.add('is-active');
      mobileMenu.hidden = false;
      // Force reflow for CSS transition
      void mobileMenu.offsetHeight;
      mobileMenu.classList.add('is-open');
    }

    function closeMenu(restoreFocus) {
      if (hamburgerBtn.getAttribute('aria-expanded') !== 'true') return;
      hamburgerBtn.setAttribute('aria-expanded', 'false');
      hamburgerBtn.setAttribute('aria-label', '메뉴 열기');
      hamburgerBtn.classList.remove('is-active');
      mobileMenu.classList.remove('is-open');
      mobileMenu.hidden = true;
      if (restoreFocus) {
        hamburgerBtn.focus();
      }
    }

    function toggleMenu() {
      const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMenu(false);
      } else {
        openMenu();
      }
    }

    // 햄버거 버튼 클릭
    hamburgerBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleMenu();
    });

    // 메뉴 내부 링크 클릭 시 자동 닫기
    const menuLinks = mobileMenu.querySelectorAll('a');
    menuLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        closeMenu(false);
      });
    });

    // Escape 키로 닫기
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        if (hamburgerBtn.getAttribute('aria-expanded') === 'true') {
          closeMenu(true);
        }
      }
    });

    // 외부 영역 클릭 시 닫기
    document.addEventListener('click', function(e) {
      if (!header.contains(e.target)) {
        closeMenu(false);
      }
    });

    // 화면 리사이즈 시 (태블릿/PC로 전환될 때) 메뉴 리셋
    let resizeTimer;
    window.addEventListener('resize', function() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function() {
        if (window.innerWidth > 768) {
          closeMenu(false);
        }
      }, 100);
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLandingHeader);
  } else {
    initLandingHeader();
  }
})();
