import { togglePassword } from '../../../utils/toogle.js'
import { snackbar } from '../../../utils/snackbar.js'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function initRegisterEvents(): void {
  const form = document.getElementById("signup-form") as HTMLFormElement | null;
  const nameInput = document.getElementById("name") as HTMLInputElement | null;
  const surnameInput = document.getElementById("surname") as HTMLInputElement | null;
  const emailInput = document.getElementById("email") as HTMLInputElement | null;
  const passwordInput = document.getElementById("password") as HTMLInputElement | null;
  const passwordRetryInput = document.getElementById("passwordretry") as HTMLInputElement | null;
  const usernameInput = document.getElementById("username") as HTMLInputElement | null;
  const errorBox = document.getElementById("password-error") as HTMLDivElement | null;
  const toggleButtons = document.querySelectorAll<HTMLButtonElement>('button[data-toggle="password"]');

  toggleButtons.forEach((button) => {
    const targetId = button.dataset.targetId;
    if (!targetId) return;

    button.addEventListener("click", () => togglePassword(targetId, button));
  });

  if (!form || !emailInput || !usernameInput || !passwordInput || !passwordRetryInput || !nameInput || !surnameInput) {
    console.error("Form elemanları bulunamadı.");
    return;
  }

  form.addEventListener("submit", async (e: Event) => {
    e.preventDefault();

    const email = emailInput.value.trim();
    const username = usernameInput.value.trim();
    const name = nameInput.value.trim();
    const surname = surnameInput.value.trim();
    const password = passwordInput.value;
    const retry = passwordRetryInput.value;

    if (password !== retry) {
      errorBox!.innerHTML = 'Passwords do not match!';
      errorBox?.classList.remove("hidden");
      errorBox?.classList.add(
        "text-sm",
        "text-pink-50",
        "bg-red-500",
        "border",
        "border-red-500",
        "rounded",
        "px-3",
        "py-2"
      );
      return ;
    }
    if (password?.length < 6)
    {
      errorBox!.innerHTML = 'Password must be at least 6 characters.';
      errorBox?.classList.remove("hidden");
      errorBox?.classList.add(
        "text-sm",
        "text-white",
        "bg-red-600",
        "border",
        "border-red-700",
        "rounded-lg",
        "px-4",
        "py-3",
        "shadow-md",
        "flex",
        "items-center",
        "gap-2",
        "mt-4"
      );
      return ;
    }
    const payload = {
      username,
      email,
      password,
      name,
      surname
    };

    try {
      errorBox!.innerHTML = '';
      errorBox?.classList.add("hidden");  
      errorBox?.classList.remove(
        "text-sm",
        "text-pink-50",
        "bg-red-500",
        "border",
        "border-red-500",
        "rounded",
        "px-3",
        "py-2"
      );
      const response = await fetch(`${API_BASE_URL}/api/register`, {
        method: "POST",
        headers: {
          Accept: "*/*",
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        snackbar.error("Signup failed: " + (data?.details ?? data?.message ?? "Unknown error"));
        return;
      }
      snackbar.success("kayıt başarılı!");
      setTimeout(() => {
        window.location.hash = "#/login";
      }, 1500);

    } catch (err:any) {
      const errorMessage = err?.message || 'An unexpected error occurred.';
      snackbar.error(errorMessage);
    }
  });
}
