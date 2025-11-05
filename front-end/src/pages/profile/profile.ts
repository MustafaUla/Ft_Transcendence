import { snackbar } from "../../utils/snackbar";
import { modal } from "../../utils/modal";
import { bufferToBase64 } from "../../utils/convertImg";
import { authFetch } from "../../utils/authFetch";
import { fetchAndSetCurrentUser } from "../../store/useStore";



export async function initProfileView(userId?: string): Promise<void> {
    const token = localStorage.getItem("token");

    const profileViewTitle = document.getElementById("profile-view-title");
    const profileViewImg = document.getElementById("profile-view-img") as HTMLImageElement;
    const profileViewUsername = document.getElementById("profile-view-username");
    const profileViewName = document.getElementById("profile-view-name");
    const profileViewSurname = document.getElementById("profile-view-surname");
    const profileViewEmail = document.getElementById("profile-view-email");
    const profileView2FAStatus = document.getElementById("profile-view-2fa-status");
    const view2Fa = document.getElementById("2fa-view"); 
    const profileActionsDiv = document.getElementById("profile-actions");

    const statsPlayed = document.getElementById("stats-played");
    const statsWon = document.getElementById("stats-won");
    const statsLost = document.getElementById("stats-lost");
    const statsWinRate = document.getElementById("stats-win-rate");


    if (!profileViewImg || !profileViewUsername || !profileViewName || !profileViewSurname || !profileViewEmail || !profileView2FAStatus || !view2Fa || !profileActionsDiv || !profileViewTitle || !statsPlayed || !statsWon || !statsLost || !statsWinRate) {
        console.warn("Profil görüntüleme elemanlarından bazıları bulunamadı.");
        snackbar.error("Profil sayfası yüklenirken bir sorun oluştu. Eksik elementler.");
        return;
    }

    profileViewTitle.textContent = "👤 Profil";
    profileViewUsername.textContent = "Yükleniyor...";
    profileViewName.textContent = "Yükleniyor...";
    profileViewSurname.textContent = "Yükleniyor...";
    profileViewEmail.textContent = "Yükleniyor...";
    profileView2FAStatus.textContent = "Yükleniyor...";
    statsPlayed.textContent = "0";
    statsWon.textContent = "0";
    statsLost.textContent = "0";
    statsWinRate.textContent = "0%";
    profileActionsDiv.innerHTML = '';

    let apiUrl = "/api/profile";
    let isOwnProfile = true;
    const ownProfile = await fetchAndSetCurrentUser();
    let ownId = "";
    if (ownProfile)
    {
        ownId = ownProfile.id;
    }
    if (userId && !isNaN(parseFloat(userId)) && (ownId && ownId.toString() !== userId.toString())) {
        view2Fa.classList.add('hidden');
        apiUrl = `/api/user/${userId}`;
        isOwnProfile = false;
        profileViewTitle.textContent = "👥 Kullanıcı Profili";
}

    try {
        const profileResponse = await authFetch(apiUrl, {
            method: "GET",
        });

        if (!profileResponse.ok) {
            const errorData = await profileResponse.json();
            throw new Error(errorData.message || "Profil verileri yüklenemedi.");
        }

        const data = await profileResponse.json();
        let photo = data.photo;
        const user = data.user;       
        let profilePhotoUrl = ""; 
        if (photo) {
             profilePhotoUrl = await bufferToBase64(photo);
        } 

        profileViewImg.src = profilePhotoUrl;
        profileViewUsername.textContent = user.username || "Yok";
        profileViewName.textContent = user.name || "Yok";
        profileViewSurname.textContent = user.surname || "Yok";
        profileViewEmail.textContent = user.email || "Yok";
        profileView2FAStatus.textContent = user.twoFactor ? "Etkin" : "Devre Dışı";
        profileView2FAStatus.className = user.twoFactor ? "text-green-400" : "text-red-400";

        try {
            let statsUrl = "/api/user/game-stats";
            if (!isOwnProfile) {
                statsUrl = `/api/user/${userId}/game-stats`;
            }

            const statsResponse = await authFetch(statsUrl, {
                method: "GET",
            });

            if (statsResponse.ok) {
                const statsData = await statsResponse.json();
                const stats = statsData.stats;
                
                statsPlayed.textContent = stats.totalGames?.toString() || "0";
                statsWon.textContent = stats.wonGames?.toString() || "0";
                statsLost.textContent = stats.lostGames?.toString() || "0";
                statsWinRate.textContent = `${stats.winRate || 0}%`;
            } else {
                statsPlayed.textContent = "0";
                statsWon.textContent = "0";
                statsLost.textContent = "0";
                statsWinRate.textContent = "0%";
            }
        } catch (statsError) {
            console.warn("Oyun istatistikleri yüklenirken hata:", statsError);
            statsPlayed.textContent = "0";
            statsWon.textContent = "0";
            statsLost.textContent = "0";
            statsWinRate.textContent = "0%";
        }

        if (!isOwnProfile) {
            const addFriendBtn = document.createElement('button');
            addFriendBtn.className = "bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300 ease-in-out";
            addFriendBtn.innerHTML = `🤝 Arkadaş Ekle`;
            addFriendBtn.addEventListener('click', async () => {
                snackbar.info(`${user.username} kişisine arkadaşlık isteği gönderiliyor...`);
                try {
                    const friendRes = await authFetch(`/api/friends/add/${user.id}`, {
                        method: "POST",
                        headers: { "Authorization": `Bearer ${token}` }
                    });
                    const friendData = await friendRes.json();
                    if(friendRes.ok) {
                        snackbar.success(friendData.message || `Arkadaşlık isteği ${user.username} kişisine gönderildi!`);
                    } else {
                        snackbar.error(friendData.message || `Arkadaşlık isteği gönderilemedi.`);
                    }
                } catch (err) {
                    snackbar.error("Arkadaşlık isteği gönderilirken hata oluştu.");
                }
            });
            profileActionsDiv.appendChild(addFriendBtn);
        } else {
            const editProfileBtn = document.createElement('a');
            editProfileBtn.className = "bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300 ease-in-out";
            editProfileBtn.href = "#/settings";
            editProfileBtn.innerHTML = `⚙️ Profilimi Düzenle`;
            profileActionsDiv.appendChild(editProfileBtn);

            const deleteProfileBtn = document.createElement('a');
            deleteProfileBtn.className = "bg-pink-600 hover:bg-pink-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300 ease-in-out";
            deleteProfileBtn.innerHTML = `Profili Sil`;
            profileActionsDiv.appendChild(deleteProfileBtn);
            deleteProfileBtn.addEventListener('click', async (e) => {
                e.preventDefault();
                   modal.prompt(
                     'Profil silmeyi işlemini onaylayın.',
                     'İşlemi tamamlamak için lütfen şifrenizi girin.',
                     async (password: string) => {
                       try {
                         const token = localStorage.getItem("token");
                         const response = await authFetch("/api/user/delete", {
                           method: "DELETE",
                           headers: {
                             "Authorization": `Bearer ${token}`,
                             "Content-Type": "application/json"
                           },
                           body: JSON.stringify({password: password })
                         });
               
                         const data = await response.json();
               
                         if (response.ok) {
                           snackbar.success("✅ Hesabınız başarıyla silindi!");
                           localStorage.removeItem('token');
                           window.location.hash= '/#/login';
                         } else {
                           snackbar.error(`❌ Hesabınızın silinme işlemi başarısız: ${data.message || "Hata şifre veya işlem başarısız."}`);
                         }
                       } catch (err: any) {
                         snackbar.error(`Hesabınızın silinme işlemi beklenmeyen bir hata oluştu: ${err.message || 'Bilinmeyen Hata'}`);
                       }
                     },
                     () => {
                       snackbar.info("Hesabınızın silinme  işlemi iptal edildi.");
                     },
                     "password"
                   );
                 });
            }
    } catch (error: any) {
        console.error("Profil verileri yüklenirken hata:", error);
        snackbar.error(`Profil verileri yüklenemedi: ${error.message || 'Bilinmeyen Hata'}`);
        profileViewUsername.textContent = "Bulunamadı";
        profileViewName.textContent = "---";
        profileViewSurname.textContent = "---";
        profileViewEmail.textContent = "---";
        profileView2FAStatus.textContent = "---";
        profileView2FAStatus.className = "text-gray-400";
        profileViewImg.src = "";
    }
}
