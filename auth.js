(() => {
  const projectUrl = "https://noycbjyjshdcfpdgvpex.supabase.co";
  const publishableKey = "sb_publishable_lU79mtEv8uMncvalNip6Rg_SEI5Z0Ge";
  const startup = document.getElementById("startup-screen");
  const startupStatus = document.getElementById("startup-status");
  const authScreen = document.getElementById("auth-screen");
  const appShell = document.getElementById("app-shell");
  const authForm = document.getElementById("auth-form");
  const recoveryForm = document.getElementById("password-recovery-form");
  const updateForm = document.getElementById("password-update-form");
  const email = document.getElementById("auth-email");
  const password = document.getElementById("auth-password");
  const authStatus = document.getElementById("auth-status");
  const recoveryStatus = document.getElementById("recovery-status");
  const updateStatus = document.getElementById("password-update-status");
  const initialHash = new URLSearchParams(window.location.hash.slice(1));
  const recoveryLink = initialHash.get("type") === "recovery";
  const callbackError = initialHash.get("error_description");
  let recoveryPending = recoveryLink;
  let appStarted = false;
  let appLoading = null;
  let client = null;
  let progressSync = null;

  function showForm(form) {
    startup.hidden = true;
    authScreen.hidden = false;
    [authForm, recoveryForm, updateForm].forEach((item) => { item.hidden = item !== form; });
    const heading = form === authForm ? "auth-title" : form === recoveryForm ? "recovery-title" : "password-update-title";
    authScreen.setAttribute("aria-labelledby", heading);
  }

  function setStatus(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("is-error", isError);
  }

  function errorMessage(error) {
    if (error && error.message === "Invalid login credentials") return "Adresse e-mail ou mot de passe incorrect.";
    if (error && error.message === "Email not confirmed") return "Confirme d’abord ton adresse e-mail.";
    return error && error.message ? error.message : "Une erreur est survenue. Réessaie.";
  }

  function setMode(signUp) {
    authForm.dataset.mode = signUp ? "signup" : "signin";
    document.getElementById("auth-title").textContent = signUp ? "Créer un compte Khmer Real" : "Connexion à Khmer Real";
    document.getElementById("auth-submit").textContent = signUp ? "Créer mon compte" : "Se connecter";
    document.getElementById("auth-mode-toggle").textContent = signUp ? "J’ai déjà un compte" : "Créer un compte";
    document.getElementById("auth-forgot-password").hidden = signUp;
    password.autocomplete = signUp ? "new-password" : "current-password";
    setStatus(authStatus, "");
    showForm(authForm);
  }

  function redirectUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function loadScript(source) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = source;
      script.onload = resolve;
      script.onerror = () => reject(new Error(`Impossible de charger ${source}.`));
      document.head.appendChild(script);
    });
  }

  async function startApplication(user) {
    if (recoveryPending || appStarted) return;
    if (appLoading) return appLoading;
    appLoading = (async () => {
      authScreen.hidden = true;
      startup.hidden = false;
      startupStatus.textContent = "Chargement de Khmer Real…";
      try {
        if (client) {
          if (!user || !user.id || typeof window.createProgressSync !== "function") {
            throw new Error("Impossible de préparer la synchronisation du compte.");
          }
          startupStatus.textContent = "Chargement de ta progression…";
          progressSync = await window.createProgressSync(client, user.id);
          window.khmerProgressStorage = progressSync.storage;
        }
        appShell.hidden = false;
        await loadScript("extra-quizzes.js");
        await loadScript("app.js");
        appStarted = true;
        appShell.inert = false;
        if (progressSync) progressSync.activateTabSharing();
        startup.hidden = true;
      } catch (error) {
        if (progressSync) {
          await progressSync.release();
          progressSync = null;
        }
        appShell.hidden = true;
        showForm(authForm);
        setStatus(authStatus, `${errorMessage(error)} Actualise la page pour réessayer.`, true);
      }
    })();
    return appLoading;
  }

  function showPasswordUpdate() {
    recoveryPending = true;
    showForm(updateForm);
    document.getElementById("new-password").focus();
  }

  document.getElementById("auth-mode-toggle").addEventListener("click", () => {
    setMode(authForm.dataset.mode !== "signup");
  });
  document.getElementById("auth-local-only").addEventListener("click", () => {
    document.getElementById("account-signout").hidden = true;
    startApplication();
  });
  document.getElementById("auth-password-toggle").addEventListener("click", (event) => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    event.currentTarget.textContent = visible ? "Masquer" : "Afficher";
    event.currentTarget.setAttribute("aria-pressed", String(visible));
  });
  document.getElementById("auth-forgot-password").addEventListener("click", () => {
    document.getElementById("recovery-email").value = email.value.trim();
    document.getElementById("recovery-resend").hidden = true;
    setStatus(recoveryStatus, "");
    showForm(recoveryForm);
    document.getElementById("recovery-email").focus();
  });
  document.getElementById("recovery-back").addEventListener("click", () => {
    setMode(false);
    email.focus();
  });

  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!client) {
      setStatus(authStatus, "Le service de connexion est indisponible. Actualise la page.", true);
      return;
    }
    const button = document.getElementById("auth-submit");
    const signUp = authForm.dataset.mode === "signup";
    button.disabled = true;
    setStatus(authStatus, signUp ? "Création du compte…" : "Connexion…");
    try {
      const credentials = { email: email.value.trim(), password: password.value };
      const result = signUp
        ? await client.auth.signUp({ ...credentials, options: { emailRedirectTo: redirectUrl() } })
        : await client.auth.signInWithPassword(credentials);
      if (result.error) throw result.error;
      password.value = "";
      if (result.data.session) {
        await startApplication(result.data.session.user);
      } else {
        setMode(false);
        setStatus(authStatus, "Vérifie ta boîte mail : si l’inscription a été prise en compte, tu recevras un lien pour confirmer ton adresse. Clique dessus, puis connecte-toi.");
      }
    } catch (error) {
      setStatus(authStatus, errorMessage(error), true);
    } finally {
      button.disabled = false;
    }
  });

  async function sendRecoveryEmail() {
    if (!recoveryForm.reportValidity()) return;
    if (!client) {
      setStatus(recoveryStatus, "Le service de connexion est indisponible. Actualise la page.", true);
      return;
    }
    const submit = document.getElementById("recovery-submit");
    const resend = document.getElementById("recovery-resend");
    submit.disabled = true;
    resend.disabled = true;
    setStatus(recoveryStatus, "Envoi du courriel…");
    try {
      const { error } = await client.auth.resetPasswordForEmail(
        document.getElementById("recovery-email").value.trim(),
        { redirectTo: redirectUrl() }
      );
      if (error) throw error;
      resend.hidden = false;
      setStatus(recoveryStatus, "Si cette adresse correspond à un compte, un e-mail de réinitialisation a été envoyé.");
    } catch (error) {
      setStatus(recoveryStatus, errorMessage(error), true);
    } finally {
      submit.disabled = false;
      resend.disabled = false;
    }
  }
  recoveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendRecoveryEmail();
  });
  document.getElementById("recovery-resend").addEventListener("click", sendRecoveryEmail);

  updateForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const newPassword = document.getElementById("new-password");
    const confirmation = document.getElementById("confirm-new-password");
    if (newPassword.value !== confirmation.value) {
      setStatus(updateStatus, "Les deux mots de passe ne correspondent pas.", true);
      return;
    }
    const button = document.getElementById("password-update-submit");
    button.disabled = true;
    setStatus(updateStatus, "Mise à jour du mot de passe…");
    try {
      const { data, error } = await client.auth.updateUser({ password: newPassword.value });
      if (error) throw error;
      if (!data.user) throw new Error("La mise à jour du compte n’a pas abouti.");
      newPassword.value = "";
      confirmation.value = "";
      if (new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery") {
        window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
      }
      recoveryPending = false;
      await startApplication(data.user);
    } catch (error) {
      setStatus(updateStatus, errorMessage(error), true);
    } finally {
      button.disabled = false;
    }
  });

  document.getElementById("account-signout").addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const status = document.getElementById("account-status");
    button.disabled = true;
    setStatus(status, "Déconnexion…");
    window.dispatchEvent(new Event("khmer-sync-pause"));
    try {
      if (progressSync) await progressSync.flush();
      const { error } = await client.auth.signOut();
      if (error) throw error;
      window.location.reload();
    } catch (error) {
      setStatus(status, `Déconnexion impossible : ${errorMessage(error)}`, true);
      button.disabled = false;
      window.dispatchEvent(new Event("khmer-sync-resume"));
    }
  });

  async function initialize() {
    if (!/^https?:$/.test(window.location.protocol)) {
      showForm(authForm);
      setStatus(authStatus, "Pour te connecter, lance le site avec start-local.bat. Tu peux aussi ouvrir le fichier en mode local pour retrouver et sauvegarder ta progression.", true);
      document.getElementById("auth-local-only").hidden = false;
      return;
    }
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      showForm(authForm);
      setStatus(authStatus, "Le service de connexion n’a pas pu être chargé. Vérifie ta connexion Internet puis actualise la page.", true);
      return;
    }

    client = window.supabase.createClient(projectUrl, publishableKey);
    client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && session) {
        showPasswordUpdate();
      } else if (event === "SIGNED_OUT" && appStarted) {
        window.location.reload();
      }
    });
    try {
      const { data, error } = await client.auth.getSession();
      if (error) throw error;
      if (callbackError) {
        recoveryPending = false;
        setMode(false);
        setStatus(authStatus, `Le lien de connexion ou de réinitialisation est invalide ou expiré : ${callbackError}`, true);
      } else if (recoveryPending && data.session) {
        showPasswordUpdate();
      } else if (recoveryPending) {
        recoveryPending = false;
        setMode(false);
        setStatus(authStatus, "Le lien de réinitialisation est invalide ou expiré. Demande un nouveau lien.", true);
      } else if (data.session) {
        await startApplication(data.session.user);
      } else {
        setMode(false);
      }
    } catch (error) {
      setMode(false);
      setStatus(authStatus, `Impossible de vérifier la connexion : ${errorMessage(error)}`, true);
    }
  }

  initialize();
})();
