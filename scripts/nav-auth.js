import { supabase } from './auth.js';

const DEFAULT_AVATAR = 'https://i.pinimg.com/736x/63/f7/b9/63f7b9e05066366fc3a65f4c3ae9eebd.jpg';

function escapeHTML(str) {
  return String(str || '').replace(/[&<>'"]/g, (tag) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag]));
}

async function initNavbarAuth() {
  const isInPagesFolder = window.location.pathname.includes('/pages/');
  const prefix = isInPagesFolder ? '' : 'pages/';

  // Tandai link aktif otomatis (desktop & mobile)
  const currentFile = decodeURIComponent(window.location.pathname.split('/').pop() || 'index.html');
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

  // Pastikan wadah profil ada di dalam .nav-pill atau .navbar
  let profileContainer = document.getElementById('navProfileContainer');
  if (!profileContainer) {
    const navParent = document.querySelector('.nav-pill') || document.querySelector('.navbar');
    if (!navParent) return;
    profileContainer = document.createElement('div');
    profileContainer.id = 'navProfileContainer';
    profileContainer.className = 'nav-profile-wrapper';
    navParent.appendChild(profileContainer);
  }

  const { data: { user } } = await supabase.auth.getUser();

  if (user) {
    const meta = user.user_metadata || {};
    const namaLengkap = (meta.nama_lengkap || meta.full_name || user.email.split('@')[0]).trim();
    const avatarUrl = meta.avatar_url || meta.picture || DEFAULT_AVATAR;

    // Hitung jumlah pesanan milik user untuk angka badge di avatar
    let jumlahPesanan = 0;
    const { count } = await supabase
      .from('Pesanan')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    if (typeof count === 'number') {
      jumlahPesanan = count;
    }

    profileContainer.innerHTML = `
      <button type="button" class="profile-trigger" id="profileDropdownBtn" aria-expanded="false">
        <div class="avatar-box">
          <img src="${escapeHTML(avatarUrl)}" alt="${escapeHTML(namaLengkap)}" onerror="this.src='${DEFAULT_AVATAR}'">
          <span class="avatar-badge">${jumlahPesanan}</span>
        </div>
        <div class="profile-meta">
          <span class="profile-name">${escapeHTML(namaLengkap)}</span>
          <span class="profile-role">Camper Pemula</span>
        </div>
        <i class="fa-solid fa-chevron-down profile-chevron"></i>
      </button>

      <div class="profile-dropdown" id="profileDropdownMenu">
        <a href="${prefix}riwayat.html">
          <i class="fa-solid fa-clock-rotate-left"></i> Riwayat Sewa (${jumlahPesanan})
        </a>
        <a href="${prefix}boking.html">
          <i class="fa-solid fa-mountain"></i> Alat Sedang Disewa
        </a>
        <div class="divider-line"></div>
        <button type="button" class="logout-action" id="nav-logout-btn">
          <i class="fa-solid fa-right-from-bracket"></i> Keluar
        </button>
      </div>
    `;

    // Buka / tutup dropdown saat profil diklik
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

    // Proses Logout
    document.getElementById('nav-logout-btn')?.addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = `${prefix}login.html`;
    });
  } else {
    profileContainer.innerHTML = `
      <a href="${prefix}login.html" class="btn-nav-login">
        <i class="fa-solid fa-right-to-bracket"></i> Masuk
      </a>
    `;
  }
}

initNavbarAuth();