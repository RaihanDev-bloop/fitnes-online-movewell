/* ============================================================
   app.js – Shared render logic for content pages
   Reads data.js and renders cards based on page category
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── 0. Inisialisasi Mobile Navigation ── */
  initMobileNavigation();

  /* ── 1. Determine current page category ── */
  const path = window.location.pathname;
  let category = '';

  if (path.includes('workout'))       category = 'workout';
  else if (path.includes('pain'))     category = 'pain-recovery';
  else if (path.includes('food'))     category = 'food-tips';

  // Jika bukan halaman konten (index.html), stop di sini
  if (!category) {
    markActiveNavLink();
    return;
  }

  /* ── 2. Filter data ── */
  const items = fitnessData.filter(d => d.category === category);

  /* ── 3. Render cards into #cards-container ── */
  const container = document.getElementById('cards-container');
  if (!container || items.length === 0) return;

  container.innerHTML = items.map(item => buildCard(item, category)).join('');

  /* ── 4. Attach dropdown toggle events ── */
  attachCardEventListeners(container);

  /* ── 5. Mark active nav ── */
  markActiveNavLink();
});

/* ── Fungsi untuk mobile navigation (VERSI PERBAIKAN) ── */
function initMobileNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  
  if (!hamburger || !navLinks) {
    console.warn('Elemen navigasi tidak ditemukan');
    return;
  }

  // Hapus event listener lama untuk mencegah duplikasi
  const newHamburger = hamburger.cloneNode(true);
  hamburger.parentNode.replaceChild(newHamburger, hamburger);

  // Fungsi untuk toggle menu
  function toggleMenu() {
    const isOpening = !navLinks.classList.contains('open');
    
    newHamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    
    // Update aria-expanded untuk aksesibilitas
    newHamburger.setAttribute('aria-expanded', isOpening);
    
    // Mencegah scroll body saat menu terbuka
    if (isOpening) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  // Event listener untuk hamburger
  newHamburger.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleMenu();
  });

  // Tutup menu ketika link diklik (mobile)
  const navLinkItems = navLinks.querySelectorAll('a');
  navLinkItems.forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 768 && navLinks.classList.contains('open')) {
        newHamburger.classList.remove('open');
        navLinks.classList.remove('open');
        newHamburger.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  });

  // Tutup menu dengan tombol ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      newHamburger.classList.remove('open');
      navLinks.classList.remove('open');
      newHamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Tutup menu ketika klik di luar menu
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && 
        navLinks.classList.contains('open') &&
        !e.target.closest('.navbar') &&
        !e.target.closest('.nav-links')) {
      newHamburger.classList.remove('open');
      navLinks.classList.remove('open');
      newHamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });

  // Handle resize - tutup menu jika window di-resize ke desktop
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768 && navLinks.classList.contains('open')) {
      newHamburger.classList.remove('open');
      navLinks.classList.remove('open');
      newHamburger.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  });
}

/* ── Fungsi untuk menandai link aktif ── */
function markActiveNavLink() {
  const links = document.querySelectorAll('.nav-links a');
  const currentPath = window.location.pathname;
  
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    
    // Hapus kelas active dari semua link
    link.classList.remove('active');
    
    // Cek apakah link ini yang aktif
    if (href === 'index.html' || href === './index.html' || href === '/') {
      if (currentPath === '/' || currentPath.endsWith('index.html')) {
        link.classList.add('active');
      }
    } else if (currentPath.includes(href.replace('./', '').replace('.html', ''))) {
      link.classList.add('active');
    }
  });
}

/* ── Fungsi untuk attach event listeners ke cards ── */
function attachCardEventListeners(container) {
  // Toggle buttons
  container.querySelectorAll('.btn-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const cardId = btn.dataset.id;
      if (!cardId) return;
      
      const dropdown = document.getElementById(`dropdown-${cardId}`);
      if (!dropdown) return;
      
      const isOpen = dropdown.classList.contains('open');

      // Close all open dropdowns first
      container.querySelectorAll('.card-dropdown.open').forEach(d => {
        d.classList.remove('open');
        const siblingBtn = container.querySelector(`.btn-toggle[data-id="${d.id.replace('dropdown-', '')}"]`);
        if (siblingBtn) siblingBtn.classList.remove('open');
      });

      if (!isOpen) {
        dropdown.classList.add('open');
        btn.classList.add('open');
        
        // Smooth scroll card into view
        const card = btn.closest('.exercise-card');
        if (card) {
          setTimeout(() => {
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }, 50);
        }
      }
    });
  });

  // Close buttons
  container.querySelectorAll('.btn-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const cardId = btn.dataset.id;
      if (!cardId) return;
      
      const dropdown = document.getElementById(`dropdown-${cardId}`);
      if (dropdown) dropdown.classList.remove('open');
      
      const toggleBtn = container.querySelector(`.btn-toggle[data-id="${cardId}"]`);
      if (toggleBtn) toggleBtn.classList.remove('open');
    });
  });
}

/* ============================================================
   buildCard(item, category)
   Builds the HTML string for a single exercise card
   ============================================================ */
function buildCard(item, category) {
  const hideBuy = category === 'pain-recovery';

  const noEquipSteps = item.stepsNoEquip.map((step, i) => `
    <li>
      <span class="step-num">${String(i+1).padStart(2,'0')}</span>
      <span>${step}</span>
    </li>`).join('');

  const equipSteps = item.stepsEquip.map((step, i) => `
    <li>
      <span class="step-num">${String(i+1).padStart(2,'0')}</span>
      <span>${step}</span>
    </li>`).join('');

  const buyBtn = hideBuy ? '' : `
    <a href="${item.affiliateLink}" target="_blank" rel="noopener" class="btn-buy">
      🛒 Belum ada alat? Beli Sekarang
    </a>`;

  return `
<article class="exercise-card" id="card-${item.id}">
  <!-- Top Images -->
  <div class="card-images">
    <div class="img-wrap"><img src="${item.imageNoEquip[0]}" alt="${item.title} - view 1" loading="lazy"></div>
    <div class="img-wrap"><img src="${item.imageNoEquip[1]}" alt="${item.title} - view 2" loading="lazy"></div>
  </div>

  <!-- Card Info -->
  <div class="card-info">
    <h3>${item.title}</h3>
  </div>

  <!-- Dropdown Toggle -->
  <button class="btn-toggle" data-id="${item.id}">
    <span>Lihat Detail</span>
    <span class="toggle-icon">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>
  </button>

  <!-- Dropdown Content -->
  <div class="card-dropdown" id="dropdown-${item.id}">
    <div class="dropdown-inner">

      <!-- Section 1: Tanpa Alat -->
      <div class="dropdown-section">
        <div class="dropdown-section-title">Tanpa Alat</div>
        <p class="dropdown-desc">${item.detailNoEquip}</p>
        <ul class="steps-list">${noEquipSteps}</ul>
      </div>

      <!-- Divider -->
      <hr style="border:none;border-top:1px solid var(--border);margin:1rem 0;">

      <!-- Section 2: Dengan Alat -->
      <div class="dropdown-section">
        <div class="dropdown-section-title">${item.equipTitle}</div>
        <div class="equip-images">
          <div class="img-wrap"><img src="${item.imageEquip[0]}" alt="${item.equipTitle} - view 1" loading="lazy"></div>
          <div class="img-wrap"><img src="${item.imageEquip[1]}" alt="${item.equipTitle} - view 2" loading="lazy"></div>
        </div>
        <p class="dropdown-desc">${item.detailEquip}</p>
        <ul class="steps-list">${equipSteps}</ul>
        ${buyBtn}
      </div>

      <!-- Close -->
      <button class="btn-close" data-id="${item.id}">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M9 3L3 9M3 3L9 9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        Tutup
      </button>

    </div>
  </div>
</article>`;
}