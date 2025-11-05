import { snackbar } from "../../utils/snackbar";
import { modal } from "../../utils/modal";
import { authFetch } from "../../utils/authFetch";

const token = localStorage.getItem("token");

const load2FAStatus = async () => {
  const statusInfoDiv = document.getElementById("2fa-status-info");
  const enableSection = document.getElementById("2fa-enable-section");
  const disableSection = document.getElementById("2fa-disable-section");
  const qrcodeDiv = document.getElementById("qrcode");
  const verifyCodeInput = document.getElementById("verify-2fa-code") as HTMLInputElement;
  const verifyBtn = document.getElementById("verify-2fa-btn");
  const disableCodeInput = document.getElementById("disable-2fa-code") as HTMLInputElement;
  const confirmDisableBtn = document.getElementById("confirm-disable-2fa-btn");


  if (!statusInfoDiv || !enableSection || !disableSection  || !qrcodeDiv || !verifyCodeInput || !verifyBtn || !disableCodeInput || !confirmDisableBtn) {
    snackbar.error("2FA bileşenleri bulunamadı veya oturum token'ı eksik.");
    return;
  }

  try {
    const response = await authFetch("/api/profile", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "2FA durumu yüklenemedi.");
    }

    const data = await response.json();
    const is2FAEnabled = data.user.twoFactor;

    if (is2FAEnabled) {
      statusInfoDiv.innerHTML = `<p class="text-green-400 text-lg font-semibold">2FA etkinleştirildi. Hesabınız daha güvende!</p>`;
      enableSection.classList.add("hidden");
      disableSection.classList.remove("hidden");
      qrcodeDiv.classList.add('hidden');
      verifyCodeInput.classList.add('hidden');
      verifyBtn.classList.add('hidden');
    } else {
      statusInfoDiv.innerHTML = `<p class="text-yellow-400 text-lg font-semibold">2FA şu anda etkin değil. Güvenliğinizi artırmak için etkinleştirebilirsiniz.</p>`;
      enableSection.classList.remove("hidden");
      disableSection.classList.add("hidden");
      disableCodeInput.classList.add('hidden');
      confirmDisableBtn.classList.add('hidden');
    }
    const enable2FABtn = document.getElementById("enable-2fa-btn");
    if(enable2FABtn) enable2FABtn.textContent = '2FA\'yı Etkinleştir';
  } catch (error: any) {
    console.error("2FA durumu yüklenirken hata:", error);
    snackbar.error(`2FA durumu yüklenemedi: ${error.message || 'Bilinmeyen Hata'}`);
    statusInfoDiv.innerHTML = `<p class="text-red-400 text-sm">2FA durumu yüklenirken bir hata oluştu.</p>`;
  }
};


const twoFaInitiate = () => {
  const enable2FABtn = document.getElementById("enable-2fa-btn");
  const qrcodeDiv = document.getElementById("qrcode");
  const verifyCodeInput = document.getElementById("verify-2fa-code") as HTMLInputElement;
  const verifyBtn = document.getElementById("verify-2fa-btn");

  if (!enable2FABtn || !qrcodeDiv || !verifyCodeInput || !verifyBtn) {
    console.warn("2FA başlatma bileşenleri bulunamadı.");
    return;
  }

  enable2FABtn.addEventListener("click", async () => {    
    if (qrcodeDiv.dataset.qrLoaded === 'true') {
      qrcodeDiv.classList.toggle('hidden');
      verifyCodeInput.classList.toggle('hidden');
      verifyBtn.classList.toggle('hidden');
      enable2FABtn.textContent = qrcodeDiv.classList.contains('hidden') ? '2FA\'yı Etkinleştir' : 'QR Kodunu Gizle';
      return;
    }

    try {
      const res = await authFetch("/api/2fa/initiate", {
        method: "POST",
      });

      if (!res.ok) {
        const error = await res.json();
        snackbar.error(error.message || "2FA başlatılırken bir sorun oluştu.");
        return;
      }

      const data = await res.json();

      if (data.qrCodeURL) {
        qrcodeDiv.innerHTML = `
          <p class="text-sm text-purple-200 mb-2">${data.message || "QR Kodu tarayarak 2FA'yı etkinleştirin."}</p>
          <img src="${data.qrCodeURL}" alt="2FA QR Code" class="mx-auto w-40 h-40 border border-purple-500/30 rounded" />
        `;
        qrcodeDiv.dataset.qrLoaded = 'true';
        
        qrcodeDiv.classList.remove('hidden');
        verifyCodeInput.classList.remove('hidden');
        verifyBtn.classList.remove('hidden');
        enable2FABtn.textContent = 'QR Kodunu Gizle';
        snackbar.success("2FA QR Kodu başarıyla oluşturuldu. Lütfen kodu tarayın ve doğrulayın.");
      } else {
        snackbar.warning("2FA QR kodu alınamadı, ancak işlem tamamlandı.");
      }
    } catch (err: any) {
      console.error("2FA başlatılamadı:", err);
      snackbar.error(`2FA başlatılırken beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
      qrcodeDiv.innerHTML = `<p class="text-red-400 text-sm">QR kod alınamadı. Lütfen konsolu kontrol edin.</p>`;
    }
  });
};

const twoFaVerify = () => {
  const verify2FABtn = document.getElementById("verify-2fa-btn");
  const codeInput = document.getElementById("verify-2fa-code") as HTMLInputElement;

  if (!verify2FABtn || !codeInput) return;

  verify2FABtn.addEventListener("click", async () => {
    const code = codeInput.value.trim();
    if (!code || code.length !== 6 || !/^\d{6}$/.test(code)) {
      snackbar.warning("Lütfen 6 haneli geçerli bir doğrulama kodu girin.");
      return;
    }

    try {
      const response = await authFetch("/api/2fa/verify", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ code })
      });

      const data = await response.json();

      if (response.ok) {
        snackbar.success("✅ İki Faktörlü Kimlik Doğrulama başarıyla etkinleştirildi!");
        codeInput.value = '';
        load2FAStatus();
      } else {
        snackbar.error(`❌ 2FA doğrulama başarısız: ${data.message || "Hatalı veya süresi dolmuş kod."}`);
      }
    } catch (err: any) {
      console.error("2FA doğrulama hatası:", err);
      snackbar.error(`2FA doğrulanırken beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }
  });
};

const twoFaDisable = () => {
  const disable2FABtn = document.getElementById("disable-2fa-btn");
  const disableCodeInput = document.getElementById("disable-2fa-code") as HTMLInputElement;
  const confirmDisableBtn = document.getElementById("confirm-disable-2fa-btn");

  if (!disable2FABtn || !disableCodeInput || !confirmDisableBtn) {
    console.warn("2FA devre dışı bırakma bileşenleri bulunamadı.");
    return;
  }

  disable2FABtn.addEventListener("click", () => {
    disableCodeInput.classList.toggle('hidden');
    confirmDisableBtn.classList.toggle('hidden');
    disable2FABtn.textContent = disableCodeInput.classList.contains('hidden') ? '2FA\'yı Devre Dışı Bırak' : 'Alanları Gizle';
  });

  confirmDisableBtn.addEventListener("click", () => {
    const twoFaCode = disableCodeInput.value.trim();
    if (!twoFaCode || twoFaCode.length !== 6 || !/^\d{6}$/.test(twoFaCode)) {
      snackbar.warning("Lütfen 6 haneli geçerli bir 2FA kodu girin.");
      return;
    }

    modal.prompt(
      'Şifrenizi Onaylayın',
      'İşlemi tamamlamak için lütfen şifrenizi girin.',
      async (password: string) => {
        try {
          const token = localStorage.getItem("token");
          const response = await authFetch("/api/2fa/disable", {
            method: "PATCH",
            headers: {
              "Authorization": `Bearer ${token}`,
              "Content-Type": "application/json"
            },
            body: JSON.stringify({ code: twoFaCode, password: password })
          });

          const data = await response.json();

          if (response.ok) {
            snackbar.success("✅ İki Faktörlü Kimlik Doğrulama başarıyla devre dışı bırakıldı!");
            disableCodeInput.value = '';
            load2FAStatus();
          } else {
            snackbar.error(`❌ 2FA devre dışı bırakma başarısız: ${data.message || "Hatalı kod, şifre veya işlem başarısız."}`);
          }
        } catch (err: any) {
          console.error("2FA devre dışı bırakma hatası:", err);
          snackbar.error(`2FA devre dışı bırakılırken beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
        }
      },
      () => {
        snackbar.info("2FA devre dışı bırakma işlemi iptal edildi.");
      },
      "password"
    );
  });
};

const passChange = () => {
  const passForm = document.getElementById("password-change-form") as HTMLFormElement | null;
  if (!passForm) return;

  passForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const oldPasswordInput = document.getElementById("oldPassword") as HTMLInputElement;
    const newPasswordInput = document.getElementById("newPassword") as HTMLInputElement;
    const confirmPasswordInput = document.getElementById("confirmPassword") as HTMLInputElement;

    const oldPassword = oldPasswordInput.value.trim();
    const newPassword = newPasswordInput.value.trim();
    const confirmPassword = confirmPasswordInput.value.trim();

    if (!oldPassword || !newPassword || !confirmPassword) {
      snackbar.warning("Tüm şifre alanları doldurulmalıdır.");
      return;
    }
    if (newPassword !== confirmPassword) {
      snackbar.error("Yeni şifreler eşleşmiyor!");
      return;
    }
    if (newPassword.length < 6) {
      snackbar.warning("Yeni şifreniz en az 6 karakter olmalıdır.");
      return;
    }
    if (oldPassword === newPassword) {
      snackbar.warning("Eski şifrenizle yeni şifreniz aynı olamaz.");
      return;
    }

    const payload = {
      oldPass: oldPassword,
      newPass: newPassword,
      newPassTrue: confirmPassword
    };

    try {
      const res = await authFetch("/api/passChange", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        snackbar.success(data.message || "Şifreniz başarıyla değiştirildi.");
        oldPasswordInput.value = '';
        newPasswordInput.value = '';
        confirmPasswordInput.value = '';
      } else {
        const error = data.message;
        snackbar.error(error || "Şifre değiştirilemedi.");
      }
    } catch (err: any) {
      console.error("Şifre değiştirme hataı:", err);
      snackbar.error(`Şifre değiştirilirken beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }
  });
};

const imageChange = async () => {
  const photoInput = document.getElementById("photo-input") as HTMLInputElement;
  const imagePreview = document.getElementById("imageLabel") as HTMLImageElement;

  if (!photoInput || !imagePreview) {
    console.warn("Fotoğraf yükleme elemanları bulunamadı. Lütfen HTML'i kontrol edin.");
    return;
  }
 try {
      const res = await authFetch("/api/profile/photo");
      if (res.ok) {
          const imageBlob = await res.blob();
          imagePreview.src = URL.createObjectURL(imageBlob);
      } else {
        snackbar.error("Profil fotoğrafı yüklenirken bir hata oluştu.");
      }
    } catch (err: any) {
      console.error("Fotoğraf yükleme hatası:", err);
      snackbar.error(`Fotoğraf yüklenirken beklenmeyen bir ağ hatası oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }


  const handleImageSelect = () => {
    const photo = photoInput.files ? photoInput.files[0] : null;

    if (photo) {
      const maxSize = 5 * 1024 * 1024;
      if (photo.size > maxSize) {
        snackbar.error("Dosya boyutu çok büyük! Lütfen 5MB'tan küçük bir resim seçin.");
        photoInput.value = '';
        imagePreview.src = "";
        return;
      }

      const validTypes = ['image/png'];
      if (!validTypes.includes(photo.type)) {
        snackbar.error("Geçersiz dosya türü! Sadece PNG formatında resimler kabul edilir.");
        photoInput.value = '';
        imagePreview.src = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        imagePreview.src = e.target!.result as string;
        imagePreview.hidden = false;
        snackbar.info("Resim önizlemesi hazır.");
      };
      reader.onerror = () => {
        snackbar.error("Resim önizlemesi yüklenirken bir hata oluştu.");
      };
      reader.readAsDataURL(photo);
    } else {
      imagePreview.src = "";
      imagePreview.hidden = false;
      snackbar.warning("Lütfen bir fotoğraf seçin.");
    }
  };

  photoInput.addEventListener("change", handleImageSelect);

  const photoUploadForm = document.getElementById("photo-upload-form") as HTMLFormElement;
  photoUploadForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const photo = photoInput.files ? photoInput.files[0] : null;
    if (!photo) {
      snackbar.warning("Lütfen yüklemek için bir fotoğraf seçin.");
      return;
    }

    const formData = new FormData();
    formData.append("photo", photo); 
    try {
      const res = await authFetch("/api/profile/photo", {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        snackbar.success(data.message || "Profil fotoğrafı başarıyla yüklendi!");
        photoInput.value = ''; 
      } else {
        snackbar.error(data.message || "Profil fotoğrafı yüklenirken bir hata oluştu.");
      }
    } catch (err: any) {
      console.error("Fotoğraf yükleme hatası:", err);
      snackbar.error(`Fotoğraf yüklenirken beklenmeyen bir ağ hatası oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }
  });
};

const setProfile = (): void => {

  authFetch("/api/profile", {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })
    .then(async (response) => {
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Profil verileri yüklenemedi.");
      }
      return response.json();
    })
    .then((data) => {
      (document.getElementById("name") as HTMLInputElement).value = data.user.name || "";
      (document.getElementById("surname") as HTMLInputElement).value = data.user.surname || "";
      (document.getElementById("username") as HTMLInputElement).value = data.user.username || "";
      (document.getElementById("email") as HTMLInputElement).value = data.user.email || "";
      
      const imageLabel = document.getElementById("imageLabel") as HTMLImageElement;
      if (imageLabel && data.user.profilePhotoUrl) {
          imageLabel.src = data.user.profilePhotoUrl;
          imageLabel.hidden = false;
      } else if (imageLabel) {
          imageLabel.hidden = false;
      }
      snackbar.success("Profil bilgileri başarıyla yüklendi.");
    })
    .catch((error) => {
      console.error("Error fetching profile data:", error);
      snackbar.error(`Profil verileri yüklenirken bir hata oluştu: ${error.message || 'Bilinmeyen Hata'}`);
    });

  const profileForm = document.getElementById("profile-form") as HTMLFormElement;
  profileForm?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = (document.getElementById("name") as HTMLInputElement).value.trim();
    const surname = (document.getElementById("surname") as HTMLInputElement).value.trim();
    const username = (document.getElementById("username") as HTMLInputElement).value.trim();
    const email = (document.getElementById("email") as HTMLInputElement).value.trim();

    const payload = { name, surname, username, email };

    try {
      const res = await authFetch("/api/user/reset", {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        snackbar.success(data.message || "Profil bilgileri başarıyla güncellendi.");
        localStorage.setItem('token',data.token);
      } else {
        snackbar.error(data.message || "Profil bilgileri güncellenirken bir hata oluştu.");
      }
    } catch (err: any) {
      console.error("Profil güncelleme hatası:", err);
      snackbar.error(`Profil güncellenirken beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
    }
  });
};

export function Settings():void {

  const tabs = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const selected = tab.getAttribute('data-tab');

      tabs.forEach(t => {
        t.classList.remove('border-b-4', 'border-pink-500', 'font-bold', 'text-pink-300', 'hover:text-white');
        t.classList.add('text-purple-300');
      });
      tab.classList.add('border-b-4', 'border-pink-500', 'font-bold', 'text-pink-300', 'hover:text-white');

      tabContents.forEach(content => {
        content.classList.add('hidden');
      });
      const selectedTabContent = document.getElementById('tab-content-' + selected);
      if (selectedTabContent) {
        selectedTabContent.classList.remove('hidden');
      } else {
        console.warn(`Tab içeriği bulunamadı: tab-content-${selected}`);
      }
    });
  });

  const defaultTab = document.querySelector('.tab-btn[data-tab="profile"]');
  if (defaultTab) {
    defaultTab.dispatchEvent(new Event('click'));
  }

  setProfile();
  load2FAStatus();
  twoFaInitiate();
  twoFaVerify();
  twoFaDisable();
  passChange();
  imageChange();
};