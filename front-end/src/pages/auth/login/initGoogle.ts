import { snackbar } from "../../../utils/snackbar";
export {};

declare global {
  interface Window {
    google: typeof google;
  }

  namespace google {
    namespace accounts {
      namespace id {
        interface CredentialResponse {
          credential: string;
          select_by: string;
        }

        interface InitializeParams {
          client_id: string;
          callback?: (response: CredentialResponse) => void;
          auto_select?: boolean;
          cancel_on_tap_outside?: boolean;
        }

        interface RenderButtonParams {
          theme?: 'outline' | 'filled_blue' | 'filled_black';
          size?: 'large' | 'medium' | 'small';
          type?: 'standard' | 'icon';
          shape?: 'rectangular' | 'pill' | 'circle' | 'square';
          text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
          width?: string | number;
        }

        function initialize(params: InitializeParams): void;
        function renderButton(parent: HTMLElement | null, params: RenderButtonParams): void;
        function prompt(): void;
      }
    }
  }
}

export function waitForGoogleAuthAndButton(callback: () => void) {
    const maxWait = 5000;
    const start = Date.now();

    function check() {
        const googleButtonElement = document.getElementById("google-login-button");
        if (window.google && window.google.accounts && window.google.accounts.id && googleButtonElement) {
            callback();
        } else if (Date.now() - start < maxWait) {
            requestAnimationFrame(check);
        } else {
            console.error("Google Auth script yüklenemedi veya Google giriş butonu DOM'da bulunamadı.");
            snackbar.error("Google giriş servisi veya butonu yüklenemedi. Lütfen sayfayı yenileyin.");
        }
    }
    check();
}

export function initGoogleAuth() {

  google.accounts.id.initialize({
    client_id: "928295061358-3sk91vatn1quk554unu5apq34qo4h2b6.apps.googleusercontent.com",
    callback: handleCredentialResponse,
  });

  google.accounts.id.renderButton(
    document.getElementById("google-login-button"),
    {
    theme: "outline",
    size: "large",   
    text: "signin_with",

    shape: "rectangular",
    width: "100%",
    }
  );
}

function handleCredentialResponse(response: google.accounts.id.CredentialResponse) {
  const idToken = response.credential;

  fetch("https://localhost:8443/api/login/google", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ idToken }),
  })
    .then(res => res.json())
    .then(data => {
      if (data?.token) {
        localStorage.setItem("token", data.token);
        window.location.hash = "#/dashboard";
      } else {
        alert("Giriş başarısız: " + data.message);
      }
    })
    .catch(err => {
      console.error(err);
      alert("Google ile giriş başarısız.");
    });
}
