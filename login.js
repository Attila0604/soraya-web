/*
  Soraya — C.6.7 Stable Login
  Datei: login.js

  Ziel:
  - Login/Registrierung auf neuen Geräten und im Inkognito-Modus stabiler machen
  - öffentliche config.js automatisch in localStorage spiegeln
  - Supabase-Session zuverlässig erkennen
  - doppelte Klicks verhindern
  - klare, sichere Fehlermeldungen anzeigen
*/
(function () {
  "use strict";

  function T(key, vars) { return window.SorayaI18n ? window.SorayaI18n.t(key, vars) : key; }

  var LOGIN_KEYS = {
    config: "soraya_config",
    name: "soraya_person_name",
    afterPath: "soraya_after_login_path",
    afterSection: "soraya_after_login_section",
    lastEmail: "soraya_last_login_email"
  };

  var loginClient = null;
  var busy = false;

  function el(id) {
    return document.getElementById(id);
  }

  function text(value) {
    return value === undefined || value === null ? "" : String(value);
  }

  function normalizeConfig(config) {
    var c = config || {};
    return {
      supabaseUrl: text(c.supabaseUrl).trim(),
      supabaseAnonKey: text(c.supabaseAnonKey).trim(),
      engineUrl: text(c.engineUrl).trim().replace(/\/$/, "")
    };
  }

  function hasConfig(config) {
    var c = normalizeConfig(config);
    return !!(c.supabaseUrl && c.supabaseAnonKey && c.engineUrl);
  }

  function getPublicConfig() {
    return normalizeConfig(window.SORAYA_PUBLIC_CONFIG || {});
  }

  function readStoredConfig() {
    try {
      var raw = localStorage.getItem(LOGIN_KEYS.config);
      return raw ? normalizeConfig(JSON.parse(raw)) : null;
    } catch (error) {
      return null;
    }
  }

  function writeStoredConfig(config) {
    try {
      localStorage.setItem(LOGIN_KEYS.config, JSON.stringify(normalizeConfig(config)));
    } catch (error) {}
  }

  function getAvailableConfig() {
    var publicConfig = getPublicConfig();
    if (hasConfig(publicConfig)) {
      writeStoredConfig(publicConfig);
      return publicConfig;
    }

    var stored = readStoredConfig();
    if (hasConfig(stored)) return stored;
    return null;
  }

  function isDeveloperMode() {
    try {
      var params = new URLSearchParams(window.location.search);
      return params.get("dev") === "1" || localStorage.getItem("soraya_dev") === "1";
    } catch (error) {
      return false;
    }
  }

  function setLoginStatus(message, type) {
    var node = el("loginStatus");
    if (!node) return;
    node.classList.remove("ok", "bad");
    if (type) node.classList.add(type);
    node.textContent = message;
    // Am Handy liegt die Meldung oft unter der Tastatur: Tastatur schliessen und Meldung ins Bild holen
    if (message && type === "bad") {
      try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
      window.setTimeout(function () {
        try {
          var r = node.getBoundingClientRect();
          if (r.top < 0 || r.bottom > window.innerHeight) node.scrollIntoView({ block: "center", behavior: "smooth" });
        } catch (e) {}
      }, 120);
    }
  }

  function setBusy(nextBusy) {
    busy = !!nextBusy;
    ["loginSubmitButton", "loginTabButton", "registerTabButton"].forEach(function (id) {
      var node = el(id);
      if (node) node.disabled = busy;
    });
    // sichtbare Rueckmeldung direkt am Knopf (die Statuszeile darunter ist am Handy oft verdeckt)
    var knopf = el("loginSubmitButton");
    if (knopf) {
      if (busy) {
        knopf.textContent = T("Einen Moment …");
        knopf.classList.add("is-busy");
        knopf.setAttribute("aria-busy", "true");
        try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
      } else if (knopf.classList.contains("is-busy")) {
        // Beschriftung nach dem aktuellen Modus (er kann sich waehrenddessen geaendert haben, z. B. Konto existiert -> Einloggen)
        knopf.textContent = el("loginMode") && el("loginMode").value === "register" ? T("Registrieren") : T("Einloggen");
        knopf.classList.remove("is-busy");
        knopf.removeAttribute("aria-busy");
      }
    }
  }

  function friendlyError(error, fallback) {
    var msg = error && error.message ? error.message : text(error || fallback);
    if (error && error.timeout) return T("Verbindung nicht erreichbar. Bitte Internet prüfen und später erneut versuchen.");

    if (/invalid login|invalid credentials/i.test(msg)) return T("E-Mail oder Passwort stimmt nicht.");
    if (/email not confirmed|not confirmed|confirm/i.test(msg)) return T("Bitte bestätige zuerst deine E-Mail und versuche es danach erneut.");
    if (/password/i.test(msg) && /short|weak|6/i.test(msg)) return T("Bitte ein Passwort mit mindestens 6 Zeichen verwenden.");
    if (/Failed to fetch|NetworkError|Load failed|fetch|timeout|timed out/i.test(msg)) return T("Verbindung nicht erreichbar. Bitte Internet prüfen und später erneut versuchen.");
    if (/rate limit|too many/i.test(msg)) return T("Zu viele Versuche. Bitte kurz warten und erneut versuchen.");
    if (/storage|quota|localStorage/i.test(msg)) return T("Der Browser-Speicher ist blockiert. Bitte Inkognito-Speicher erlauben oder normalen Browser verwenden.");

    return msg || fallback;
  }

  function fillConfigForm(config) {
    var c = normalizeConfig(config);
    if (el("loginSupabaseUrl")) el("loginSupabaseUrl").value = c.supabaseUrl || "";
    if (el("loginSupabaseAnonKey")) el("loginSupabaseAnonKey").value = c.supabaseAnonKey || "";
    if (el("loginEngineUrl")) el("loginEngineUrl").value = c.engineUrl || "";
  }

  function renderConnectionBox() {
    var box = el("connectionBox");
    if (!box) return;
    var show = isDeveloperMode() || !hasConfig(getPublicConfig());
    box.style.display = show ? "" : "none";
    box.open = show && !hasConfig(getAvailableConfig());
  }

  function initLoginClient(config) {
    var c = normalizeConfig(config || getAvailableConfig());
    if (!window.supabase) throw new Error(T("Supabase wurde nicht geladen."));
    if (!hasConfig(c)) throw new Error(T("App-Verbindung fehlt."));

    writeStoredConfig(c);

    loginClient = window.supabase.createClient(c.supabaseUrl, c.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    });

    window.sb = window.sb || loginClient;
    return loginClient;
  }

  function getLoginClient() {
    return loginClient || initLoginClient();
  }

  function getEmail() {
    return el("loginEmail") ? el("loginEmail").value.trim().toLowerCase() : "";
  }

  function getPassword() {
    return el("loginPassword") ? el("loginPassword").value : "";
  }

  // Eingabe-Hinweis (kein Fehler des Servers): ohne "… fehlgeschlagen:" davor anzeigen
  function hint(message) {
    var error = new Error(message);
    error.plain = true;
    return error;
  }

  function validateLoginFields(requirePassword) {
    var email = getEmail();
    var password = getPassword();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw hint(T("Bitte eine gültige E-Mail eingeben."));
    if (requirePassword && (!password || password.length < 6)) throw hint(T("Bitte ein Passwort mit mindestens 6 Zeichen eingeben."));
    return { email: email, password: password };
  }

  function safeSetAfterPath() {
    try {
      if (!localStorage.getItem(LOGIN_KEYS.afterPath)) {
        localStorage.setItem(LOGIN_KEYS.afterPath, "/");
      }
    } catch (error) {}
  }

  function returnToApp(delay) {
    var target = "/";
    try {
      target = localStorage.getItem(LOGIN_KEYS.afterPath) || "/";
      if (target.charAt(0) !== "/" || target.indexOf("//") === 0 || target.indexOf("/login") === 0) target = "/";
      localStorage.removeItem(LOGIN_KEYS.afterPath);
    } catch (error) {}
    // willkommen=1: die App weiss, dass gerade angemeldet wurde (neues Konto -> Profil, sonst dorthin, wo man hinwollte)
    target += (target.indexOf("?") >= 0 ? "&" : "?") + "willkommen=1";

    window.setTimeout(function () {
      window.location.href = target;
    }, delay || 500);
  }

  function shouldReturnAfterSession() {
    try {
      var params = new URLSearchParams(window.location.search);
      return !!(
        params.get("code") ||
        params.get("access_token") ||
        params.get("refresh_token") ||
        params.get("return") === "1" ||
        localStorage.getItem(LOGIN_KEYS.afterPath)
      );
    } catch (error) {
      return false;
    }
  }

  function setMode(mode) {
    mode = mode === "register" ? "register" : "login";
    if (el("loginMode")) el("loginMode").value = mode;
    if (el("loginTabButton")) el("loginTabButton").classList.toggle("active", mode === "login");
    if (el("registerTabButton")) el("registerTabButton").classList.toggle("active", mode === "register");
    if (el("loginSubmitButton")) el("loginSubmitButton").textContent = mode === "register" ? T("Registrieren") : T("Einloggen");
    if (el("loginPassword")) el("loginPassword").autocomplete = mode === "register" ? "new-password" : "current-password";
    document.body.classList.toggle("soraya-register-mode", mode === "register");
    showResendInline(false);
    setLoginStatus("");
  }

  function togglePassword(id) {
    var input = el(id || "loginPassword");
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
    var button = input.parentNode && input.parentNode.querySelector(".password-toggle");
    if (button) button.setAttribute("aria-label", input.type === "password" ? T("Passwort anzeigen") : T("Passwort verstecken"));
  }

  async function withTimeout(promise, ms, label) {
    var timer;
    var timeout = new Promise(function (_, reject) {
      timer = window.setTimeout(function () {
        var slow = new Error(label || "timeout");
        slow.timeout = true;
        reject(slow);
      }, ms || 12000);
    });

    try {
      return await Promise.race([promise, timeout]);
    } finally {
      window.clearTimeout(timer);
    }
  }

  async function verifyBackendSession(session) {
    try {
      var config = getAvailableConfig();
      if (!session || !session.access_token || !config || !config.engineUrl) return false;

      var response = await withTimeout(fetch(config.engineUrl.replace(/\/$/, "") + "/auth/me", {
        method: "GET",
        headers: {
          Authorization: "Bearer " + session.access_token,
          "Content-Type": "application/json"
        }
      }), 8000, "Backend-Prüfung dauerte zu lange.");

      return response && response.ok;
    } catch (error) {
      return false;
    }
  }

  async function checkLoginSession() {
    try {
      var config = getAvailableConfig();
      fillConfigForm(config);
      renderConnectionBox();

      if (!config) {
        setLoginStatus(T("App-Verbindung fehlt. Bitte Admin-Verbindung prüfen."), "bad");
        return false;
      }

      var client = getLoginClient();
      var result = await withTimeout(client.auth.getSession(), 12000, T("Session-Prüfung dauerte zu lange."));
      if (result.error) throw result.error;

      if (result.data && result.data.session && result.data.session.user) {
        var email = result.data.session.user.email || "";
        if (email && !localStorage.getItem(LOGIN_KEYS.name)) localStorage.setItem(LOGIN_KEYS.name, email.split("@")[0]);

        var backendOk = await verifyBackendSession(result.data.session);
        setLoginStatus(backendOk ? T("✅ Du bist eingeloggt. Verbindung ist aktiv.") : T("✅ Login aktiv. Backend wird in der App erneut geprüft."), "ok");

        if (shouldReturnAfterSession()) returnToApp(650);
        return true;
      }

      return false;
    } catch (error) {
      renderConnectionBox();
      setLoginStatus(friendlyError(error, T("Login konnte nicht geprüft werden.")), "bad");
      return false;
    }
  }

  async function signIn() {
    if (busy) return;

    try {
      setBusy(true);
      var fields = validateLoginFields(true);
      safeSetAfterPath();
      localStorage.setItem(LOGIN_KEYS.lastEmail, fields.email);

      setLoginStatus(T("Login läuft ..."));
      var client = getLoginClient();
      var result = await withTimeout(client.auth.signInWithPassword({ email: fields.email, password: fields.password }), 15000, T("Login dauerte zu lange."));

      // Beim Kopieren rutschen leicht Leerzeichen ins Passwortfeld:
      // bei falschem Passwort einmal ohne Leerzeichen am Rand versuchen.
      var trimmed = fields.password.trim();
      if (result.error && trimmed !== fields.password && trimmed.length >= 6 &&
          /invalid login|invalid credentials/i.test(result.error.message || "")) {
        result = await withTimeout(client.auth.signInWithPassword({ email: fields.email, password: trimmed }), 15000, T("Login dauerte zu lange."));
      }
      if (result.error) throw result.error;

      var sessionResult = await withTimeout(client.auth.getSession(), 12000, T("Session konnte nicht bestätigt werden."));
      if (sessionResult.error) throw sessionResult.error;
      if (!sessionResult.data || !sessionResult.data.session) throw new Error(T("Login wurde nicht gespeichert. Bitte erneut versuchen."));

      var userEmail = result.data && result.data.user && result.data.user.email ? result.data.user.email : fields.email;
      if (!localStorage.getItem(LOGIN_KEYS.name)) localStorage.setItem(LOGIN_KEYS.name, userEmail.split("@")[0]);

      var backendOk = await verifyBackendSession(sessionResult.data.session);
      setLoginStatus(backendOk ? T("✅ Login erfolgreich. Soraya öffnet die App ...") : T("✅ Login erfolgreich. Soraya öffnet die App und prüft Backend erneut ..."), "ok");
      returnToApp(500);
    } catch (error) {
      var notConfirmed = /email not confirmed|not confirmed/i.test((error && error.message) || "");
      setLoginStatus(notConfirmed || (error && error.plain) ? friendlyError(error, "") : T("Login fehlgeschlagen: {error}", { error: friendlyError(error, T("Bitte Daten prüfen.")) }), "bad");
      showResendInline(notConfirmed);
    } finally {
      setBusy(false);
    }
  }

  // Haeufige Tippfehler in der E-Mail-Adresse (z. B. "30gmail.com", "gmial.com", "freemial.hu"):
  // Vorschlag zeigen, bevor die Bestaetigungs-Mail ins Leere geht
  var BEKANNTE_DOMAINS = ["gmail.com", "freemail.hu", "citromail.hu", "yahoo.com", "hotmail.com", "outlook.com",
    "icloud.com", "gmx.at", "gmx.de", "gmx.net", "web.de", "t-online.de", "aol.com", "live.com", "outlook.hu", "hotmail.hu",
    "chello.hu", "upcmail.hu", "aon.at", "a1.net", "libero.it", "virgilio.it", "yahoo.de", "yahoo.it"];
  var gewarnt = "";

  function abstand(a, b) {
    var d = [];
    for (var i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (var j = 1; j <= b.length; j++) { d[0][j] = j; }
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }

  function emailVorschlag(email) {
    var at = email.lastIndexOf("@");
    if (at < 1) return "";
    var name = email.slice(0, at), domain = email.slice(at + 1);
    if (BEKANNTE_DOMAINS.indexOf(domain) >= 0) return "";
    var best = "", bestD = 99;
    BEKANNTE_DOMAINS.forEach(function (k) {
      // Zeichen davor ("30gmail.com") oder kleiner Tippfehler ("gmial.com", "gmail.co")
      var d = domain.length > k.length && domain.slice(-k.length) === k && /^[^.]{1,3}$/.test(domain.slice(0, -k.length)) ? 1 : abstand(domain, k);
      if (d < bestD) { bestD = d; best = k; }
    });
    return bestD > 0 && bestD <= 2 ? name + "@" + best : "";
  }

  // Was der Gast schon eingegeben hat (Schnellstart bzw. Profil) und wohin er wollte: kommt mit ins neue Konto, weil die
  // Bestaetigungs-Mail oft in einem anderen Browser aufgeht. Die App loescht es, sobald das Profil gespeichert ist.
  function startDaten() {
    function lies(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (error) { return null; } }
    function zahl(v, von, bis) { var n = v === null || v === undefined || v === "" ? NaN : Number(v); return n >= von && n <= bis ? Math.round(n) : null; }
    var preview = lies("soraya_preview_v1"), entwurf = lies("soraya_profile_draft");
    var b = entwurf || (preview && preview.birth) || {};
    var ziel = "";
    try { ziel = localStorage.getItem("soraya_start_ziel") || ""; } catch (error) {}
    var d = { day: zahl(b.day, 1, 31), month: zahl(b.month, 1, 12), year: zahl(b.year, 1900, 2100), hour: zahl(b.hour, 0, 23), minute: zahl(b.minute, 0, 59) };
    if (entwurf) { d.name = text(entwurf.name).slice(0, 80); d.birthplace = text(entwurf.birthplace).slice(0, 120); }
    if (!d.day || !d.month || !d.year) d = {};
    if (ziel) d.ziel = ziel.slice(0, 20);
    return Object.keys(d).length ? d : null;
  }

  async function signUp() {
    if (busy) return;

    try {
      setBusy(true);
      var fields = validateLoginFields(true);
      var vorschlag = emailVorschlag(fields.email);
      if (vorschlag && gewarnt !== fields.email) {
        // einmal nachfragen: Feld wird korrigiert, wer seine Adresse wirklich so meint, tippt sie einfach erneut ein
        gewarnt = fields.email;
        el("loginEmail").value = vorschlag;
        throw hint(T("Meintest du {email}? Wir haben es korrigiert – bitte prüfen und noch einmal auf „Registrieren“ tippen.", { email: vorschlag }));
      }
      // Leerzeichen am Rand entfernen (meist versehentlich beim Kopieren)
      var password = fields.password.trim();
      if (password.length < 6) throw hint(T("Bitte ein Passwort mit mindestens 6 Zeichen eingeben."));
      safeSetAfterPath();
      localStorage.setItem(LOGIN_KEYS.lastEmail, fields.email);

      setLoginStatus(T("Registrierung läuft ..."));
      var client = getLoginClient();
      var redirectTo = window.location.origin + "/login?return=1";
      var daten = { lang: (window.SorayaI18n && window.SorayaI18n.lang) || "en" };
      var start = startDaten();
      if (start) daten.soraya_start = start;
      var result = await withTimeout(client.auth.signUp({
        email: fields.email,
        password: password,
        // Sprache merken: die Bestaetigungs-Mail (Supabase-Vorlage) waehlt damit DE/EN/HU/IT
        options: { emailRedirectTo: redirectTo, data: daten }
      }), 15000, "Registrierung dauerte zu lange.");

      if (result.error) throw result.error;

      if (result.data && result.data.session) {
        setLoginStatus(T("✅ Registrierung erfolgreich. Soraya öffnet die App ..."), "ok");
        returnToApp(650);
        return;
      }

      // Supabase meldet ein schon bestaetigtes Konto ohne Fehler, aber ohne Identitaet
      var user = result.data && result.data.user;
      if (user && Array.isArray(user.identities) && user.identities.length === 0) {
        setMode("login");
        setLoginStatus(T("Mit dieser E-Mail gibt es schon ein Konto. Bitte einloggen – oder „Passwort vergessen“ antippen."), "bad");
        return;
      }
      // Bestaetigung noetig: klare eigene Ansicht statt kleiner Statuszeile
      showConfirmPanel(fields.email);
    } catch (error) {
      if (error && error.plain) { setLoginStatus(error.message, "bad"); return; }
      setLoginStatus(T("Registrierung fehlgeschlagen: {error}", { error: friendlyError(error, T("Bitte Daten prüfen.")) }), "bad");
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (busy) return;

    try {
      setBusy(true);
      var fields = validateLoginFields(false);
      localStorage.setItem(LOGIN_KEYS.lastEmail, fields.email);
      setLoginStatus(T("Passwort-E-Mail wird gesendet ..."));

      var client = getLoginClient();
      var result = await withTimeout(client.auth.resetPasswordForEmail(fields.email, {
        redirectTo: window.location.origin + "/login?return=1"
      }), 15000, "Passwort-E-Mail dauerte zu lange.");

      if (result.error) throw result.error;
      setLoginStatus(T("✅ E-Mail zum Zurücksetzen wurde gesendet."), "ok");
    } catch (error) {
      if (error && error.plain) { setLoginStatus(error.message, "bad"); return; }
      setLoginStatus(T("Passwort zurücksetzen fehlgeschlagen: {error}", { error: friendlyError(error, T("Bitte E-Mail prüfen.")) }), "bad");
    } finally {
      setBusy(false);
    }
  }

  function showResendInline(show) {
    var b = el("resendInlineButton");
    if (b) b.hidden = !show;
  }

  function showConfirmPanel(email) {
    if (el("confirmEmail")) el("confirmEmail").textContent = email;
    if (el("confirmPanel")) el("confirmPanel").hidden = false;
    document.body.classList.add("soraya-confirm-mode");
    setLoginStatus("");
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (error) {}
  }

  function backToLogin() {
    if (el("confirmPanel")) el("confirmPanel").hidden = true;
    document.body.classList.remove("soraya-confirm-mode");
    setMode("login");
    if (el("loginPassword")) el("loginPassword").value = "";
  }

  async function resendConfirmation() {
    if (busy) return;
    var email = (el("confirmEmail") && el("confirmEmail").textContent) || getEmail();
    var inPanel = el("confirmPanel") && !el("confirmPanel").hidden;
    var btn = el(inPanel ? "resendConfirmButton" : "resendInlineButton");
    try {
      if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error(T("Bitte eine gültige E-Mail eingeben."));
      setBusy(true);
      if (btn) btn.disabled = true;
      var result = await withTimeout(getLoginClient().auth.resend({
        type: "signup",
        email: email,
        options: { emailRedirectTo: window.location.origin + "/login?return=1" }
      }), 15000, T("Das dauerte zu lange."));
      if (result.error) throw result.error;
      setLoginStatus(T("✅ Neue Bestätigungs-Mail ist unterwegs. Bitte schau in dein Postfach."), "ok");
      if (inPanel && el("loginStatus")) el("loginStatus").style.display = "block";
    } catch (error) {
      setLoginStatus(T("Senden hat nicht geklappt: {error}", { error: friendlyError(error, T("Bitte erneut versuchen.")) }), "bad");
    } finally {
      setBusy(false);
      // kurz sperren, damit nicht mehrfach hintereinander gesendet wird
      if (btn) window.setTimeout(function () { btn.disabled = false; }, 30000);
    }
  }

  function saveConfig() {
    try {
      var config = {
        supabaseUrl: el("loginSupabaseUrl") ? el("loginSupabaseUrl").value.trim() : "",
        supabaseAnonKey: el("loginSupabaseAnonKey") ? el("loginSupabaseAnonKey").value.trim() : "",
        engineUrl: el("loginEngineUrl") ? el("loginEngineUrl").value.trim().replace(/\/$/, "") : ""
      };
      if (!hasConfig(config)) throw new Error(T("Bitte alle Verbindungsfelder ausfüllen."));
      if (!/^https:\/\//i.test(config.supabaseUrl) || !/^https:\/\//i.test(config.engineUrl)) throw new Error(T("Bitte gültige HTTPS-URLs verwenden."));
      writeStoredConfig(config);
      loginClient = null;
      initLoginClient(config);
      renderConnectionBox();
      setLoginStatus(T("✅ Verbindung gespeichert. Du kannst dich jetzt einloggen."), "ok");
    } catch (error) {
      setLoginStatus(T("Verbindung konnte nicht gespeichert werden: {error}", { error: friendlyError(error, T("Bitte prüfen.")) }), "bad");
    }
  }

  // Link aus der Mail: ?token_hash=...&type=recovery|email. Funktioniert auf jedem Geraet
  // (anders als der Code-Link, der nur im Browser klappt, in dem man die Mail angefordert hat).
  async function handleMailLink() {
    var url = new URL(window.location.href);
    var tokenHash = url.searchParams.get("token_hash");
    var type = url.searchParams.get("type");
    if (!tokenHash || !type) return false;
    url.searchParams.delete("token_hash");
    url.searchParams.delete("type");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    var recovery = type === "recovery";
    if (recovery) document.body.classList.add("soraya-reset-mode");
    try {
      setLoginStatus(T("Link wird geprüft ..."));
      var result = await withTimeout(getLoginClient().auth.verifyOtp({ token_hash: tokenHash, type: type }), 15000, T("Das dauerte zu lange."));
      if (result.error) throw result.error;
      if (recovery) {
        el("newPasswordForm").hidden = false;
        setLoginStatus(T("Gib jetzt dein neues Passwort ein."), "ok");
        if (el("newPassword")) el("newPassword").focus();
      } else {
        setLoginStatus(T("✅ E-Mail bestätigt. Soraya öffnet die App ..."), "ok");
        returnToApp(900);
      }
    } catch (error) {
      document.body.classList.remove("soraya-reset-mode");
      setLoginStatus(T("Der Link ist abgelaufen oder wurde schon benutzt. Bitte fordere einen neuen an."), "bad");
    }
    return true;
  }

  async function saveNewPassword(event) {
    event.preventDefault();
    if (busy) return;
    var password = (el("newPassword") ? el("newPassword").value : "").trim();
    if (password.length < 6) { setLoginStatus(T("Bitte ein Passwort mit mindestens 6 Zeichen eingeben."), "bad"); return; }
    try {
      setBusy(true);
      setLoginStatus(T("Passwort wird gespeichert ..."));
      var result = await withTimeout(getLoginClient().auth.updateUser({ password: password }), 15000, T("Das dauerte zu lange."));
      if (result.error) throw result.error;
      setLoginStatus(T("✅ Neues Passwort gespeichert. Soraya öffnet die App ..."), "ok");
      returnToApp(900);
    } catch (error) {
      setLoginStatus(T("Passwort konnte nicht gespeichert werden: {error}", { error: friendlyError(error, T("Bitte erneut versuchen.")) }), "bad");
    } finally {
      setBusy(false);
    }
  }

  // ---------------------------------------------------------------------------
  // Mit Google anmelden: Google Identity Services (Knopf + One Tap) direkt auf unserer Seite, danach
  // signInWithIdToken bei Supabase. Google zeigt dabei "Weiter zu Soraya" und unsere Adresse (kein supabase.co).
  // Google erlaubt keine Anmeldung in eingebetteten Browsern (Facebook, Instagram, TikTok) -> dort nur ein Hinweis.
  // ---------------------------------------------------------------------------
  var googleNonce = "";

  function googleClientId() {
    var c = window.SORAYA_PUBLIC_CONFIG || {};
    return text(c.googleClientId).trim();
  }

  function inAppBrowser() {
    return /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat|Pinterest/i.test(navigator.userAgent || "");
  }

  async function sha256Hex(value) {
    var bytes = new TextEncoder().encode(value);
    var hash = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(hash)).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
  }

  function loadGoogleScript() {
    return new Promise(function (resolve, reject) {
      if (window.google && window.google.accounts && window.google.accounts.id) return resolve();
      var s = document.createElement("script");
      s.src = "https://accounts.google.com/gsi/client";
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("Google nicht erreichbar")); };
      document.head.appendChild(s);
    });
  }

  async function onGoogleCredential(response) {
    if (busy || !response || !response.credential) return;
    try {
      setBusy(true);
      safeSetAfterPath();
      setLoginStatus(T("Login läuft ..."));
      var client = getLoginClient();
      var result = await withTimeout(client.auth.signInWithIdToken({ provider: "google", token: response.credential, nonce: googleNonce }),
        15000, T("Login dauerte zu lange."));
      if (result.error) throw result.error;
      var user = result.data && result.data.user;
      var meta = (user && user.user_metadata) || {};
      var name = text(meta.given_name || meta.full_name || meta.name || "").split(" ")[0];
      try {
        if (!localStorage.getItem(LOGIN_KEYS.name)) localStorage.setItem(LOGIN_KEYS.name, name || text(user && user.email).split("@")[0]);
        if (user && user.email) localStorage.setItem(LOGIN_KEYS.lastEmail, user.email);
      } catch (error) {}
      var backendOk = await verifyBackendSession(result.data && result.data.session);
      setLoginStatus(backendOk ? T("✅ Login erfolgreich. Soraya öffnet die App ...") : T("✅ Login erfolgreich. Soraya öffnet die App und prüft Backend erneut ..."), "ok");
      returnToApp(500);
    } catch (error) {
      setLoginStatus(T("Anmeldung mit Google fehlgeschlagen: {error}", { error: friendlyError(error, T("Bitte erneut versuchen.")) }), "bad");
    } finally {
      setBusy(false);
    }
  }

  async function setupGoogle() {
    var id = googleClientId();
    if (!id || !window.crypto || !crypto.subtle) return;
    if (inAppBrowser()) {
      if (el("googleInApp")) el("googleInApp").hidden = false;
      return;
    }
    try {
      var raw = Array.from(crypto.getRandomValues(new Uint8Array(24))).map(function (b) { return b.toString(16).padStart(2, "0"); }).join("");
      googleNonce = raw;
      var hashed = await sha256Hex(raw);
      await loadGoogleScript();
      var lang = (window.SorayaI18n && window.SorayaI18n.lang) || "de";
      window.google.accounts.id.initialize({
        client_id: id, callback: onGoogleCredential, nonce: hashed,
        ux_mode: "popup", use_fedcm_for_prompt: true, itp_support: true, context: "signin"
      });
      var box = el("googleButton");
      var breite = Math.max(220, Math.min(360, (box && box.clientWidth) || 320));
      window.google.accounts.id.renderButton(box, {
        type: "standard", theme: "filled_black", size: "large", shape: "pill", text: "continue_with",
        logo_alignment: "left", width: breite, locale: lang
      });
      if (el("googleBox")) el("googleBox").hidden = false;
      // One Tap: Google schlaegt das angemeldete Konto vor ("Als Maria fortfahren?") -- nicht bei Passwort-Links
      if (!/type=(recovery|email|signup)/.test(window.location.search)) window.google.accounts.id.prompt();
    } catch (error) {
      if (el("googleBox")) el("googleBox").hidden = true;      // ohne Google bleibt die E-Mail-Anmeldung
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    var mode = el("loginMode") ? el("loginMode").value : "login";
    if (mode === "register") signUp();
    else signIn();
  }

  function boot() {
    document.body.classList.add("soraya-c67-login");
    var config = getAvailableConfig();
    fillConfigForm(config);
    renderConnectionBox();

    try {
      var lastEmail = localStorage.getItem(LOGIN_KEYS.lastEmail);
      if (lastEmail && el("loginEmail") && !el("loginEmail").value) el("loginEmail").value = lastEmail;
    } catch (error) {}

    setMode((new URLSearchParams(window.location.search)).get("mode") === "register" ? "register" : "login");
    var np = el("newPasswordForm");
    if (np && !np.dataset.bound) { np.dataset.bound = "1"; np.addEventListener("submit", saveNewPassword); }
    handleMailLink().then(function (war) {
      if (!war) checkLoginSession().then(function (drin) { if (!drin) setupGoogle(); });
    });

    var form = el("loginForm");
    if (form && !form.dataset.bound) {
      form.dataset.bound = "1";
      form.addEventListener("submit", handleSubmit);
    }
  }

  window.sorayaLogin = {
    setMode: setMode,
    togglePassword: togglePassword,
    signIn: signIn,
    signUp: signUp,
    resetPassword: resetPassword,
    resendConfirmation: resendConfirmation,
    backToLogin: backToLogin,
    saveConfig: saveConfig,
    checkLoginSession: checkLoginSession
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
