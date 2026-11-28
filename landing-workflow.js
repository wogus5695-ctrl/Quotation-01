/**
 * AI견적 비서 공식 홈페이지 — WORKFLOW SHOWCASE 인터랙션 (landing-workflow.js)
 * STEP 06-F2: Single Active Slide Architecture & Unified State Synchronization
 * Scoped strictly to #workflow-showcase. Zero global pollution.
 */
(function () {
  'use strict';

  function initWorkflow() {
    var section = document.getElementById('workflow-showcase');
    if (!section) return;

    var track = document.getElementById('workflow-track');
    var counter = document.getElementById('workflow-counter');
    var prevBtn = document.getElementById('workflow-prev-btn');
    var nextBtn = document.getElementById('workflow-next-btn');
    var dots = section.querySelectorAll('.workflow-dot');
    var cards = section.querySelectorAll('.workflow-step-card');

    if (!track || cards.length === 0) return;

    var currentIndex = 0;
    var totalSteps = cards.length;
    var isProgrammaticScroll = false;
    var settleTimer = null;
    var scrollSyncTimer = null;

    /**
     * Compute active index directly from track.scrollLeft
     */
    function getActiveIndex() {
      var width = track.clientWidth;
      if (!width) return 0;
      var idx = Math.round(track.scrollLeft / width);
      if (idx < 0) idx = 0;
      if (idx >= totalSteps) idx = totalSteps - 1;
      return idx;
    }

    /**
     * Single Source of Truth: Apply visual state to DOM elements simultaneously
     */
    function applyState(index) {
      if (index < 0) index = 0;
      if (index >= totalSteps) index = totalSteps - 1;
      currentIndex = index;

      // 1. Counter: "01 / 04"
      if (counter) {
        counter.textContent = '0' + (index + 1) + ' / 0' + totalSteps;
      }

      // 2. Dots
      for (var i = 0; i < dots.length; i++) {
        var isActive = (i === index);
        dots[i].classList.toggle('active', isActive);
        dots[i].setAttribute('aria-selected', String(isActive));
        dots[i].setAttribute('aria-current', String(isActive));
      }

      // 3. Prev / Next Button disabled states
      if (prevBtn) {
        prevBtn.disabled = (index === 0);
      }
      if (nextBtn) {
        nextBtn.disabled = (index === totalSteps - 1);
      }
    }

    /**
     * Navigate to target index
     */
    function goToIndex(targetIndex, behavior) {
      if (targetIndex < 0) targetIndex = 0;
      if (targetIndex >= totalSteps) targetIndex = totalSteps - 1;

      var trackWidth = track.clientWidth;
      var targetLeft = targetIndex * trackWidth;

      if (behavior === 'instant') {
        track.scrollLeft = targetLeft;
        applyState(targetIndex);
        return;
      }

      isProgrammaticScroll = true;
      track.scrollTo({
        left: targetLeft,
        behavior: 'smooth'
      });

      // Synchronize state once scroll settling completes
      clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {
        isProgrammaticScroll = false;
        applyState(getActiveIndex());
      }, 350);
    }

    // Scroll listener: update state smoothly when user scrolls/swipes
    track.addEventListener('scroll', function () {
      clearTimeout(scrollSyncTimer);
      scrollSyncTimer = setTimeout(function () {
        if (!isProgrammaticScroll) {
          applyState(getActiveIndex());
        }
      }, 40);
    }, { passive: true });

    // Scrollend listener (modern browsers)
    if ('onscrollend' in window) {
      track.addEventListener('scrollend', function () {
        isProgrammaticScroll = false;
        applyState(getActiveIndex());
      }, { passive: true });
    }

    // Navigation button clicks
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        goToIndex(currentIndex - 1, 'smooth');
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        goToIndex(currentIndex + 1, 'smooth');
      });
    }

    // Dot clicks
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = parseInt(this.getAttribute('data-index'), 10);
        if (!isNaN(idx)) {
          goToIndex(idx, 'smooth');
        }
      });
    });

    // Keyboard navigation within track
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        goToIndex(currentIndex - 1, 'smooth');
      } else if (e.key === 'ArrowRight') {
        goToIndex(currentIndex + 1, 'smooth');
      }
    });

    // Window resize: re-center active card instantaneously without animation glitch
    var resizeTimer = null;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (window.innerWidth <= 768) {
          track.scrollLeft = currentIndex * track.clientWidth;
          applyState(currentIndex);
        }
      }, 60);
    }, { passive: true });

    // Expose programmatic navigation hook on element for test automation
    track.__workflowGoTo = function (idx, behavior) {
      goToIndex(idx, behavior);
    };

    // Initial state on page load
    track.scrollLeft = 0;
    applyState(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWorkflow);
  } else {
    initWorkflow();
  }
})();
