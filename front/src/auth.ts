const API = "http://localhost:8080";

export const getToken = () => localStorage.getItem("auth-token");
export const getName  = () => localStorage.getItem("auth-name");

const saveSession = (token: string, name: string) => {
    localStorage.setItem("auth-token", token);
    localStorage.setItem("auth-name", name);
};

const clearSession = () => {
    localStorage.removeItem("auth-token");
    localStorage.removeItem("auth-name");
};

const msg = (el: HTMLElement | null, text: string, err = false) => {
    if (el) { el.textContent = text; el.style.color = err ? "#b91c1c" : "#166534"; }
};

window.addEventListener("DOMContentLoaded", () =>
{
    // Nom utilisateur + logout (index.html)
    const userLabel = document.querySelector<HTMLElement>("#current-user");
    if (userLabel) userLabel.textContent = getName() ?? "";

    document.querySelector("#logout-btn")?.addEventListener("click", async () => {
        await fetch(`${API}/auth/logout`, {
            method:  "POST",
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        clearSession();
        window.location.href = "connexion.html";
    });

    // Connexion
    document.querySelector("#login-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const form  = e.target as HTMLFormElement;
        const msgEl = form.querySelector<HTMLElement>("#login-message");

        const response = await fetch(`${API}/auth/login`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({
                email:    form.querySelector<HTMLInputElement>("#login-email")?.value.trim(),
                password: form.querySelector<HTMLInputElement>("#login-password")?.value,
            }),
        });

        if (!response.ok) { msg(msgEl, "Email ou mot de passe incorrect.", true); return; }

        const { token, name } = await response.json() as { token: string; name: string };
        saveSession(token, name);
        msg(msgEl, "Connexion réussie. Redirection…");
        setTimeout(() => { window.location.href = "index.html"; }, 300);
    });

    // Inscription
    document.querySelector("#register-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const form     = e.target as HTMLFormElement;
        const msgEl    = form.querySelector<HTMLElement>("#register-message");
        const password = form.querySelector<HTMLInputElement>("#register-password")?.value ?? "";
        const confirm  = form.querySelector<HTMLInputElement>("#register-confirm")?.value ?? "";

        if (password.length < 6)  { msg(msgEl, "Mot de passe trop court (6 caractères min).", true); return; }
        if (password !== confirm)  { msg(msgEl, "Les mots de passe ne correspondent pas.", true); return; }

        const response = await fetch(`${API}/auth/register`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({
                name:     form.querySelector<HTMLInputElement>("#register-name")?.value.trim(),
                email:    form.querySelector<HTMLInputElement>("#register-email")?.value.trim(),
                password,
            }),
        });

        if (!response.ok) { msg(msgEl, "Email déjà utilisé.", true); return; }

        const { token, name } = await response.json() as { token: string; name: string };
        saveSession(token, name);
        msg(msgEl, "Inscription réussie. Redirection…");
        setTimeout(() => { window.location.href = "index.html"; }, 300);
    });
});
