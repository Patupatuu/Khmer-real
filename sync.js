window.createProgressSync = async function createProgressSync(client, userId) {
  const cacheKey = `khmer-progress-account-v1:${userId}`;
  const status = document.getElementById("sync-status");
  const retry = document.getElementById("sync-retry");
  const conflictScreen = document.getElementById("sync-conflict");
  const conflictDetail = document.getElementById("sync-conflict-detail");
  const conflictStatus = document.getElementById("sync-conflict-status");
  const appShell = document.getElementById("app-shell");
  let releaseLock;
  let record;
  let timer = null;
  let syncing = null;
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

  async function fetchRemote() {
    const { data, error } = await client.from("learning_progress")
      .select("data,revision,updated_at").eq("user_id", userId).maybeSingle();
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
    const acquired = new Promise((resolve, reject) => {
      navigator.locks.request(cacheKey, { ifAvailable: true }, (lock) => {
        if (!lock) {
          resolve(false);
          return;
        }
        resolve(true);
        return new Promise((release) => { releaseLock = release; });
      }).catch(reject);
    });
    if (!await acquired) {
      throw new Error("Ce compte est déjà ouvert dans un autre onglet. Ferme cet onglet.");
    }
  }

  function schedule(delay = 1200) {
    if (conflicted || !record.dirty) return;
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
    const result = await query.select("data,revision,updated_at").maybeSingle();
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
      if (!conflicted) {
        setStatus("Synchronisation impossible : données conservées sur cet appareil", true);
        schedule(15000);
      }
      throw error;
    } finally {
      syncing = null;
    }
  }

  function changeData(data) {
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
    document.getElementById("sync-keep-local").addEventListener("click", () => { resolveConflict(true); });
    document.getElementById("sync-use-cloud").addEventListener("click", () => { resolveConflict(false); });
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
    window.addEventListener("online", () => { flush().catch((error) => console.error("Échec de synchronisation :", error)); });
    window.addEventListener("khmer-sync-flush", () => { flush().catch((error) => console.error("Échec de synchronisation :", error)); });
    if (conflicted) await new Promise(() => {});
    if (record.dirty) schedule();
    return { storage, flush, release: () => releaseLock() };
  } catch (error) {
    if (releaseLock) releaseLock();
    throw error;
  }
};
