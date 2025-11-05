import { togglePassword } from '../../../utils/toogle'
import { snackbar } from '../../../utils/snackbar'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function initLoginEvents(): void {
  const form = document.getElementById("login-form") as HTMLFormElement | null;
  const passwordInput = document.getElementById("password") as HTMLInputElement | null;
  const usernameInput = document.getElementById("username") as HTMLInputElement | null;

  const toggleButtons = document.querySelectorAll<HTMLButtonElement>('button[data-toggle="password"]');

  toggleButtons.forEach((button) => {
    const targetId = button.dataset.targetId;
    if (!targetId) return;

    button.addEventListener("click", () => togglePassword(targetId, button));
  });

  if (!form || !usernameInput || !passwordInput) {
    console.error("Form elemanları bulunamadı.");
    return;
  }

  form.addEventListener("submit", async (e: Event) => {
    e.preventDefault();

    const username = usernameInput.value.trim();
    const password = passwordInput.value;

    const isEmail = username.includes('@');
    const payload = isEmail
      ? { email: username, password }
      : { username, password };

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          Accept: "*/*",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (data?.twoFactorToken)
      {
        localStorage.setItem("twoFactorToken", data.twoFactorToken);
        window.location.hash = "#/twofactorysecurity";
        return;

      }
      if (!response.ok) {
        snackbar.error(data.message ?? "Giriş başarısız");
        return;
      }

      if (data.token) {
        localStorage.setItem("token", data.token);
      }

      snackbar.success("Giriş başarılı! Yönlendiriliyorsunuz...");

      setTimeout(() => {
        window.location.hash = "#/dashboard";
      }, 1500);

    } catch (err: any) {
      const errorMessage = err?.message || 'Bilinmeyen bir hata oluştu.';
      snackbar.error(errorMessage);
    }
  });
}
