import {
  LoginPage,
  SignUpPage,
  ForgotPassPage,
  DashboardPage,
  ProfileViewPage,
  MessagePage,
  FriendsPage,
  SettingsPage,
  TwoFaPage,
  LocalTournamentPage,
  Game,
} from "./pages/index";
import {
  initGoogleAuth,
  waitForGoogleAuthAndButton,
} from "./pages/auth/login/initGoogle";
import { setupNavbarInteractions } from "./utils/navbar";
import { setupSidebarActiveState } from "./utils/sidebar";
import { initProfileView } from "./pages/profile/profile";
import { snackbar } from "./utils/snackbar.ts";
import { authFetch } from "./utils/authFetch.ts";
import { fetchAndSetCurrentUser } from "./store/useStore.ts";

function setupLayoutIfNeeded() {
 setTimeout(() => {
   setupNavbarInteractions();
   setupSidebarActiveState();
 }, 200);
}

export async function router() {
  let path = window.location.hash;
  const publicRoutes = [
    "#/login",
    "#/signup",
    "#/forgotpassword",
    "#/twofactorysecurity",
  ];
  const token = localStorage.getItem("token");
  if (!path) {
    if (token) {
      window.location.hash = "#/dashboard";
      return;
    }
    window.location.hash = "#/login";
    return;
  }
  if (!token && !publicRoutes.includes(path)) {
    window.location.hash = "#/login";
    return;
  }
  const app = document.getElementById("app");
  if (!app) return;

  if (path.startsWith("#/profile")) {
    const userId = path.replace("#/profile/", "") || undefined;

    app.innerHTML = ProfileViewPage();
    setupLayoutIfNeeded();
    initProfileView(userId);
    return;
  }

  if (path.startsWith("#/messages")) {
    app.innerHTML = MessagePage();
    setupLayoutIfNeeded();
    import("./pages/chat/chat").then((module) => {
      module.Messages();
    });
    return;
  }
  switch (path) {
    case "#/login":
      app.innerHTML = LoginPage();
      import("./pages/auth/login/login").then((module) => {
        module.initLoginEvents();
        waitForGoogleAuthAndButton(() => {
          initGoogleAuth();
        });
      });
      break;

    case "#/signup":
      app.innerHTML = SignUpPage();
      import("./pages/auth/signup/signup").then((module) => {
        module.initRegisterEvents();
      });
      break;

    case "#/forgotpassword":
      app.innerHTML = ForgotPassPage();
      import("./pages/auth/forgotpass/forgotpass").then((module) => {
        module.initForgotPasswordEvents();
      });
      break;

    case "#/twofactorysecurity":
      app.innerHTML = TwoFaPage();
      import("./pages/auth/twofactory/twofactory").then((module) => {
        module.TwoFaVerify();
      });
      break;
    case "#/dashboard":
      app.innerHTML = DashboardPage();
      (async () => {
        await fetchAndSetCurrentUser();
        import("./pages/dashboard/dashboard").then((module) => {
          module.loadRecentMatches();
          module.loadFriendsStatus();
        });
        setupLayoutIfNeeded();
      })();
      break;
    case "#/profile":
      app.innerHTML = ProfileViewPage();
      import("./pages/profile/profile").then((module) => {
        module.initProfileView();
      });
      setupLayoutIfNeeded();
      break;
    case "#/friends":
      app.innerHTML = FriendsPage();
      setupLayoutIfNeeded();
      setTimeout(() => {
        import("./pages/friends/friends").then((module) => {
          module.friend();
        });
      }, 200);
      break;
    case "#/settings":
      (async () => {
        const token = localStorage.getItem("token");
        let is2FAEnabled = false;
        try {
          const response = await authFetch("/api/profile", {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
          if (response.ok) {
            const data = await response.json();
            is2FAEnabled = data.user.twoFactor;
          } else {
            const error = await response.json();
            snackbar.error(
              `2FA durumu alınamadı: ${error.message || "Bilinmeyen Hata"}`
            );
            console.error("2FA durumu API hatası:", error);
          }
        } catch (err: any) {
          snackbar.error(
            `2FA durumu yüklenirken ağ hatası: ${
              err.message || "Bilinmeyen Hata"
            }`
          );
          console.error("2FA durumu yüklenirken hata:", err);
        }
        app.innerHTML = SettingsPage(is2FAEnabled);
        setupSidebarActiveState();
        import("./pages/settings/settings").then((module) => {
          module.Settings();
        });
        setupLayoutIfNeeded();
      })();
      break;
    case "#/local-tournament":
      app.innerHTML = LocalTournamentPage();
      setupLayoutIfNeeded();
      import("./pages/game/tournaments/localScript").then((module) => {
        module.initLocalTournament();
      });
      break;
    case "#/ai":
      app.innerHTML = Game();
      (async () => {
        import("./pages/game/game/game").then((module) => {
          module.initGame("bot");
        });
      })();
      break;
    case "#/localgame":
      app.innerHTML = Game();
      (async () => {
        import("./pages/game/game/game").then((module) => {
          module.initGame("local");
        });
      })();
      break;
    case "#/multiplayer":
      app.innerHTML = Game();
      (async () => {
        await fetchAndSetCurrentUser();
        import("./pages/game/game/game").then((module) => {
          module.initGame("multiplayer");
        });
      })();
      break;
    case "#/friend-game":
      app.innerHTML = Game();
      (async () => {
        await fetchAndSetCurrentUser();
        import("./pages/game/game/game").then((module) => {
          module.initGame("friend-game");
        });
      })();
      break;
    default:
      app.innerHTML =
        "<h1 class='text-red-500 text-center mt-10'>404 - Not Found</h1>";
      return;
  }
}
