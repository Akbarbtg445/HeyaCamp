import { supabase } from './auth.js';

async function initNavbarAuth() {
  const navLinks = document.querySelector('.nav-links');
  const mobileNav = document.querySelector('.mobile-nav');
  if (!navLinks) return;

  const isInPagesFolder = window.location.pathname.includes('/pages/');
  const prefix = isInPagesFolder ? '' : 'pages/';

  const { data: { user } } = await supabase.auth.getUser();

  // Hapus item auth lama jika fungsi dipanggil ulang
  document.querySelectorAll('.nav-auth-item').forEach((el) => el.remove());

  if (user) {
    const meta = user.user_metadata || {};
    const namaPendek = (meta.nama_lengkap || meta.full_name || user.email.split('@')[0])
      .trim()
      .split(' ')[0];

    // Menu Riwayat Sewa di Navbar Desktop
    const riwayatLi = document.createElement('li');
    riwayatLi.className = 'nav-auth-item';
    riwayatLi.innerHTML = `
      <a href="${prefix}riwayat.html">
        <i class="fa-solid fa-clock-rotate-left"></i> Riwayat (${namaPendek})
      </a>
    `;

    // Tombol Keluar di Navbar Desktop
    const logoutLi = document.createElement('li');
    logoutLi.className = 'nav-auth-item';
    logoutLi.innerHTML = `
      <a href="#" id="nav-logout-btn" style="color: #fca5a5;">
        <i class="fa-solid fa-right-from-bracket"></i> Keluar
      </a>
    `;

    navLinks.appendChild(riwayatLi);
    navLinks.appendChild(logoutLi);

    // Tambah menu Riwayat di Mobile Bottom Nav
    if (mobileNav) {
      const mobileItem = document.createElement('a');
      mobileItem.href = `${prefix}riwayat.html`;
      mobileItem.className = 'mobile-nav-item nav-auth-item';
      if (window.location.pathname.endsWith('riwayat.html')) {
        mobileItem.classList.add('active');
      }
      mobileItem.innerHTML = `<i class="fa-solid fa-clock-rotate-left"></i><span>Riwayat</span>`;
      mobileNav.appendChild(mobileItem);
    }

    document.getElementById('nav-logout-btn')?.addEventListener('click', async (e) => {
      e.preventDefault();
      await supabase.auth.signOut();
      window.location.href = `${prefix}login.html`;
    });
  } else {
    // Tombol Masuk Basecamp jika belum login
    const loginLi = document.createElement('li');
    loginLi.className = 'nav-auth-item';
    loginLi.innerHTML = `
      <a href="${prefix}login.html">
        <i class="fa-solid fa-right-to-bracket"></i> Masuk
      </a>
    `;
    navLinks.appendChild(loginLi);

    if (mobileNav) {
      const mobileLogin = document.createElement('a');
      mobileLogin.href = `${prefix}login.html`;
      mobileLogin.className = 'mobile-nav-item nav-auth-item';
      mobileLogin.innerHTML = `<i class="fa-solid fa-right-to-bracket"></i><span>Masuk</span>`;
      mobileNav.appendChild(mobileLogin);
    }
  }
}

initNavbarAuth();