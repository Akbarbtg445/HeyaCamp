import { supabase, escapeHTML, safeUrl } from './auth.js';

function getPathConfig() {
  const isInPagesFolder = window.location.pathname.includes('/pages/');
  return {
    isInPagesFolder,
    rootPrefix: isInPagesFolder ? '../' : '',
    pagesPrefix: isInPagesFolder ? '' : 'pages/'
  };
}

function getCurrentFile() {
  return decodeURIComponent(window.location.pathname.split('/').pop() || 'index.html');
}

function renderNavbarShell({ rootPrefix, pagesPrefix }) {
  const logoSrc = `${rootPrefix}images/heya-logo.jpg`;
  const navbarEl = document.querySelector('nav.navbar');
  if (navbarEl) {
    navbarEl.innerHTML = `
      <div class="nav-pill">
        <a href="${rootPrefix}index.html" class="nav-logo" title="HeyaCamp">
          <img src="${logoSrc}" alt="Logo HeyaCamp">
        </a>

        <ul class="nav-links">
          <li><a href="${rootPrefix}index.html"><i class="fa-solid fa-house"></i> Beranda</a></li>

          <li class="nav-dropdown">
            <a href="${pagesPrefix}katalog.html">
              <i class="fa-solid fa-campground"></i> Sewa Alat <i class="fa-solid fa-chevron-down caret"></i>
            </a>
            <ul class="dropdown-menu">
              <li><a href="${pagesPrefix}katalog.html"><i class="fa-solid fa-tent"></i> Katalog Alat</a></li>
              <li><a href="${pagesPrefix}boking.html"><i class="fa-solid fa-mountain"></i> Alat Sedang Disewa</a></li>
              <li><a href="${pagesPrefix}cara-sewa.html"><i class="fa-solid fa-book-open"></i> Cara Sewa</a></li>
              <li><a href="${pagesPrefix}lokasi.html"><i class="fa-solid fa-map-location-dot"></i> Lokasi Basecamp</a></li>
            </ul>
          </li>

          <li><a href="${pagesPrefix}komunitas.html"><i class="fa-regular fa-user"></i> Komunitas</a></li>
          <li>
            <a href="${pagesPrefix}ca.html">
              <i class="fa-solid fa-tent"></i>
              <span class="text-stack"><span>Camp</span><span>Area</span></span>
            </a>
          </li>
          <li><a href="${pagesPrefix}ak.html"><i class="fa-regular fa-calendar"></i> Acara</a></li>
          <li><a href="${pagesPrefix}nonton.html"><i class="fa-regular fa-circle-play"></i> Nonton</a></li>
        </ul>

        <div class="nav-profile-wrapper" id="navProfileContainer"></div>
      </div>
    `;
  }

  const mobileNavEl = document.querySelector('.mobile-nav');
  if (mobileNavEl) {
    mobileNavEl.innerHTML = `
      <a href="${rootPrefix}index.html" class="mobile-nav-item">
        <i class="fa-solid fa-house"></i>
        <span>Beranda</span>
      </a>
      <a href="${pagesPrefix}katalog.html" class="mobile-nav-item">
        <i class="fa-solid fa-campground"></i>
        <span>Sewa</span>
      </a>
      <a href="${pagesPrefix}komunitas.html" class="mobile-nav-item">
        <i class="fa-regular fa-user"></i>
        <span>Komunitas</span>
      </a>
      <a href="${pagesPrefix}ca.html" class="mobile-nav-item">
        <i class="fa-solid fa-tent"></i>
        <span>Area</span>
      </a>
      <button type="button" class="mobile-nav-item mobile-menu-trigger" id="mobileMenuTrigger" aria-expanded="false">
        <i class="fa-solid fa-bars"></i>
        <span>Menu</span>
      </button>
    `;
  }
}

function renderMobileDrawer({ rootPrefix, pagesPrefix }, user, jumlahPesanan) {
  let drawer = document.getElementById('heyaMobileDrawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'heyaMobileDrawer';
    drawer.className = 'mobile-drawer-backdrop';
    document.body.appendChild(drawer);
  }

  const loginUrl = `${pagesPrefix}login.html?redirect=${encodeURIComponent(window.location.href)}`;
  const accountSection = user
    ? `
      <a href="${pagesPrefix}profil.html" class="drawer-link"><i class="fa-regular fa-id-card"></i> Profil Saya</a>
      <a href="${pagesPrefix}riwayat.html" class="drawer-link"><i class="fa-solid fa-clock-rotate-left"></i> Riwayat Sewa (${jumlahPesanan})</a>
      <button type="button" class="drawer-link drawer-logout" id="mobileLogoutBtn"><i class="fa-solid fa-right-from-bracket"></i> Keluar</button>
    `
    : `
      <a href="${loginUrl}" class="drawer-link drawer-login"><i class="fa-solid fa-right-to-bracket"></i> Masuk / Daftar Akun</a>
    `;

  drawer.innerHTML = `
    <div class="mobile-drawer-sheet" role="dialog" aria-label="Menu Navigasi">
      <div class="mobile-drawer-head">
        <strong>Menu HeyaCamp</strong>
        <button type="button" class="drawer-close-btn" id="mobileDrawerClose" aria-label="Tutup Menu">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>
      <div class="mobile-drawer-grid">
        <a href="${pagesPrefix}aktivitas.html" class="drawer-link"><i class="fa-solid fa-wave-square"></i> Aktivitas</a>
        <a href="${pagesPrefix}ak.html" class="drawer-link"><i class="fa-regular fa-calendar"></i> Acara & Event</a>
        <a href="${pagesPrefix}nonton.html" class="drawer-link"><i class="fa-regular fa-circle-play"></i> Nonton Vlog</a>
        <a href="${pagesPrefix}boking.html" class="drawer-link"><i class="fa-solid fa-mountain"></i> Alat Disewa</a>
        <a href="${pagesPrefix}cara-sewa.html" class="drawer-link"><i class="fa-solid fa-book-open"></i> Cara Sewa</a>
        <a href="${pagesPrefix}lokasi.html" class="drawer-link"><i class="fa-solid fa-map-location-dot"></i> Lokasi Basecamp</a>
        <a href="${pagesPrefix}tentang.html" class="drawer-link"><i class="fa-solid fa-circle-info"></i> Tentang Kami</a>
        ${accountSection}
      </div>
    </div>
  `;

  const trigger = document.getElementById('mobileMenuTrigger');
  const closeBtn = document.getElementById('mobileDrawerClose');

  const closeDrawer = () => {
    drawer.classList.remove('open');
    trigger?.setAttribute('aria-expanded', 'false');
  };

  trigger?.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(isOpen));
  });

  closeBtn?.addEventListener('click', closeDrawer);
  drawer.addEventListener('click', (e) => {
    if (e.target === drawer) closeDrawer();
  });

  document.getElementById('mobileLogoutBtn')?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = `${pagesPrefix}login.html`;
  });
}

function renderFooter({ rootPrefix, pagesPrefix }) {
  if (document.querySelector('.heya-footer')) return;
  const year = new Date().getFullYear();
  const footer = document.createElement('footer');
  footer.className = 'heya-footer';
  footer.innerHTML = `
    <div class="heya-footer-inner">
      <div class="footer-brand">
        <div class="footer-logo-row">
          <img src="${rootPrefix}images/heya-logo.jpg" alt="Logo HeyaCamp">
          <div>
            <strong>Heya<span>Camp</span></strong>
            <small>Rental Alat Outdoor & Komunitas Camping</small>
          </div>
        </div>
        <p>Gg. Cempaka, Desa Bandar, Kec. Bandar, Kabupaten Batang, Jawa Tengah 51254. Buka setiap hari untuk kebutuhan camping & pendakianmu.</p>
      </div>

      <div class="footer-col">
        <h4>Sewa & Info</h4>
        <ul>
          <li><a href="${pagesPrefix}katalog.html">Katalog Alat</a></li>
          <li><a href="${pagesPrefix}boking.html">Alat Sedang Disewa</a></li>
          <li><a href="${pagesPrefix}cara-sewa.html">Cara & Syarat Sewa</a></li>
          <li><a href="${pagesPrefix}lokasi.html">Lokasi Basecamp</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Komunitas</h4>
        <ul>
          <li><a href="${pagesPrefix}komunitas.html">Komunitas Region</a></li>
          <li><a href="${pagesPrefix}aktivitas.html">Berbagi Aktivitas</a></li>
          <li><a href="${pagesPrefix}ca.html">Camp Area</a></li>
          <li><a href="${pagesPrefix}ak.html">Acara & Event</a></li>
          <li><a href="${pagesPrefix}nonton.html">Nonton</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4>Hubungi Basecamp</h4>
        <div class="footer-actions">
          <a href="https://wa.me/6285641039650?text=Halo%20Admin%20HeyaCamp%2C%20saya%20ingin%20tanya%20seputar%20sewa%20alat." target="_blank" rel="noopener noreferrer" class="footer-wa-btn">
            <i class="fa-brands fa-whatsapp"></i> Chat WhatsApp Admin
          </a>
          <a href="${pagesPrefix}tentang.html" class="footer-about-link">
            <i class="fa-solid fa-users"></i> Tim & Pengelola HeyaCamp
          </a>
        </div>
      </div>
    </div>
    <div class="heya-footer-bottom">
      <span>© ${year} HeyaCamp Indonesia — Bandar, Batang, Jawa Tengah.</span>
    </div>
  `;
  document.body.appendChild(footer);
}

function markActiveLinks() {
  const currentFile = getCurrentFile();
  document.querySelectorAll('.nav-links a, .mobile-nav a').forEach((link) => {
    const hrefFile = decodeURIComponent((link.getAttribute('href') || '').split('/').pop());
    if (hrefFile === currentFile) {
      link.classList.add('active');
      const parentDropdown = link.closest('.nav-dropdown');
      if (parentDropdown) {
        parentDropdown.querySelector(':scope > a')?.classList.add('active');
      }
    }
  });
}

async function initNavbarAuth() {
  const paths = getPathConfig();
  const defaultAvatar = `${paths.rootPrefix}images/heya-logo.jpg`;

  renderNavbarShell(paths);
  markActiveLinks();
  renderFooter(paths);

  let profileContainer = document.getElementById('navProfileContainer');
  if (!profileContainer) {
    const navParent = document.querySelector('.nav-pill') || document.querySelector('.navbar');
    if (navParent) {
      profileContainer = document.createElement('div');
      profileContainer.id = 'navProfileContainer';
      profileContainer.className = 'nav-profile-wrapper';
      navParent.appendChild(profileContainer);
    }
  }

  let user = null;
  let jumlahPesanan = 0;

  try {
    const { data } = await supabase.auth.getUser();
    user = data?.user || null;
  } catch (err) {
    console.warn('Gagal memeriksa sesi user:', err.message);
  }

  if (user && profileContainer) {
    const meta = user.user_metadata || {};
    const namaLengkap = (meta.nama_lengkap || meta.full_name || user.email.split('@')[0]).trim();
    const avatarUrl = safeUrl(meta.avatar_url || meta.picture, defaultAvatar);
    const roleLabel = (meta.role_label || 'Member Basecamp').trim();

    try {
      const { count } = await supabase
        .from('Pesanan')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id);

      if (typeof count === 'number') {
        jumlahPesanan = count;
      }
    } catch (_) {}

    const exp = jumlahPesanan * 5;
    let levelName = meta.role_label || 'Camper Pemula';
    let nextTarget = 5;
    if (exp >= 30) {
      levelName = meta.role_label || 'Master Basecamp';
      nextTarget = 50;
    } else if (exp >= 15) {
      levelName = meta.role_label || 'Pendaki Nusantara';
      nextTarget = 30;
    } else if (exp >= 5) {
      levelName = meta.role_label || 'Penjelajah Alam';
      nextTarget = 15;
    }
    const expRemaining = Math.max(0, nextTarget - exp);
    const expPercent = Math.min(100, Math.round((exp / nextTarget) * 100));

    profileContainer.innerHTML = `
      <button type="button" class="profile-trigger" id="profileDropdownBtn" aria-expanded="false">
        <div class="avatar-box">
          <img src="${escapeHTML(avatarUrl)}" alt="${escapeHTML(namaLengkap)}" onerror="this.src='${defaultAvatar}'">
          <span class="avatar-badge">${jumlahPesanan}</span>
        </div>
        <div class="profile-meta">
          <span class="profile-name">${escapeHTML(namaLengkap)}</span>
          <span class="profile-role">${escapeHTML(levelName)}</span>
        </div>
        <i class="fa-solid fa-chevron-down profile-chevron"></i>
      </button>

      <div class="profile-dropdown" id="profileDropdownMenu">
        <div class="profile-dd-header">
          <div class="profile-dd-name">${escapeHTML(namaLengkap)}</div>
          <div class="profile-dd-email">${escapeHTML(user.email || '')}</div>
          <div class="profile-exp-row">
            <span class="level-pill"><i class="fa-regular fa-star"></i> ${escapeHTML(levelName)}</span>
            <span class="exp-text">${exp} EXP</span>
          </div>
          <div class="exp-bar-track">
            <div class="exp-bar-fill" style="width: ${expPercent}%;"></div>
          </div>
          <div class="exp-next-note">${expRemaining > 0 ? `${expRemaining} EXP lagi untuk naik level` : 'Level maksimal tercapai!'}</div>
        </div>

        <a href="${paths.pagesPrefix}dashboard.html">
          <i class="fa-regular fa-user"></i> Dashboard
        </a>
        <a href="${paths.pagesPrefix}profil.html">
          <i class="fa-solid fa-gear"></i> Pengaturan
        </a>
        <a href="${paths.pagesPrefix}gear-list.html">
          <i class="fa-solid fa-suitcase-rolling"></i> Gear List
        </a>
        <a href="${paths.pagesPrefix}tentang.html">
          <i class="fa-solid fa-circle-info"></i> Tentang
        </a>
        <div class="divider-line"></div>
        <button type="button" class="logout-action" id="nav-logout-btn">
          <i class="fa-solid fa-right-from-bracket"></i> Keluar
        </button>
      </div>
    `;

    const triggerBtn = document.getElementById('profileDropdownBtn');
    triggerBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = profileContainer.classList.toggle('open');
      triggerBtn.setAttribute('aria-expanded', String(isOpen));
    });

    document.addEventListener('click', () => {
      profileContainer.classList.remove('open');
      triggerBtn?.setAttribute('aria-expanded', 'false');
    });

    document.getElementById('nav-logout-btn')?.addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = `${paths.pagesPrefix}login.html`;
    });
  } else if (profileContainer) {
    const loginUrl = `${paths.pagesPrefix}login.html?redirect=${encodeURIComponent(window.location.href)}`;
    profileContainer.innerHTML = `
      <a href="${loginUrl}" class="btn-nav-login">
        <i class="fa-solid fa-right-to-bracket"></i> Masuk
      </a>
    `;
  }

  renderMobileDrawer(paths, user, jumlahPesanan);
}

initNavbarAuth();
