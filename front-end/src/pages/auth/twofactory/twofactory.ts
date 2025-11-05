import { snackbar } from "../../../utils/snackbar";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function TwoFaVerify ():void{

    const verifyBtn = document.getElementById("verify-2fa-login-btn");

    if (!verifyBtn)
        return;

    verifyBtn.addEventListener("click", async () => {
        const code = (document.getElementById("code-input") as HTMLInputElement).value.trim();
        const token = localStorage.getItem("twoFactorToken");

        const res = await fetch(`${API_BASE_URL}/api/2fa/login`, {
            method: "POST",
            headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
            },
            body: JSON.stringify({ code }),
        });

        const data = await res.json();
        const authToken = data.token;
        if (res.ok) {
            localStorage.removeItem("twoFactorToken");
            localStorage.setItem("token", authToken);
            
            setTimeout(() => {
                window.location.hash = "#/dashboard";
            }, 1500);
        } else {
            snackbar.error("Kod hatalı.");
        }
    });
}
