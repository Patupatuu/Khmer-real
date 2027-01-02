const extraQuizRoundSize = 10;
const numberQuizProgressTarget = 5 * extraQuizRoundSize;
const largeNumberRanges = [
  { id: "units", label: "Unités", min: 1, max: 9 },
  { id: "tens", label: "Dizaines", min: 10, max: 99 },
  { id: "hundreds", label: "Centaines", min: 100, max: 999 },
  { id: "thousands", label: "Milliers", min: 1000, max: 9999 },
  { id: "ten-thousands", label: "Dizaines de milliers", min: 10000, max: 99999 },
  { id: "hundred-thousands", label: "Centaines de milliers", min: 100000, max: 999999 },
  { id: "millions", label: "Millions", min: 1000000, max: 9999999 },
];

const extraQuizDefinitions = [
  { id: "fiche-signe-ponctuation-phonetic", number: "02", title: "Devine le signe de ponctuation", kind: "punctuation", mode: "letter" },
  { id: "fiche-signe-ponctuation-name", number: "03", title: "Devine le nom phonétique du signe", kind: "punctuation", mode: "sound" },
  { id: "fiche-signe-accentuation-sign", number: "05", title: "Devine le signe d’accentuation", kind: "accentuation", mode: "letter" },
  { id: "fiche-signe-accentuation-name", number: "06", title: "Devine le nom phonétique du signe d’accentuation", kind: "accentuation", mode: "sound" },
  { id: "fiche-alphabet-voyelle-lettre", number: "07", title: "Devine la voyelle", kind: "vowel", mode: "letter" },
  { id: "fiche-alphabet-voyelle-son", number: "08", title: "Devine le son de la voyelle", kind: "vowel", mode: "sound" },
  { id: "fiche-alphabet-voyelle-trace", number: "09", title: "Trace la voyelle", kind: "vowel", mode: "trace" },
  { id: "fiche-alphabet-independante-lettre", number: "11", title: "Devine la voyelle indépendante", kind: "independent", mode: "letter" },
  { id: "fiche-alphabet-independante-son", number: "12", title: "Devine le son de la voyelle indépendante", kind: "independent", mode: "sound" },
  { id: "fiche-alphabet-independante-trace", number: "13", title: "Trace la voyelle indépendante", kind: "independent", mode: "trace" },
  { id: "fiche-chiffres-nombre", number: "06", title: "Devine le nombre (0 à 99)", kind: "number", mode: "letter" },
  { id: "fiche-chiffres-nombre-trace", number: "07", title: "Trace le nombre (0 à 99)", kind: "number", mode: "trace" },
  { id: "fiche-chiffres-grand-nombre", number: "09", title: "Devine le nombre (1 à 9 999 999)", kind: "number", mode: "letter", large: true },
  { id: "fiche-chiffres-grand-nombre-trace", number: "10", title: "Trace le nombre (1 à 9 999 999)", kind: "number", mode: "trace", large: true },
];

function createLargeNumberItem(value) {
  return {
    id: String(value),
    value,
    letter: String(value).replace(/[0-9]/g, (digit) => khmerDigits[Number(digit)].digit),
    kind: "number",
  };
}

function randomUnusedNumber(min, max, used) {
  const size = max - min + 1;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const value = min + Math.floor(Math.random() * size);
    if (!used.has(value)) return value;
  }
  for (let value = min; value <= max; value += 1) {
    if (!used.has(value)) return value;
  }
  throw new Error("Impossible de choisir un nombre supplémentaire.");
}

function generateLargeNumberQuestions(ranges, count) {
  const usedByRange = new Map(ranges.map((range) => [range.id, new Set()]));
  const questions = [];
  let remainingRanges = [];
  while (questions.length < count) {
    if (remainingRanges.length === 0) remainingRanges = shuffleConsonants(ranges);
    const range = remainingRanges.pop();
    const used = usedByRange.get(range.id);
    if (used.size === range.max - range.min + 1) used.clear();
    const value = randomUnusedNumber(range.min, range.max, used);
    used.add(value);
    questions.push(createLargeNumberItem(value));
  }
  return questions;
}

function mountExtraQuizMarkup() {
  const independentLesson = document.querySelector('#page-alphabet a[data-page="fiche-alphabet-7"]');
  const customLesson = document.querySelector('#page-alphabet a[data-page="fiche-alphabet-8"]').closest(".lesson-row");
  const largeNumbersLesson = document.querySelector('#page-chiffres a[data-page="fiche-chiffres-4"]');
  let lastLargeNumberLesson = largeNumbersLesson;
  const punctuationLesson = document.querySelector('#page-signe a[data-page="fiche-signe-2"]');
  let accentuationLesson = document.querySelector('#page-signe a[data-page="fiche-signe-2"]');
  const pageContainer = document.querySelector("main");

  extraQuizDefinitions.forEach((definition) => {
    const { id, number, title, kind, mode, large } = definition;
    const anchor = kind === "punctuation" ? punctuationLesson :
      kind === "accentuation" ? accentuationLesson :
      kind === "vowel" ? independentLesson : kind === "independent" ? customLesson : largeNumbersLesson;
    const rubric = kind === "punctuation" || kind === "accentuation" ? "signe" :
      kind === "number" ? "chiffres" : "alphabet";
    const row = document.createElement("div");
    row.className = "lesson-row quiz-lesson-row";
    row.innerHTML = `<a class="lesson-row-link" href="#${id}" data-page="${id}">
      <span class="lesson-row-number">${number}</span><span class="lesson-row-copy">
      <span class="module-kicker">FICHE ${number}</span><span class="lesson-row-title">Quiz - ${title}</span>
      <span class="lesson-row-progress">Progression : <strong data-extra-count>0</strong><strong data-extra-percent>0%</strong></span></span></a>
      <button class="quiz-reset-button" data-extra-reset type="button">Réinitialiser</button>
      <a class="lesson-row-action" href="#${id}" data-page="${id}">Lancer l’exercice <span aria-hidden="true">→</span></a>`;
    if (kind === "accentuation") {
      anchor.after(row);
      accentuationLesson = row;
    } else if (large) {
      lastLargeNumberLesson.after(row);
      lastLargeNumberLesson = row;
    } else {
      anchor.before(row);
    }

    const page = document.createElement("section");
    page.className = `page-view secondary-view quiz-sheet${large ? " large-number-quiz" : ""}`;
    page.id = `page-${id}`;
    page.dataset.view = id;
    page.hidden = true;
    const seriesChoice = kind === "vowel" ? `<fieldset class="consonant-filters extra-series">
      <legend>Choisis la série de voyelles</legend>
      <label><input type="radio" name="${id}-series" value="light" checked> Série légère (â)</label>
      <label><input type="radio" name="${id}-series" value="heavy"> Série lourde (ô)</label>
      </fieldset><p class="lesson-intro">Pour atteindre 100 %, valide les voyelles des deux séries.</p>` : "";
    const numberFilters = large && mode === "trace" ? `<fieldset class="large-number-filters" data-extra-filters>
      <legend>Choisis les nombres à tracer</legend>
      <p>La série contient 15 questions, réparties entre les plages sélectionnées.</p>
      <div class="large-number-filter-list">${largeNumberRanges.map(({ id: rangeId, label, min, max }) => `
        <label><input type="checkbox" value="${rangeId}" checked> ${label} (${min.toLocaleString("fr-FR")} à ${max.toLocaleString("fr-FR")})</label>`).join("")}</div>
      <p class="exercise-storage-notice" data-extra-filter-error role="status" hidden>Sélectionne au moins une plage de nombres.</p>
      <button class="quiz-next-button" data-extra-filter-next type="button">Suivant</button>
      </fieldset>` : "";
    const drawing = mode === "trace" ? `<section class="drawing-panel" aria-label="Zone de dessin">
      <canvas class="drawing-canvas" width="1200" height="700" aria-label="Trace la réponse"></canvas>
      <div class="drawing-toolbar"><span>Trace la réponse, puis révèle-la.</span>
      <div class="drawing-toolbar-actions"><button class="icon-button drawing-history" data-extra-undo type="button" aria-label="Annuler le dernier trait" title="Annuler le dernier trait" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 4 9l5 5M4 9h10a5 5 0 0 1 0 10h-2"/></svg></button>
      <button class="icon-button drawing-history" data-extra-redo type="button" aria-label="Rétablir le dernier trait annulé" title="Rétablir le dernier trait annulé" disabled><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 20 9l-5 5M20 9H10a5 5 0 0 0 0 10h2"/></svg></button>
      <button class="quiz-secondary-button" data-extra-clear type="button" disabled>Effacer</button></div></div></section>
      <p class="drawing-target-letter" data-extra-target lang="km" hidden></p>
      <div class="drawing-validation-actions"><button class="quiz-next-button" data-extra-reveal data-drawing-validation type="button" disabled>Révéler la réponse</button></div>
      <div class="drawing-validation-actions" data-extra-assessment hidden><div data-extra-drawn-choices></div><button class="quiz-next-button" data-extra-correct type="button">Oui, mon tracé correspond</button>
      <button class="quiz-secondary-button" data-extra-incorrect type="button">Non, à revoir</button></div>` :
      `<div class="digit-quiz-answer-grid extra-answer-grid" data-extra-answers role="group" aria-label="Choix de réponses"></div>`;
    page.innerHTML = `<p class="eyebrow"><span class="eyebrow-line"></span> PARCOURS ${rubric.toUpperCase()} <span class="lesson-index">FICHE ${number}</span></p>
      <h1 class="quiz-page-title">Quiz - <span>${title}</span></h1>
      ${seriesChoice}
      ${kind === "number" ? `<p class="lesson-intro">Atteins ${numberQuizProgressTarget} bonnes réponses ; un même nombre peut compter plusieurs fois.${mode === "letter" ? " Les propositions ont le même nombre de chiffres que la question. Pour un nombre à deux chiffres identiques, les choix sont ០០, ១១, …, ៩៩." : ""}</p>` : ""}
      <section class="exercise-progress" aria-label="Progression de l’exercice">
        <div class="exercise-round"><span class="module-kicker">QUESTION</span><strong data-extra-round>0 / ${numberFilters ? 15 : 0}</strong></div>
        <div class="exercise-mastery"><div class="mastery-heading"><span>Progression de la fiche</span><strong><span data-extra-count>0</span><span data-extra-percent>0%</span></strong></div>
        <div class="mastery-track" role="progressbar" aria-label="Progression du quiz" aria-valuemin="0" aria-valuenow="0"><span data-extra-bar></span></div></div></section>
      <p class="exercise-storage-notice" data-extra-notice role="status" hidden></p>
      <div class="quiz-session" data-extra-session${numberFilters ? " hidden" : ""}>
        <section class="quiz-question" aria-live="polite"><p class="module-kicker" data-extra-label></p><p class="quiz-sound-label" data-extra-hint></p>
        <h2 class="quiz-sound" data-extra-prompt></h2><p class="quiz-feedback" data-extra-feedback role="status"></p></section>
        ${drawing}<div class="quiz-actions"><button class="quiz-next-button" data-extra-next data-advance-question type="button" disabled>Suivant &gt;</button></div>
      </div>
      <section class="quiz-results" data-extra-results aria-live="polite" hidden>
        <p class="module-kicker">SÉRIE TERMINÉE</p><h2 data-extra-results-heading>Fin de la série.</h2><p>Bonnes réponses : <strong data-extra-score></strong></p>
        <div class="quiz-continuation-actions"${numberFilters ? " hidden" : ""}><button class="quiz-next-button" data-extra-new type="button">${large ? "Nouvelle série" : "À découvrir ou à revoir"}</button>
        <button class="quiz-secondary-button" data-extra-random type="button"${large ? " hidden" : ""}>Nouvelle série aléatoire</button>
        <button class="quiz-secondary-button" data-extra-replay type="button">Rejouer la série précédente</button></div></section>
      ${numberFilters}
      <a class="back-link" href="#${rubric}" data-page="${rubric}">← Retour aux fiches ${rubric === "alphabet" ? "Alphabet" : rubric === "signe" ? "Signe" : "Chiffres"}</a>`;
    pageContainer.insertBefore(page, document.querySelector(".page-footer"));
    definition.row = row;
    definition.page = page;
  });
}

function createExtraQuizItems() {
  const punctuation = [...document.querySelectorAll("#page-fiche-signe-1 .punctuation-card")].map((card, index) => ({
    id: `punctuation-${index}`,
    letter: card.querySelector(".punctuation-symbol").textContent.trim(),
    transliteration: card.querySelector(".vocabulary-pronunciation").textContent.trim(),
    kind: "punctuation",
  }));
  const accentuation = [...document.querySelectorAll("#page-fiche-signe-2 .diacritic-card-link")].map((card, index) => ({
    id: `accentuation-${index}`,
    letter: card.querySelector(".punctuation-symbol").textContent.trim(),
    transliteration: card.querySelector(".vocabulary-pronunciation").textContent.trim(),
    kind: "accentuation",
  }));
  const vowels = ["light", "heavy"].flatMap((series) => vowelSigns.map((letter, index) => ({
    id: `${series}-${index}`, letter, transliteration: vowelTranscriptions[series][index], series, kind: "vowel",
  })));
  const independent = independentVowels.map(([letter, transliteration], index) => ({
    id: `independent-${index}`, letter, transliteration, kind: "independent",
  }));
  const numbers = Array.from({ length: 100 }, (_, value) => ({
    id: String(value), value, letter: String(value).replace(/[0-9]/g, (digit) => khmerDigits[Number(digit)].digit), kind: "number",
  }));
  return { punctuation, accentuation, vowel: vowels, independent, number: numbers };
}

function initializeExtraQuizzes(itemsByKind) {
  return extraQuizDefinitions.map((definition) => {
    const { id, kind, mode, page, row, large } = definition;
    const hasNumberFilters = large && mode === "trace";
    const items = itemsByKind[kind];
    const storageKey = `khmer-extra-${id}-v1`;
    const notice = page.querySelector("[data-extra-notice]");
    const validIds = new Set(items.map((item) => item.id));
    const emptyState = () => ({ found: [], seen: [], missed: [], previous: [] });
    function loadState() {
      try {
        const value = progressStorage.getItem(storageKey);
        if (value === null) return emptyState();
        const parsed = JSON.parse(value);
        for (const key of ["found", "seen", "missed", "previous"]) {
          if (!Array.isArray(parsed[key]) || parsed[key].some((item) =>
            large ? typeof item !== "string" || !/^[1-9][0-9]{0,6}$/.test(item) : !validIds.has(item)) ||
              (!(hasNumberFilters && key === "previous") && new Set(parsed[key]).size !== parsed[key].length)) {
            throw new TypeError("Données de quiz invalides.");
          }
        }
        if (kind === "number" && parsed.correctAnswers !== undefined &&
            (!Number.isInteger(parsed.correctAnswers) || parsed.correctAnswers < 0 ||
              parsed.correctAnswers > numberQuizProgressTarget)) {
          throw new TypeError("Progression du quiz invalide.");
        }
        return parsed;
      } catch {
        showStorageNotice("La progression de ce quiz n’a pas pu être lue. Elle sera suivie pour cette session seulement.", notice);
        return emptyState();
      }
    }
    const saved = loadState();
    const found = new Set(saved.found);
    const seen = new Set(saved.seen);
    const missed = new Set(saved.missed);
    let correctAnswers = kind === "number"
      ? (saved.correctAnswers === undefined ? Math.min(found.size, numberQuizProgressTarget) : saved.correctAnswers)
      : 0;
    const progressTarget = kind === "number" ? numberQuizProgressTarget : items.length;
    let previous = saved.previous;
    let questions = [];
    let index = 0;
    let correctCount = 0;
    let answered = false;
    let drawing = false;
    let hasStroke = false;
    let revealed = false;
    const strokes = [];
    const undoneStrokes = [];
    let currentStroke = null;
    let drawingPointerId = null;
    let advanceTimer = null;
    let advancePending = false;
    const canvas = page.querySelector("canvas");
    const context = canvas && canvas.getContext("2d");
    if (canvas && !context) throw new Error("Impossible d’initialiser la zone de dessin.");
    if (context) {
      context.lineWidth = 14;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.strokeStyle = "#dce8d4";
    }

    function updateProgress() {
      const count = kind === "number" ? correctAnswers : found.size;
      const percent = Math.round(count / progressTarget * 100);
      [row, page].forEach((container) => {
        container.querySelector("[data-extra-count]").textContent = `${count} / ${progressTarget}`;
        container.querySelector("[data-extra-percent]").textContent = `${percent}%`;
      });
      page.querySelector("[data-extra-bar]").style.width = `${percent}%`;
      const track = page.querySelector(".mastery-track");
      track.setAttribute("aria-valuemax", String(progressTarget));
      track.setAttribute("aria-valuenow", String(count));
      row.querySelector("[data-extra-reset]").disabled = found.size === 0 && seen.size === 0;
    }
    function persist() {
      try {
        const state = { found: [...found], seen: [...seen], missed: [...missed], previous };
        if (kind === "number") state.correctAnswers = correctAnswers;
        progressStorage.setItem(storageKey, JSON.stringify(state));
      } catch {
        showStorageNotice("La progression de ce quiz n’a pas pu être sauvegardée sur cet appareil.", notice);
      }
      updateProgress();
      updateOverviewModuleStats();
    }
    function selectedItems() {
      if (kind !== "vowel") return items;
      const series = page.querySelector('input[type="radio"]:checked').value;
      return items.filter((item) => item.series === series);
    }
    function equivalents(question) {
      return selectedItems().filter((item) => item.transliteration === question.transliteration);
    }
    function showQuestion() {
      const question = questions[index];
      answered = false;
      revealed = false;
      drawing = false;
      hasStroke = false;
      if (mode === "trace") {
        strokes.length = 0;
        undoneStrokes.length = 0;
        currentStroke = null;
        drawingPointerId = null;
        page.querySelector("[data-extra-undo]").disabled = true;
        page.querySelector("[data-extra-redo]").disabled = true;
      }
      page.querySelector("[data-extra-round]").textContent = `${index + 1} / ${questions.length}`;
      const label = page.querySelector("[data-extra-label]");
      const hint = page.querySelector("[data-extra-hint]");
      const prompt = page.querySelector("[data-extra-prompt]");
      label.textContent = mode === "trace" ? "TRACE LA RÉPONSE" :
        kind === "punctuation" || kind === "accentuation"
          ? mode === "sound" ? "QUEL EST LE NOM PHONÉTIQUE ?" : "QUEL SIGNE CORRESPOND ?"
          : mode === "sound" ? "QUEL EST LE SON ?" : "QUELLE EST LA BONNE RÉPONSE ?";
      hint.textContent = kind === "number" ? "NOMBRE EN CHIFFRES ARABES" :
        kind === "punctuation" ? mode === "sound" ? "SIGNE DE PONCTUATION" : "SON PHONÉTIQUE" :
        kind === "accentuation" ? mode === "sound" ? "SIGNE D’ACCENTUATION" : "SON PHONÉTIQUE" :
        mode === "sound" ? "VOYELLE KHMÈRE" : "SON PHONÉTIQUE";
      prompt.textContent = kind === "number" ? String(question.value) : mode === "sound" ? question.letter : question.transliteration;
      if (kind === "accentuation" || kind === "vowel" || kind === "independent") {
        prompt.lang = mode === "sound" ? "km" : "fr";
      } else {
        prompt.removeAttribute("lang");
      }
      const feedback = page.querySelector("[data-extra-feedback]");
      feedback.className = "quiz-feedback";
      feedback.textContent = kind !== "number" && mode === "letter" && equivalents(question).length > 1
        ? "Plusieurs voyelles ont ce son : choisis l’une d’elles."
        : mode === "trace" ? "Trace la réponse, puis révèle-la." : "Choisis la bonne réponse.";
      page.querySelector("[data-extra-next]").disabled = true;
      if (!seen.has(question.id)) { seen.add(question.id); persist(); }
      if (mode === "trace") {
        context.clearRect(0, 0, canvas.width, canvas.height);
        page.querySelector("[data-extra-target]").hidden = true;
        page.querySelector("[data-extra-assessment]").hidden = true;
        page.querySelector("[data-extra-drawn-choices]").replaceChildren();
        page.querySelector("[data-extra-correct]").hidden = false;
        page.querySelector("[data-extra-reveal]").hidden = false;
        page.querySelector("[data-extra-reveal]").disabled = true;
        page.querySelector("[data-extra-clear]").disabled = true;
        return;
      }
      const grid = page.querySelector("[data-extra-answers]");
      grid.replaceChildren();
      let options;
      if (large && question.value >= 100) {
        const digitCount = String(question.value).length;
        const min = 10 ** (digitCount - 1);
        const max = 10 ** digitCount - 1;
        const used = new Set([question.value]);
        const distractors = [];
        while (distractors.length < 9) {
          const value = randomUnusedNumber(min, max, used);
          used.add(value);
          distractors.push(createLargeNumberItem(value));
        }
        options = shuffleConsonants([question, ...distractors]);
      } else if (kind === "number") {
        const digits = String(question.value);
        const repeatedDigits = digits.length === 2 && digits[0] === digits[1];
        const distractors = items.filter((item) => item.id !== question.id &&
          String(item.value).length === digits.length && (!repeatedDigits || item.value % 11 === 0));
        if (repeatedDigits) distractors.push({ id: "00", value: 0, letter: khmerDigits[0].digit.repeat(2) });
        options = shuffleConsonants([question, ...shuffleConsonants(distractors).slice(0, 9)]);
      } else if (mode === "sound") {
        options = [...new Set(selectedItems().map((item) => item.transliteration))].map((sound) => ({ value: sound, label: sound }));
        options = shuffleConsonants(options);
      } else {
        options = shuffleConsonants(selectedItems());
      }
      options.forEach((option) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-option digit-quiz-option";
        button.dataset.value = mode === "sound" ? option.value : option.id;
        const label = document.createElement("span");
        label.className = mode === "sound" ? "consonant-transliteration" : "digit-quiz-glyph";
        label.textContent = mode === "sound" ? option.label : option.letter;
        button.append(label);
        if (mode !== "sound" && (kind === "accentuation" || kind === "vowel" || kind === "independent")) button.lang = "km";
        if (mode === "sound") button.lang = "fr";
        grid.append(button);
      });
    }
    function start(modeName = "unseen") {
      if (advanceTimer !== null) {
        window.clearTimeout(advanceTimer);
        advanceTimer = null;
      }
      advancePending = false;
      if (hasNumberFilters && modeName !== "configured") {
        page.querySelector("[data-extra-session]").hidden = true;
        page.querySelector("[data-extra-results]").hidden = true;
        page.querySelector("[data-extra-filters]").hidden = false;
        page.querySelector("[data-extra-filter-error]").hidden = true;
        page.querySelector("[data-extra-round]").textContent = "0 / 15";
        return;
      }
      if (large) {
        const ranges = hasNumberFilters
          ? largeNumberRanges.filter(({ id: rangeId }) => page.querySelector(`[data-extra-filters] input[value="${rangeId}"]`).checked)
          : largeNumberRanges;
        if (ranges.length === 0) {
          page.querySelector("[data-extra-filter-error]").hidden = false;
          return;
        }
        if (hasNumberFilters) {
          page.querySelector("[data-extra-filter-error]").hidden = true;
          page.querySelector("[data-extra-filters]").hidden = true;
        }
        questions = modeName === "replay"
          ? previous.map((itemId) => createLargeNumberItem(Number(itemId)))
          : generateLargeNumberQuestions(ranges, hasNumberFilters ? 15 : extraQuizRoundSize);
      } else {
        const pool = selectedItems();
        if (modeName === "replay") questions = previous.map((itemId) => pool.find((item) => item.id === itemId)).filter(Boolean);
        else if (modeName === "random") questions = shuffleConsonants(pool).slice(0, extraQuizRoundSize);
        else questions = shuffleConsonants(pool.filter((item) => !found.has(item.id) || missed.has(item.id))).slice(0, extraQuizRoundSize);
      }
      index = 0;
      correctCount = 0;
      page.querySelector("[data-extra-session]").hidden = questions.length === 0;
      page.querySelector("[data-extra-results]").hidden = questions.length > 0;
      if (questions.length) showQuestion();
      else {
        page.querySelector("[data-extra-results-heading]").textContent = kind === "vowel"
          ? "Toutes les voyelles de cette série ont été trouvées. Change de série ou lance une série aléatoire."
          : "Tous les éléments ont été trouvés. Lance une série aléatoire ou rejoue la précédente.";
        page.querySelector("[data-extra-score]").textContent = "0 / 0";
      }
      updateContinuationOptions();
    }
    function updateContinuationOptions() {
      if (large) {
        page.querySelector("[data-extra-new]").disabled = false;
        page.querySelector("[data-extra-replay]").disabled = previous.length === 0;
        return;
      }
      const pool = selectedItems();
      page.querySelector("[data-extra-new]").disabled = !pool.some((item) => !found.has(item.id) || missed.has(item.id));
      page.querySelector("[data-extra-replay]").disabled = !previous.some((itemId) => pool.some((item) => item.id === itemId));
    }
    function answer(isCorrect, foundId = questions[index].id) {
      if (answered) return;
      answered = true;
      const question = questions[index];
      const wasComplete = kind === "number" && correctAnswers === progressTarget;
      if (isCorrect) {
        correctCount += 1;
        if (kind === "number") correctAnswers = Math.min(progressTarget, correctAnswers + 1);
        found.add(foundId);
        missed.delete(foundId);
      } else {
        missed.add(question.id);
      }
      persist();
      if (isCorrect && (kind === "number" ? !wasComplete && correctAnswers === progressTarget : found.size === items.length)) {
        recordQuizCompletion(id);
      }
      const feedback = page.querySelector("[data-extra-feedback]");
      feedback.className = `quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
      feedback.textContent = isCorrect ? "Bien joué !" : `À revoir. Réponse : ${mode === "sound" ? question.transliteration : question.letter}.`;
      page.querySelector("[data-extra-next]").disabled = false;
      if (mode === "trace") {
        page.querySelector("[data-extra-assessment]").hidden = true;
        advanceTimer = window.setTimeout(() => {
          advanceTimer = null;
          if (studyTimePausedForSync) advancePending = true;
          else advance();
        }, 700);
      }
    }
    function advance() {
      if (!answered || page.querySelector("[data-extra-session]").hidden) return;
      if (index + 1 < questions.length) { index += 1; showQuestion(); return; }
      previous = questions.map((question) => question.id);
      persist();
      page.querySelector("[data-extra-session]").hidden = true;
      page.querySelector("[data-extra-results]").hidden = false;
      page.querySelector("[data-extra-results-heading]").textContent = "Fin de la série.";
      page.querySelector("[data-extra-score]").textContent = `${correctCount} / ${questions.length}`;
      if (hasNumberFilters) page.querySelector("[data-extra-filters]").hidden = false;
      updateContinuationOptions();
      recordCompletedQuizRound(id, correctCount, questions.length);
    }
    if (mode !== "trace") {
      page.querySelector("[data-extra-answers]").addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button || answered) return;
        const question = questions[index];
        const isCorrect = mode === "sound" ? button.dataset.value === question.transliteration :
          kind === "number" ? button.dataset.value === question.id :
          equivalents(question).some((item) => item.id === button.dataset.value);
        page.querySelectorAll("[data-extra-answers] button").forEach((option) => {
          option.disabled = true;
          const correct = mode === "sound" ? option.dataset.value === question.transliteration :
            kind === "number" ? option.dataset.value === question.id :
            equivalents(question).some((item) => item.id === option.dataset.value);
          if (correct) option.classList.add("is-correct");
        });
        if (!isCorrect) button.classList.add("is-wrong");
        answer(isCorrect, isCorrect && mode === "letter" && kind !== "number" ? button.dataset.value : question.id);
      });
    } else {
      const clear = () => {
        const capturedPointerId = drawingPointerId;
        drawing = false;
        drawingPointerId = null;
        currentStroke = null;
        if (capturedPointerId !== null && canvas.hasPointerCapture(capturedPointerId)) {
          canvas.releasePointerCapture(capturedPointerId);
        }
        strokes.length = 0;
        undoneStrokes.length = 0;
        page.querySelector("[data-extra-undo]").disabled = true;
        page.querySelector("[data-extra-redo]").disabled = true;
        context.clearRect(0, 0, canvas.width, canvas.height);
        hasStroke = false;
        page.querySelector("[data-extra-clear]").disabled = true;
        page.querySelector("[data-extra-reveal]").disabled = true;
      };
      canvas.addEventListener("pointerdown", (event) => {
        if (answered || revealed || drawing) return;
        event.preventDefault();
        canvas.setPointerCapture(event.pointerId);
        const bounds = canvas.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
        const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
        context.beginPath();
        context.moveTo(x, y);
        drawingPointerId = event.pointerId;
        currentStroke = [x, y];
        strokes.push(currentStroke);
        undoneStrokes.length = 0;
        page.querySelector("[data-extra-undo]").disabled = true;
        page.querySelector("[data-extra-redo]").disabled = true;
        drawing = true;
        hasStroke = true;
        page.querySelector("[data-extra-clear]").disabled = false;
        page.querySelector("[data-extra-reveal]").disabled = hasNumberFilters;
      });
      canvas.addEventListener("pointermove", (event) => {
        if (!drawing || event.pointerId !== drawingPointerId) return;
        const bounds = canvas.getBoundingClientRect();
        const x = (event.clientX - bounds.left) * canvas.width / bounds.width;
        const y = (event.clientY - bounds.top) * canvas.height / bounds.height;
        if (currentStroke) currentStroke.push(x, y);
        context.lineTo(x, y);
        context.stroke();
      });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => canvas.addEventListener(eventName, (event) => {
        if (event.pointerId !== drawingPointerId) return;
        drawing = false;
        drawingPointerId = null;
        currentStroke = null;
        page.querySelector("[data-extra-undo]").disabled = !hasStroke;
        page.querySelector("[data-extra-redo]").disabled = undoneStrokes.length === 0;
        if (hasNumberFilters) {
          page.querySelector("[data-extra-reveal]").disabled = !hasStroke;
        }
      }));
      page.querySelector("[data-extra-clear]").addEventListener("click", clear);
      const redraw = () => {
        redrawCanvasStrokes(canvas, context, strokes);
        hasStroke = strokes.length > 0;
        page.querySelector("[data-extra-undo]").disabled = drawing || revealed || answered || !hasStroke;
        page.querySelector("[data-extra-redo]").disabled = drawing || revealed || answered || undoneStrokes.length === 0;
        page.querySelector("[data-extra-clear]").disabled = !hasStroke;
        page.querySelector("[data-extra-reveal]").disabled = !hasStroke;
      };
      page.querySelector("[data-extra-undo]").addEventListener("click", () => {
        if (drawing || revealed || answered || strokes.length === 0) return;
        undoneStrokes.push(strokes.pop());
        redraw();
      });
      page.querySelector("[data-extra-redo]").addEventListener("click", () => {
        if (drawing || revealed || answered || undoneStrokes.length === 0) return;
        strokes.push(undoneStrokes.pop());
        redraw();
      });
      page.querySelector("[data-extra-reveal]").addEventListener("click", () => {
        if (!hasStroke || revealed || answered) return;
        revealed = true;
        const question = questions[index];
        const target = page.querySelector("[data-extra-target]");
        const possibleAnswers = kind === "number" ? [question] : equivalents(question);
        target.textContent = possibleAnswers.map((item) => item.letter).join(" / ");
        target.hidden = false;
        page.querySelector("[data-extra-reveal]").hidden = true;
        page.querySelector("[data-extra-clear]").disabled = true;
        page.querySelector("[data-extra-undo]").disabled = true;
        page.querySelector("[data-extra-redo]").disabled = true;
        page.querySelector("[data-extra-assessment]").hidden = false;
        if (possibleAnswers.length > 1) {
          page.querySelector("[data-extra-correct]").hidden = true;
          const choices = page.querySelector("[data-extra-drawn-choices]");
          possibleAnswers.forEach((item) => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "quiz-next-button";
            button.textContent = `J’ai tracé ${item.letter}`;
            button.addEventListener("click", () => answer(true, item.id));
            choices.append(button);
          });
          page.querySelector("[data-extra-feedback]").textContent =
            "Plusieurs voyelles ont ce son. Indique celle que tu as tracée.";
        } else {
          page.querySelector("[data-extra-feedback]").textContent = "Ton tracé correspond-il à la réponse affichée ?";
        }
      });
      page.querySelector("[data-extra-correct]").addEventListener("click", () => { if (revealed) answer(true); });
      page.querySelector("[data-extra-incorrect]").addEventListener("click", () => { if (revealed) answer(false); });
    }
    page.querySelector("[data-extra-next]").addEventListener("click", advance);
    window.addEventListener("khmer-tab-resumed", () => {
      if (!advancePending) return;
      advancePending = false;
      advance();
    });
    if (mode === "trace") page.querySelector("[data-extra-next]").hidden = true;
    page.querySelector("[data-extra-new]").addEventListener("click", () => start("unseen"));
    page.querySelector("[data-extra-random]").addEventListener("click", () => start("random"));
    page.querySelector("[data-extra-replay]").addEventListener("click", () => start("replay"));
    page.querySelectorAll('input[type="radio"]').forEach((input) => input.addEventListener("change", () => start("unseen")));
    if (hasNumberFilters) {
      page.querySelector("[data-extra-filter-next]").addEventListener("click", () => start("configured"));
      page.querySelectorAll("[data-extra-filters] input").forEach((input) => input.addEventListener("change", () => {
        page.querySelector("[data-extra-filter-error]").hidden = true;
      }));
    }
    row.querySelector("[data-extra-reset]").addEventListener("click", () => {
      if (!window.confirm("Réinitialiser la progression de ce quiz ?")) return;
      found.clear(); seen.clear(); missed.clear(); previous = []; correctAnswers = 0;
      try { progressStorage.removeItem(storageKey); notice.hidden = true; }
      catch { showStorageNotice("La progression n’a pas pu être effacée de cet appareil.", notice); }
      clearQuizCompletionDate(id);
      updateProgress();
      updateOverviewModuleStats();
    });
    updateProgress();
    return {
      id, kind, storageKey, start, progress: () => (kind === "number" ? correctAnswers : found.size) / progressTarget, updateProgress,
      reload: () => {
        const state = loadState();
        [[found, state.found], [seen, state.seen], [missed, state.missed]].forEach(([set, values]) => {
          set.clear();
          values.forEach((item) => set.add(item));
        });
        previous = state.previous;
        correctAnswers = kind === "number"
          ? (state.correctAnswers === undefined ? Math.min(found.size, numberQuizProgressTarget) : state.correctAnswers)
          : 0;
      },
      clear: () => {
        if (advanceTimer !== null) window.clearTimeout(advanceTimer);
        advanceTimer = null;
        advancePending = false;
        found.clear(); seen.clear(); missed.clear(); previous = []; correctAnswers = 0;
      },
    };
  });
}
