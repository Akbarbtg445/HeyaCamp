import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// Ganti dengan URL & Anon Key dari Project Settings -> API di Supabase HeyaCamp-Database
const SUPABASE_URL = 'https://thksrgevzinamnbhdrqz.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRoa3NyZ2V2emluYW1uYmhkcnF6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg2NDg5MjYsImV4cCI6MjA5NDIyNDkyNn0.VnAlU6B-ZXMta1cbB9scN2eBQbCkabg_98mJCw5j9ek';

const isConfigured = !SUPABASE_URL.includes('PROJECT_ID_ANDA');
export const supabase = isConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePwBtn = document.getElementById('toggle-password');
const submitBtn = document.getElementById('submit-btn');
const googleBtn = document.getElementById('google-login-btn');
const forgotBtn = document.getElementById('forgot-password-btn');
const alertBox = document.getElementById('auth-alert');

function showAlert(message, type = 'error') {
  alertBox.textContent = message;
  alertBox.className = `auth-alert ${type}`;
  alertBox.hidden = false;
}

// Toggle Lihat / Sembunyikan Kata Sandi
togglePwBtn?.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  togglePwBtn.textContent = isHidden ? 'Tutup' : 'Lihat';
});

// Proses Login Email & Password
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  alertBox.hidden = true;

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showAlert('Isi email dan kata sandi terlebih dahulu ya.');
    return;
  }

  if (!isConfigured) {
    showAlert('Tampilan login siap! Masukkan SUPABASE_URL & ANON_KEY di scripts/auth.js untuk mengaktifkan login.', 'success');
    return;
  }

  submitBtn.disabled = true;
  submitBtn.querySelector('.btn-text').textContent = 'Menyalakan api unggun...';

  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    showAlert('Berhasil masuk! Mengarahkan ke katalog...', 'success');
    setTimeout(() => {
      window.location.href = './katalog.html';
    }, 900);
  } catch (err) {
    showAlert(err.message === 'Invalid login credentials'
      ? 'Email atau kata sandi belum cocok.'
      : err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn-text').textContent = 'Masuk ke Basecamp';
  }
});

// Login dengan Google OAuth
googleBtn?.addEventListener('click', async () => {
  if (!isConfigured) {
    showAlert('Konfigurasikan Supabase URL & Anon Key terlebih dahulu untuk login Google.');
    return;
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: `${window.location.origin}/pages/katalog.html` }
  });
  if (error) showAlert(error.message);
});

// Reset Kata Sandi
forgotBtn?.addEventListener('click', async () => {
  const email = emailInput.value.trim();
  if (!email) {
    showAlert('Masukkan alamat emailmu di kolom email dulu untuk reset sandi.');
    return;
  }
  if (!isConfigured) {
    showAlert('Fitur reset sandi akan aktif setelah Supabase terhubung.', 'success');
    return;
  }
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/pages/login.html`
  });
  if (error) showAlert(error.message);
  else showAlert('Link reset kata sandi sudah dikirim ke emailmu.', 'success');
});