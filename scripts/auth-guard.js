import { supabase } from './auth.js';

// Sembunyikan halaman sementara agar tidak berkedip sebelum sesi dicek
document.documentElement.style.visibility = 'hidden';

const isInPagesFolder = window.location.pathname.includes('/pages/');
const loginPath = isInPagesFolder ? './login.html' : './pages/login.html';

async function cekWajibLogin() {
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    const tujuanAwal = encodeURIComponent(window.location.href);
    window.location.replace(`${loginPath}?redirect=${tujuanAwal}`);
    return;
  }

  // Sesi valid, tampilkan halaman
  document.documentElement.style.visibility = 'visible';
}

// Jika user logout dari tab lain, langsung arahkan ke halaman login
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT' || !session) {
    window.location.replace(loginPath);
  }
});

cekWajibLogin();