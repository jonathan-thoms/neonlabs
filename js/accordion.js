// accordion.js — Vault hover-expansion via event delegation
// Uses exact DOM structure + class names from index.html / main.css
// Pattern: single listener on parent container (per web-dev-skills.md §1)

(function () {
  'use strict';

  const vault = document.getElementById('vault');
  if (!vault) return;

  const rows = vault.querySelectorAll('.vault__row');

  // Track active index to skip redundant DOM writes
  let activeIndex = -1;

  // ── Hover In: delegate from vault container ──────────────────
  vault.addEventListener('mouseover', function (e) {
    const row = e.target.closest('.vault__row');
    if (!row) return;

    const index = Number(row.dataset.vaultIndex);
    if (index === activeIndex) return;

    activeIndex = index;
    activateRow(index);
  });

  // ── Hover Out: mouse leaves the entire vault ─────────────────
  vault.addEventListener('mouseleave', function () {
    activeIndex = -1;
    resetRows();
  });

  // ── State: expand one, compress the rest ─────────────────────
  function activateRow(activeIdx) {
    for (let i = 0; i < rows.length; i++) {
      if (i === activeIdx) {
        rows[i].classList.add('is-active');
        rows[i].classList.remove('is-compressed');
      } else {
        rows[i].classList.remove('is-active');
        rows[i].classList.add('is-compressed');
      }
    }
  }

  // ── Reset: all rows return to default equal state ────────────
  function resetRows() {
    for (let i = 0; i < rows.length; i++) {
      rows[i].classList.remove('is-active', 'is-compressed');
    }
  }
})();
