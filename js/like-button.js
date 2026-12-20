// Like Button - Server-side counter
(function() {
  'use strict';

  // Use relative path on main domain, absolute on GitHub Pages mirror
  var API_URL = location.hostname === 'tinxg.github.io'
    ? 'https://www.ma5h1ro.site/api/likes'
    : '/api/likes';

  function parseLikes(data) {
    var count = Number(data && data.total_likes);
    return Number.isFinite(count) && count >= 0 ? count : 0;
  }

  function fetchJson(url, options) {
    return fetch(url, options).then(function(res) {
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      return res.json();
    });
  }

  function showTooltip(element, text) {
    var tooltip = document.createElement('div');
    tooltip.className = 'like-btn-tooltip';
    tooltip.textContent = text;

    var rect = element.getBoundingClientRect();
    tooltip.style.left = (rect.left + rect.width / 2) + 'px';
    tooltip.style.top = (rect.top - 30) + 'px';

    document.body.appendChild(tooltip);

    requestAnimationFrame(function() {
      tooltip.classList.add('is-visible');
    });

    setTimeout(function() {
      tooltip.classList.remove('is-visible');
      setTimeout(function() {
        if (tooltip.parentNode) tooltip.parentNode.removeChild(tooltip);
      }, 260);
    }, 800);
  }

  function initLikeButton() {
    var button = document.getElementById('card-info-btn');
    if (!button) return false;

    if (button.getAttribute('data-like-initialized')) {
      return true;
    }

    button.setAttribute('data-like-initialized', 'true');
    button.removeAttribute('href');
    button.setAttribute('role', 'button');
    button.setAttribute('tabindex', '0');
    button.classList.add('like-btn');

    var span = button.querySelector('span');
    if (!span) {
      span = document.createElement('span');
      button.appendChild(span);
    }
    span.textContent = '...';

    var isSubmitting = false;

    function submitLike() {
      if (isSubmitting) return;
      isSubmitting = true;
      button.classList.add('is-loading');

      fetchJson(API_URL, { method: 'POST' })
        .then(function(data) {
          span.textContent = parseLikes(data).toLocaleString();
          showTooltip(button, '❤️ +1');

          button.classList.add('is-pressing');
          setTimeout(function() {
            button.classList.remove('is-pressing');
          }, 150);
        })
        .catch(function(err) {
          console.error('[Like Button] error:', err);
          showTooltip(button, '网络错误');
        })
        .finally(function() {
          isSubmitting = false;
          button.classList.remove('is-loading');
        });
    }

    fetchJson(API_URL)
      .then(function(data) {
        span.textContent = parseLikes(data).toLocaleString();
      })
      .catch(function() {
        span.textContent = '0';
      });

    button.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      submitLike();
    });

    button.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        submitLike();
      }
    });

    return true;
  }

  if (!initLikeButton()) {
    setTimeout(initLikeButton, 100);
    setTimeout(initLikeButton, 500);
    setTimeout(initLikeButton, 1000);
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initLikeButton);
    }
  }
})();
