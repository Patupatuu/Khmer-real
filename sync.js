window.createProgressSync = async function createProgressSync(client, userId) {
  const cacheKey = `khmer-progress-account-v1:${userId}`;
  const status = document.getElementById("sync-status");
  const retry = document.getElementById("sync-retry");
  const conflictScreen = document.getElementById("sync-conflict");
  const conflictDetail = document.getElementById("sync-conflict-detail");
  const conflictStatus = document.getElementById("sync-conflict-status");
  const appShell = document.getElementById("app-shell");
  let releaseLock;
  let ownsLock = false;
  let managingTabs = false;
  let handingOff = false;
  let acquiring = false;
  let disposed = false;
  let record;
  let timer = null;
  let syncing = null;
  let resolving = null;
  let turnController = null;
  let conflictRemote = null;
  let conflicted = false;
  let remoteKnown = false;

  function setStatus(message, failed = false) {
    status.textContent = message;
    status.classList.toggle("is-error", failed);
    retry.hidden = !failed;
  }

  function validData(data) {
    if (!data || typeof data !== "object" || Array.isArray(data)) return false;
    return Object.entries(data).every(([key, value]) => {
      if (!key.startsWith("khmer-") || typeof value !== "string") return false;
      try {
        JSON.parse(value);
        return true;
      } catch {
        return false;
      }
    });
  }

  function validRevision(value) {
    return value === null || (Number.isSafeInteger(value) && value > 0);
  }

  function sameData(first, second) {
    const keys = Object.keys(first);
    return keys.length === Object.keys(second).length && keys.every((key) => first[key] === second[key]);
  }

  function saveRecord(next) {
    window.localStorage.setItem(cacheKey, JSON.stringify(next));
    record = next;
  }

  function readCache() {
    const serialized = window.localStorage.getItem(cacheKey);
    if (serialized === null) return null;
    const parsed = JSON.parse(serialized);
    if (!parsed || parsed.format !== 1 || !validData(parsed.data) ||
        !validRevision(parsed.revision) || typeof parsed.dirty !== "boolean" ||
        (parsed.attempt !== null && (!parsed.attempt || !validData(parsed.attempt.data) ||
          !validRevision(parsed.attempt.revision)))) {
      throw new Error("La copie locale de cette progression est invalide. Elle n’a pas été modifiée.");
    }
    return parsed;
  }

  function validateRemote(row) {
    if (row === null) return null;
    const revision = Number(row.revision);
    if (!validRevision(revision) || revision === null || !validData(row.data)) {
      throw new Error("La progression en ligne est invalide. Elle n’a pas été modifiée.");
    }
    return { data: row.data, revision, updatedAt: row.updated_at };
  }

  async function remoteRequest(query) {
    const controller = new AbortController();
    const turnSignal = turnController.signal;
    let timedOut = false;
    const cancel = () => controller.abort();
    const timeout = window.setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 8000);
    if (turnSignal.aborted) cancel();
    else turnSignal.addEventListener("abort", cancel, { once: true });

    try {
      if (controller.signal.aborted) throw new DOMException("Changement d’onglet.", "AbortError");
      const cancelled = new Promise((resolve, reject) => {
        const fail = () => reject(timedOut
          ? new Error("Le service de synchronisation ne répond pas.")
          : new DOMException("Changement d’onglet.", "AbortError"));
        if (controller.signal.aborted) fail();
        else controller.signal.addEventListener("abort", fail, { once: true });
      });
      return await Promise.race([query.abortSignal(controller.signal).maybeSingle(), cancelled]);
    } finally {
      window.clearTimeout(timeout);
      turnSignal.removeEventListener("abort", cancel);
    }
  }

  async function fetchRemote() {
    const { data, error } = await remoteRequest(client.from("learning_progress")
      .select("data,revision,updated_at").eq("user_id", userId));
    if (error) throw error;
    return validateRemote(data);
  }

  function remoteRevision(remote) {
    return remote ? remote.revision : null;
  }

  function fromRemote(remote) {
    return {
      format: 1,
      revision: remoteRevision(remote),
      data: remote ? remote.data : {},
      dirty: false,
      attempt: null,
      updatedAt: remote ? remote.updatedAt : null,
    };
  }

  function timeLabel(value) {
    const date = new Date(value);
    return value && Number.isFinite(date.getTime()) ? date.toLocaleString("fr-FR") : "date inconnue";
  }

  function showConflict(remote, message = "") {
    conflicted = true;
    conflictRemote = remote;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    appShell.inert = true;
    window.dispatchEvent(new Event("khmer-sync-pause"));
    conflictDetail.textContent = `Cet appareil : ${timeLabel(record.updatedAt)}\nEn ligne : ${remote ? timeLabel(remote.updatedAt) : "aucune sauvegarde"}`;
    conflictStatus.textContent = message;
    conflictStatus.classList.toggle("is-error", Boolean(message));
    document.getElementById("sync-download-cloud").hidden = !remote;
    conflictScreen.hidden = false;
    document.getElementById("sync-keep-local").focus();
    setStatus("Conflit à résoudre", true);
  }

  function reconcile(remote) {
    if (!record.dirty) {
      if (record.revision !== null && remote === null) {
        showConflict(remote);
        return;
      }
      saveRecord(fromRemote(remote));
      return;
    }
    if (remote && sameData(record.data, remote.data)) {
      saveRecord(fromRemote(remote));
      return;
    }
    if (record.attempt && remote &&
        remote.revision === (record.attempt.revision === null ? 1 : record.attempt.revision + 1) &&
        sameData(record.attempt.data, remote.data)) {
      saveRecord({
        ...record,
        revision: remote.revision,
        dirty: !sameData(record.data, remote.data),
        attempt: null,
      });
      return;
    }
    if (remoteRevision(remote) !== record.revision) showConflict(remote);
  }

  async function acquireLock() {
    if (!navigator.locks) {
      throw new Error("La synchronisation nécessite un navigateur prenant en charge les verrous Web.");
    }
    await new Promise((resolve, reject) => {
      const controller = new AbortController();
      let timeout = null;
      const updateTimeout = () => {
        if (isActiveTab() && timeout === null) {
          timeout = window.setTimeout(() => controller.abort(), 8000);
        } else if (!isActiveTab() && timeout !== null) {
          window.clearTimeout(timeout);
          timeout = null;
        }
      };
      const cleanup = () => {
        if (timeout !== null) window.clearTimeout(timeout);
        window.removeEventListener("focus", updateTimeout);
        window.removeEventListener("blur", updateTimeout);
        document.removeEventListener("visibilitychange", updateTimeout);
      };
      window.addEventListener("focus", updateTimeout);
      window.addEventListener("blur", updateTimeout);
      document.addEventListener("visibilitychange", updateTimeout);
      updateTimeout();
      navigator.locks.request(cacheKey, { signal: controller.signal }, () => {
        cleanup();
        ownsLock = true;
        turnController = new AbortController();
        resolve();
        return new Promise((release) => { releaseLock = release; });
      }).catch((error) => {
        cleanup();
        reject(error.name === "AbortError"
          ? new Error("Un autre onglet conserve la progression. Actualise ou ferme les anciens onglets, puis réessaie.")
          : error);
      });
    });
  }

  function schedule(delay = 1200) {
    if (conflicted || !record.dirty || !ownsLock || handingOff) return;
    if (timer !== null) window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      timer = null;
      flush().catch((error) => console.error("Échec de synchronisation :", error));
    }, delay);
  }

  async function writeRemote(data, revision) {
    const query = revision === null
      ? client.from("learning_progress").insert({ user_id: userId, data })
      : client.from("learning_progress").update({ data }).eq("user_id", userId).eq("revision", revision);
    const result = await remoteRequest(query.select("data,revision,updated_at"));
    if (result.error) throw result.error;
    return validateRemote(result.data);
  }

  async function performSync() {
    while (record.dirty && !conflicted) {
      if (record.attempt) {
        const remote = await fetchRemote();
        reconcile(remote);
        if (conflicted || !record.dirty) break;
      }
      const attempt = { revision: record.revision, data: { ...record.data } };
      saveRecord({ ...record, attempt });
      let remote;
      try {
        remote = await writeRemote(attempt.data, attempt.revision);
      } catch (error) {
        if (error.code !== "23505") throw error;
        remote = await fetchRemote();
        reconcile(remote);
        if (conflicted || !record.dirty) break;
        continue;
      }
      if (!remote) {
        remote = await fetchRemote();
        reconcile(remote);
        if (conflicted || !record.dirty) break;
        continue;
      }
      saveRecord({
        ...record,
        revision: remote.revision,
        dirty: !sameData(record.data, attempt.data),
        attempt: null,
      });
    }
    if (conflicted) throw new Error("Le conflit doit être résolu avant la synchronisation.");
  }

  async function flush() {
    if (!ownsLock || handingOff) throw new Error("Cet onglet attend la synchronisation avec un autre onglet.");
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    if (conflicted) throw new Error("Le conflit doit être résolu avant la synchronisation.");
    if (syncing) return syncing;
    if (!record.dirty && remoteKnown) {
      setStatus("Progression synchronisée");
      return;
    }
    setStatus("Synchronisation…");
    syncing = (async () => {
      if (!remoteKnown) {
        const remote = await fetchRemote();
        if (!appShell.hidden && !record.dirty && remoteRevision(remote) !== record.revision &&
            (!remote || !sameData(record.data, remote.data))) {
          showConflict(remote);
        } else {
          reconcile(remote);
        }
        remoteKnown = true;
      }
      await performSync();
    })();
    try {
      await syncing;
      setStatus("Progression synchronisée");
    } catch (error) {
      remoteKnown = false;
      if (!conflicted && !(handingOff && error.name === "AbortError")) {
        setStatus("Synchronisation impossible : données conservées sur cet appareil", true);
        schedule(15000);
      }
      throw error;
    } finally {
      syncing = null;
    }
  }

  function changeData(data) {
    if (!ownsLock) throw new Error("Cet onglet attend la synchronisation avec un autre onglet.");
    if (!validData(data)) throw new TypeError("Les données de progression sont invalides.");
    if (sameData(data, record.data)) return;
    saveRecord({ ...record, data, dirty: true, updatedAt: new Date().toISOString() });
    setStatus("Modifications à synchroniser");
    schedule();
  }

  const storage = {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(record.data, key) ? record.data[key] : null;
    },
    setItem(key, value) {
      changeData({ ...record.data, [key]: String(value) });
    },
    removeItem(key) {
      if (!Object.prototype.hasOwnProperty.call(record.data, key)) return;
      const data = { ...record.data };
      delete data[key];
      changeData(data);
    },
    replaceProgress(data) {
      changeData({ ...data });
    },
  };

  function isActiveTab() {
    return document.visibilityState === "visible" && document.hasFocus();
  }

  async function takeTurn() {
    if (!managingTabs || disposed || acquiring || handingOff || ownsLock || !isActiveTab()) return;
    acquiring = true;
    setStatus("Synchronisation entre onglets…");
    let retryDelay = 0;
    try {
      await acquireLock();
      if (disposed || !isActiveTab()) {
        releaseLock();
        ownsLock = false;
        return;
      }
      const latest = readCache();
      if (!latest) throw new Error("La progression partagée est introuvable.");
      record = latest;
      remoteKnown = false;
      window.dispatchEvent(new Event("khmer-tab-refresh"));
      if (!conflicted) {
        appShell.inert = false;
        window.dispatchEvent(new Event("khmer-sync-resume"));
        flush().catch((error) => console.error("Échec de synchronisation :", error));
      }
    } catch (error) {
      retryDelay = 1500;
      setStatus(`Synchronisation entre onglets impossible : ${error.message || error}`, true);
      if (ownsLock) {
        releaseLock();
        ownsLock = false;
      }
    } finally {
      acquiring = false;
      if (!disposed && !ownsLock && isActiveTab()) window.setTimeout(takeTurn, retryDelay);
    }
  }

  async function yieldTurn() {
    if (!managingTabs || disposed || handingOff || !ownsLock) return;
    window.dispatchEvent(new Event("khmer-sync-pause"));
    appShell.inert = true;
    handingOff = true;
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    turnController.abort();
    try {
      const results = await Promise.allSettled([syncing, resolving].filter(Boolean));
      for (const result of results) {
        if (result.status === "rejected" && (!result.reason || result.reason.name !== "AbortError")) {
          console.error("Échec de synchronisation avant changement d’onglet :", result.reason);
        }
      }
    } finally {
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      if (ownsLock) {
        releaseLock();
        ownsLock = false;
      }
      handingOff = false;
      if (isActiveTab()) takeTurn();
    }
  }

  function activateTabSharing() {
    if (managingTabs) return;
    managingTabs = true;
    window.addEventListener("blur", yieldTurn);
    window.addEventListener("focus", takeTurn);
    window.addEventListener("pagehide", yieldTurn);
    window.addEventListener("pageshow", takeTurn);
    document.addEventListener("visibilitychange", () => {
      if (isActiveTab()) takeTurn();
      else yieldTurn();
    });
    if (!isActiveTab()) yieldTurn();
  }

  function downloadBackup(data, filename) {
    const backup = { app: "Khmer Real", version: 1, exportedAt: new Date().toISOString(), data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  async function resolveConflict(keepLocal) {
    if (!ownsLock || handingOff) {
      conflictStatus.textContent = "Attends que cet onglet récupère la synchronisation avant de choisir.";
      conflictStatus.classList.add("is-error");
      return;
    }
    const buttons = conflictScreen.querySelectorAll("button");
    buttons.forEach((button) => { button.disabled = true; });
    conflictStatus.textContent = "Vérification de la version en ligne…";
    try {
      const remote = await fetchRemote();
      if (remoteRevision(remote) !== remoteRevision(conflictRemote)) {
        showConflict(remote, "La version en ligne a changé. Vérifie ton choix et réessaie.");
        return;
      }
      if (keepLocal) {
        if (remote) {
          window.localStorage.setItem(`${cacheKey}:conflict:${Date.now()}`, JSON.stringify(fromRemote(remote)));
        }
        saveRecord({ ...record, revision: remoteRevision(remote), dirty: true, attempt: null });
        conflicted = false;
        await flush();
      } else {
        window.localStorage.setItem(`${cacheKey}:conflict:${Date.now()}`, JSON.stringify(record));
        saveRecord(fromRemote(remote));
      }
      window.location.reload();
    } catch (error) {
      conflicted = true;
      if (timer !== null) window.clearTimeout(timer);
      timer = null;
      conflictStatus.textContent = `Impossible de résoudre le conflit : ${error.message || error}. Les données locales ont été conservées.`;
      conflictStatus.classList.add("is-error");
    } finally {
      buttons.forEach((button) => { button.disabled = false; });
    }
  }

  function startConflictResolution(keepLocal) {
    if (resolving) return;
    resolving = resolveConflict(keepLocal).finally(() => { resolving = null; });
  }

  try {
    await acquireLock();
    record = readCache();
    let remote;
    try {
      remote = await fetchRemote();
      remoteKnown = true;
    } catch (error) {
      if (!record) throw new Error(`Impossible de charger la progression pour la première fois : ${error.message || error}`);
      setStatus("Connexion impossible : copie locale utilisée", true);
    }
    if (remote !== undefined) {
      if (record) reconcile(remote);
      else saveRecord(fromRemote(remote));
      if (!conflicted) setStatus(record.dirty ? "Modifications à synchroniser" : "Progression synchronisée");
    }
    document.getElementById("sync-keep-local").addEventListener("click", () => { startConflictResolution(true); });
    document.getElementById("sync-use-cloud").addEventListener("click", () => { startConflictResolution(false); });
    document.getElementById("sync-download-local").addEventListener("click", () => {
      downloadBackup(record.data, "khmer-real-conflit-appareil.json");
    });
    document.getElementById("sync-download-cloud").addEventListener("click", () => {
      if (conflictRemote) downloadBackup(conflictRemote.data, "khmer-real-conflit-en-ligne.json");
    });
    const legacyNotice = document.getElementById("legacy-progress-notice");
    legacyNotice.hidden = !Object.keys(window.localStorage).some((key) =>
      key.startsWith("khmer-") && !key.startsWith("khmer-progress-account-v1:"));
    document.getElementById("legacy-progress-dismiss").addEventListener("click", () => { legacyNotice.hidden = true; });
    retry.addEventListener("click", () => { flush().catch((error) => console.error("Échec de synchronisation :", error)); });
    window.addEventListener("online", () => {
      if (ownsLock) flush().catch((error) => console.error("Échec de synchronisation :", error));
    });
    window.addEventListener("khmer-sync-flush", () => {
      if (ownsLock) flush().catch((error) => console.error("Échec de synchronisation :", error));
    });
    if (conflicted) {
      activateTabSharing();
      await new Promise(() => {});
    }
    if (record.dirty) schedule();
    return {
      storage,
      flush,
      activateTabSharing,
      release: async () => {
        disposed = true;
        if (timer !== null) window.clearTimeout(timer);
        if (turnController) turnController.abort();
        const results = await Promise.allSettled([syncing, resolving].filter(Boolean));
        for (const result of results) {
          if (result.status === "rejected" && (!result.reason || result.reason.name !== "AbortError")) {
            console.error("Échec de synchronisation :", result.reason);
          }
        }
        if (ownsLock) {
          releaseLock();
          ownsLock = false;
        }
      },
    };
  } catch (error) {
    if (releaseLock) releaseLock();
    throw error;
  }
};
