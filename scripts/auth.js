import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'https://thksrgevzinamnbhdrqz.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRoa3NyZ2V2emluYW1uYmhkcnF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NDg5MjYsImV4cCI6MjA5NDIyNDkyNn0.VnAlU6B-ZXMta1cbB9scN2eBQbCkabg_98mJCw5j9ek';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Escape karakter HTML untuk mencegah XSS saat merender data ke DOM.
 */
export function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(/[&<>'"]/g, (tag) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag]));
}

/**
 * Validasi URL agar hanya mengizinkan skema http(s) atau path lokal/data-image aman.
 */
export function safeUrl(url, fallback = '') {
  if (!url) return fallback;
  const trimmed = String(url).trim();
  if (/^(https?:\/\/|\/|\.\.?\/|images\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

/**
 * Konversi link share Google Drive ke URL gambar langsung yang lebih stabil.
 */
export function convertGoogleDriveUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (trimmed.includes('drive.google.com')) {
    const match = trimmed.match(/\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`;
    }
  }
  return trimmed;
}

window.HeyaUtils = { escapeHTML, safeUrl, convertGoogleDriveUrl };

const isAuthPage = /\/(login|register)(\.html)?$/.test(window.location.pathname);

function getRedirectTarget() {
  const params = new URLSearchParams(window.location.search);
  const redirectParam = params.get('redirect');
  if (redirectParam) {
    try {
      const url = new URL(redirectParam, window.location.origin);
      if (url.origin === window.location.origin) {
        return url.href;
      }
    } catch (_) {}
  }
  return new URL('../index.html', window.location.href).href;
}

const alertBox = document.getElementById('auth-alert');

function showAlert(message, type = 'error') {
  if (!alertBox) return;
  alertBox.textContent = message;
  alertBox.className = `auth-alert ${type}`;
  alertBox.hidden = false;
}

// Jika user sudah login (atau baru saja klik link konfirmasi email), alihkan ke halaman utama
if (isAuthPage) {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session) {
      window.location.replace(getRedirectTarget());
    }
  });

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_IN' && session) {
      showAlert('Akun aktif! Mengarahkan ke Basecamp...', 'success');
      setTimeout(() => {
        window.location.replace(getRedirectTarget());
      }, 700);
    }
  });
}

// Toggle Lihat / Sembunyikan Kata Sandi (mendukung login.html & register.html)
document.querySelectorAll('.toggle-pw').forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('data-target') || 'password';
    const input = document.getElementById(targetId);
    if (!input) return;

    const isHidden = input.type === 'password';
    input.type = isHidden ? 'text' : 'password';
    btn.textContent = isHidden ? 'Tutup' : 'Lihat';
  });
});

// ==========================================
// 1. LOGIKA LOGIN (pages/login.html)
// ==========================================
const loginForm = document.getElementById('login-form');
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (alertBox) alertBox.hidden = true;

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const submitBtn = document.getElementById('submit-btn');

  if (!email || !password) {
    showAlert('Isi email dan kata sandi terlebih dahulu ya.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Menyalakan api unggun...';

  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    showAlert('Berhasil masuk! Membuka basecamp...', 'success');
    setTimeout(() => {
      window.location.replace(getRedirectTarget());
    }, 700);
  } catch (err) {
    let pesan = err.message;
    if (err.message === 'Invalid login credentials') {
      pesan = 'Email atau kata sandi salah (atau akun belum terdaftar).';
    } else if (err.message === 'Email not confirmed') {
      pesan = 'Email belum dikonfirmasi. Cek inbox emailmu atau matikan Confirm Email di Supabase.';
    }
    showAlert(pesan);
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-text').textContent = 'Masuk ke Basecamp';
  }
});

// ==========================================
// 2. LOGIKA REGISTER (pages/register.html)
// ==========================================
const registerForm = document.getElementById('register-form');
const regNamaInput = document.getElementById('reg-nama');
const regWaInput = document.getElementById('reg-wa');

// Filter karakter agar sesuai aturan validasi form di katalog.html
regNamaInput?.addEventListener('input', () => {
  regNamaInput.value = regNamaInput.value.replace(/[^a-zA-Z\s]/g, '');
});
regWaInput?.addEventListener('input', () => {
  regWaInput.value = regWaInput.value.replace(/[^0-9]/g, '');
});

registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (alertBox) alertBox.hidden = true;

  const nama = regNamaInput.value.trim();
  const noWa = regWaInput.value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;
  const submitBtn = document.getElementById('reg-submit-btn');

  if (!nama || !noWa || !email || !password) {
    showAlert('Lengkapi semua kolom pendaftaran terlebih dahulu.');
    return;
  }
  if (password.length < 6) {
    showAlert('Kata sandi minimal harus 6 karakter.');
    return;
  }
  if (password !== confirm) {
    showAlert('Konfirmasi kata sandi tidak sama.');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Mendirikan tenda...';

  try {
    const loginRedirectUrl = new URL('./login.html', window.location.href).href;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: loginRedirectUrl,
        data: {
          nama_lengkap: nama,
          no_whatsapp: noWa
        }
      }
    });

    if (error) throw error;

    if (data.session) {
      showAlert('Akun berhasil dibuat! Membuka basecamp...', 'success');
      setTimeout(() => {
        window.location.replace(getRedirectTarget());
      }, 800);
    } else {
      showAlert('Pendaftaran berhasil! Cek kotak masuk (atau folder Spam) emailmu lalu klik link konfirmasi.', 'success');
      registerForm.reset();
    }
  } catch (err) {
    showAlert(
      err.message.includes('already registered')
        ? 'Email ini sudah terdaftar. Silakan langsung masuk.'
        : err.message
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-text').textContent = 'Buat Akun Basecamp';
  }
});

// ==========================================
// 3. LOGIN / DAFTAR GOOGLE & RESET SANDI
// ==========================================
document.getElementById('google-login-btn')?.addEventListener('click', async () => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: getRedirectTarget() }
  });
  if (error) showAlert(error.message);
});

document.getElementById('forgot-password-btn')?.addEventListener('click', async () => {
  const email = document.getElementById('email')?.value.trim();
  if (!email) {
    showAlert('Masukkan alamat emailmu di kolom email dulu untuk reset sandi.');
    return;
  }
  const resetRedirectUrl = new URL('./login.html', window.location.href).href;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: resetRedirectUrl
  });
  if (error) showAlert(error.message);
  else showAlert('Link reset kata sandi sudah dikirim ke emailmu.', 'success');
});