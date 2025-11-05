import { snackbar } from "./snackbar";
import { authFetch } from "./authFetch";
import { bufferToBase64 } from "./convertImg";
import { useStore } from "../store/useStore";
import { disconnectSocket } from "../socket";


export function setupSidebarActiveState(): void {
  const currentHash = window.location.hash || '#/dashboard';
  const currentPagePath = currentHash.replace(/^#\//, '');
  setupSidebarBottomSection();

  const navItems = document.querySelectorAll('.sidebar-nav-item');
  if (!navItems)
    snackbar.error("navItems Bulunamadı");
  navItems.forEach(item => {
    const itemPage = item.getAttribute('data-page');
    const itemIcon = item.querySelector('svg'); 

    item.classList.remove('active'); 

    if (itemIcon) itemIcon.classList.remove('text-pink-300'); 

    if (itemPage === currentPagePath) {
      item.classList.add('active'); 
    } else {
      item.classList.add('text-white'); 
    }
  });
}

export async function setupSidebarBottomSection(): Promise<void> {
  const sidebarProfileImg = document.getElementById('sidebar-profile-img') as HTMLImageElement;
  const sidebarUsernameSpan = document.getElementById('sidebar-username') as HTMLSpanElement;
  const sidebarLogoutBtn = document.getElementById('sidebar-logout-btn');

  if (!sidebarProfileImg || !sidebarUsernameSpan || !sidebarLogoutBtn) {
    console.warn("Sidebar alt bölüm elemanları bulunamadı. Lütfen HTML'i kontrol edin.");
    snackbar.error("Sidebar alt bölüm elemanları bulunamadı. Lütfen HTML'i kontrol edin.");
    return;
  }

  const token = localStorage.getItem("token");

  try {
    const profileRes = await authFetch("/api/profile", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });
    const profileData = await profileRes.json();

    useStore.setState({ user: profileData });

    const image = await bufferToBase64(profileData.photo);
    sidebarProfileImg.src = image || "";
    sidebarUsernameSpan.textContent = profileData.user?.username || "Bilinmeyen Kullanıcı";
    sidebarUsernameSpan.classList.remove("hidden");
  } catch (err: any) {
    console.error("Sidebar profil verisi yüklenirken hata:", err);
    snackbar.error(`Sidebar profil verisi yüklenirken ağ hatası: ${err.message || 'Bilinmeyen Hata'}`);
    sidebarProfileImg.src = "";
    sidebarUsernameSpan.textContent = "Yüklenemedi";
  } finally {
    sidebarProfileImg.hidden = false;
  }
  sidebarLogoutBtn.addEventListener('click', () => {
    disconnectSocket();
    
    localStorage.removeItem('token');
    
    useStore.setState({ user: null });
    
    snackbar.info("Başarıyla çıkış yapıldı!");
    window.location.hash = "#/login";
  });
}
