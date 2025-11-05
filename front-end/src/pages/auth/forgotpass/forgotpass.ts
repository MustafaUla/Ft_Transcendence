import { snackbar } from "../../../utils/snackbar.js";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function initForgotPasswordEvents(): void {
  const form1 = document.getElementById(
    "forgot-step1-form"
  ) as HTMLFormElement | null;
  const form2 = document.getElementById(
    "forgot-step2-form"
  ) as HTMLFormElement | null;
  const passform = document.getElementById(
    "reset-pass"
  ) as HTMLFormElement | null;

  const resendCodeButton = document.getElementById(
    "resendCodeButton"
  ) as HTMLButtonElement | null;

  let identifier: string;
  let resetToken: string;

  if (!form1 || !form2 || !passform || !resendCodeButton) {
    console.error(
      "Required DOM elements not found. Lütfen HTML yapınızı kontrol edin."
    );
    return;
  }

  form1.addEventListener("submit", async (e) => {
    e.preventDefault();
    const input = document.getElementById("userIdentifier") as HTMLInputElement;
    identifier = input?.value.trim();

    if (!identifier) {
      snackbar.warning("Kullanıcı adı veya e-posta boş bırakılamaz.");
      return;
    }

    const isEmail = identifier.includes("@");
    const payload = isEmail ? { email: identifier } : { username: identifier };

    try {
      const response = await fetch(`${API_BASE_URL}/api/password/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        snackbar.success(
          data.message ||
            "Şifre sıfırlama talimatları gönderildi. E-postanızı kontrol edin."
        );

        form1.classList.add("hidden");
        form2.classList.remove("hidden");
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Bilinmeyen sunucu hatası." }));
        snackbar.error(
          errorData.message || `Şifre sıfırlama başarısız: ${response.status}`
        );
      }
    } catch (err: any) {
      console.error("Şifre sıfırlama isteği sırasında hata:", err);
      snackbar.error(
        `Şifre sıfırlama isteği gönderilemedi: ${err.message || "Ağ hatası."}`
      );
    }
  });

  form2.addEventListener("submit", async (e) => {
    e.preventDefault();
    const codeInput = document.getElementById(
      "verificationCode"
    ) as HTMLInputElement;
    const code = codeInput?.value.trim();

    if (!code) {
      snackbar.warning("Doğrulama kodu boş bırakılamaz.");
      return;
    }

    if (!identifier) {
      snackbar.error("Kullanıcı bilgisi eksik. Lütfen baştan başlayın.");
      return;
    }
    const isEmail = identifier.includes("@");
    const payload = isEmail
      ? { email: identifier, code: code }
      : { username: identifier, code: code };

    try {
      const response = await fetch(
        "/api/password/reset/verify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.resetToken) {
          resetToken = data.resetToken;
          snackbar.success(
            "Kod doğrulandı. Yeni şifrenizi belirleyebilirsiniz."
          );
          form2.classList.add("hidden");
          passform.classList.remove("hidden");
        } else {
          snackbar.error(
            data.message || "Doğrulama kodu geçersiz veya süresi dolmuş."
          );
        }
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Bilinmeyen sunucu hatası." }));
        snackbar.error(
          errorData.message || `Doğrulama başarısız: ${response.status}`
        );
      }
    } catch (err: any) {
      console.error("Kod doğrulama isteği sırasında hata:", err);
      snackbar.error(
        `Kod doğrulama isteği gönderilemedi: ${err.message || "Ağ hatası."}`
      );
    }
  });

  resendCodeButton.addEventListener("click", async () => {
    if (!identifier) {
      snackbar.error("Kullanıcı bilgisi eksik. Lütfen baştan başlayın.");
      return;
    }

    const isEmail = identifier.includes("@");
    const payload = isEmail ? { email: identifier } : { username: identifier };

    resendCodeButton.disabled = true;
    resendCodeButton.textContent = "Resending...";
    snackbar.info("Your new code is being sent...");

    try {
      const response = await fetch("/api/password/reset", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        snackbar.success(
          data.message ||
            "Yeni doğrulama kodu gönderildi. E-postanızı kontrol edin."
        );
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Bilinmeyen sunucu hatası." }));
        snackbar.error(
          errorData.message || `Kod tekrar gönderilemedi: ${response.status}`
        );
      }
    } catch (err: any) {
      console.error("Kod tekrar gönderme isteği sırasında hata:", err);
      snackbar.error(
        `Kod tekrar gönderilemedi: ${err.message || "Ağ hatası."}`
      );
    } finally {
      setTimeout(() => {
        resendCodeButton.disabled = false;
        resendCodeButton.textContent = "Resend";
      }, 5000);
    }
  });

  passform.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pass1Input = document.getElementById("password1") as HTMLInputElement;
    const pass2Input = document.getElementById("password2") as HTMLInputElement;

    const pass1 = pass1Input.value.trim();
    const pass2 = pass2Input.value.trim();

    if (!pass1 || !pass2) {
      snackbar.warning("Şifre alanları boş bırakılamaz.");
      return;
    }
    if (pass1 !== pass2) {
      snackbar.error("Şifreler eşleşmiyor!");
      return;
    }
    if (pass1.length < 6) {
      snackbar.warning("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    const payload = {
      password: pass1,
    };

    if (!resetToken) {
      snackbar.error("Şifre sıfırlama token'ı eksik. Lütfen baştan başlayın.");
      return;
    }

    try {
      const response = await fetch(
        "/api/password/reset/update",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resetToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      if (response.ok) {
        const data = await response.json();
        snackbar.success(data.message || "Şifreniz başarıyla güncellendi!");

        setTimeout(() => {
          window.location.hash = "#/login";
        }, 1500);
      } else {
        const errorData = await response
          .json()
          .catch(() => ({ message: "Bilinmeyen sunucu hatası." }));
        snackbar.error(
          errorData.message || `Şifre güncellenemedi: ${response.status}`
        );
      }
    } catch (err: any) {
      console.error("Şifre güncelleme isteği sırasında hata:", err);
      snackbar.error(
        `Şifre güncelleme isteği gönderilemedi: ${err.message || "Ağ hatası."}`
      );
    }
  });
}
