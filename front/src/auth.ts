type StoredUser = {
  name: string;
  email: string;
  password: string;
};

const USERS_KEY = "front-users";
const CURRENT_USER_KEY = "front-current-user";

function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]") as StoredUser[];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function setMessage(element: HTMLElement | null, text: string, isError = false) {
  if (!element) return;

  element.textContent = text;
  element.style.color = isError ? "#b91c1c" : "#166534";
}

function setCurrentUser(user: Pick<StoredUser, "name" | "email">) {
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

function redirectToHome() {
  window.location.href = "index.html";
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) ?? "null") as { name: string; email: string } | null;
  } catch {
    return null;
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#login-form") as HTMLFormElement | null;
  const registerForm = document.querySelector("#register-form") as HTMLFormElement | null;
  const logoutButton = document.querySelector("#logout-btn") as HTMLButtonElement | null;
  const currentUserLabel = document.querySelector("#current-user") as HTMLElement | null;
  const authMessage = document.querySelector("#auth-message") as HTMLElement | null;

  if (currentUserLabel) {
    const currentUser = getCurrentUser();

    if (currentUser) {
      currentUserLabel.textContent = `Bienvenue, ${currentUser.name} (${currentUser.email})`;
    } else {
      currentUserLabel.textContent = "Vous n'êtes pas connecté.";
    }
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      localStorage.removeItem(CURRENT_USER_KEY);
      redirectToHome();
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const emailInput = document.querySelector("#login-email") as HTMLInputElement | null;
      const passwordInput = document.querySelector("#login-password") as HTMLInputElement | null;
      const messageElement = document.querySelector("#login-message") as HTMLElement | null;

      if (!emailInput || !passwordInput) return;

      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;

      const user = readUsers().find((item) => item.email.toLowerCase() === email && item.password === password);

      if (!user) {
        setMessage(messageElement, "Email ou mot de passe incorrect.", true);
        return;
      }

      setCurrentUser({ name: user.name, email: user.email });
      setMessage(messageElement, "Connexion réussie. Redirection…");
      window.setTimeout(redirectToHome, 300);
    });
  }

  if (registerForm) {
    registerForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.querySelector("#register-name") as HTMLInputElement | null;
      const emailInput = document.querySelector("#register-email") as HTMLInputElement | null;
      const passwordInput = document.querySelector("#register-password") as HTMLInputElement | null;
      const confirmInput = document.querySelector("#register-confirm") as HTMLInputElement | null;
      const messageElement = document.querySelector("#register-message") as HTMLElement | null;

      if (!nameInput || !emailInput || !passwordInput || !confirmInput) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim().toLowerCase();
      const password = passwordInput.value;
      const confirm = confirmInput.value;

      if (!name || !email || !password) {
        setMessage(messageElement, "Veuillez remplir tous les champs.", true);
        return;
      }

      if (password.length < 6) {
        setMessage(messageElement, "Le mot de passe doit contenir au moins 6 caractères.", true);
        return;
      }

      if (password !== confirm) {
        setMessage(messageElement, "Les mots de passe ne correspondent pas.", true);
        return;
      }

      const users = readUsers();
      if (users.some((item) => item.email.toLowerCase() === email)) {
        setMessage(messageElement, "Cet email est déjà utilisé.", true);
        return;
      }

      users.push({ name, email, password });
      writeUsers(users);
      setCurrentUser({ name, email });
      setMessage(messageElement, "Inscription réussie. Redirection…");
      window.setTimeout(redirectToHome, 300);
    });
  }

  if (authMessage) {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setMessage(authMessage, `Connecté en tant que ${currentUser.email}.`);
    }
  }
});
