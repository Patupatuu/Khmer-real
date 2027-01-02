const progressStorage = window.khmerProgressStorage || window.localStorage;

const vocabularyQuizDefinitions = [
  { id: "fiche-vocabulaire-quiz-essentiels", prefix: "vocabulary-quiz-essentiels", number: "02",
    title: "Les indispensables", source: "fiche-vocabulaire-1", storageKey: "khmer-vocabulaire-indispensables-quiz-v1" },
  { id: "fiche-vocabulaire-quiz-alphabet", prefix: "vocabulary-quiz-alphabet", number: "04",
    title: "Les mots de l’alphabet", source: "fiche-vocabulaire-9", storageKey: "khmer-vocabulaire-alphabet-quiz-v1" },
];

const vocabularyQuizTemplate = document.querySelector("#page-fiche-vocabulaire-quiz");
vocabularyQuizDefinitions.forEach(({ id, prefix, number, title }) => {
  const page = vocabularyQuizTemplate.cloneNode(true);
  page.id = `page-${id}`;
  page.dataset.view = id;
  page.querySelectorAll("[id], [name], [aria-labelledby]").forEach((element) => {
    ["id", "name", "aria-labelledby"].forEach((attribute) => {
      if (element.hasAttribute(attribute)) {
        element.setAttribute(attribute, element.getAttribute(attribute).replace("vocabulary-quiz", prefix));
      }
    });
  });
  page.querySelector(".lesson-index").textContent = `FICHE ${number}`;
  page.querySelector("h1 span").textContent = title;
  page.querySelector(".lesson-intro").textContent =
    `Traduis les mots de la fiche « ${title} ». Chaque série comporte 10 questions et 10 réponses possibles.`;
  vocabularyQuizTemplate.before(page);
});

function redrawCanvasStrokes(canvas, context, strokes) {
  context.clearRect(0, 0, canvas.width, canvas.height);
  strokes.forEach((stroke) => {
    context.beginPath();
    context.moveTo(stroke[0], stroke[1]);
    for (let point = 2; point < stroke.length; point += 2) {
      context.lineTo(stroke[point], stroke[point + 1]);
      context.stroke();
    }
  });
}

mountExtraQuizMarkup();
document.querySelectorAll(".theory-sheet, .quiz-sheet").forEach((page) => {
  const backLink = page.querySelector(".back-link[data-page]");
  const topBackLink = backLink.cloneNode(true);
  topBackLink.classList.add("top-back-link");
  page.prepend(topBackLink);
});
document.querySelectorAll(".theory-sheet[data-view^='fiche-vocabulaire-'], .theory-sheet[data-view^='fiche-phrases-']").forEach((page) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiz-secondary-button sheet-pronunciation-toggle";
  button.textContent = "Masquer les prononciations";
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    const hidden = page.classList.toggle("pronunciations-hidden");
    button.textContent = hidden ? "Afficher les prononciations" : "Masquer les prononciations";
    button.setAttribute("aria-pressed", String(hidden));
  });
  page.querySelector("h1").insertAdjacentElement("afterend", button);
});
const navigationLinks = document.querySelectorAll("[data-page]");
const pageViews = document.querySelectorAll("[data-view]");
const breadcrumbCurrent = document.querySelector("#breadcrumb-current");
const localFileStorageWarning = document.querySelector("#local-file-storage-warning");
if (localFileStorageWarning) localFileStorageWarning.hidden = window.location.protocol !== "file:";

document.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" || event.repeat || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!(event.target instanceof Element)) return;
  if (event.target.closest("input, textarea, select, a, [contenteditable]:not([contenteditable='false'])")) return;

  const focusedButton = event.target.closest("button");
  if (focusedButton && !focusedButton.matches(".quiz-option:disabled")) return;

  const activeQuizPage = document.querySelector(".quiz-sheet:not([hidden])");
  if (!activeQuizPage) return;
  const drawingValidationButton = [...activeQuizPage.querySelectorAll("[data-drawing-validation]:not(:disabled)")]
    .find((button) => !button.closest("[hidden]"));
  if (drawingValidationButton) {
    event.preventDefault();
    drawingValidationButton.click();
    return;
  }

  const nextButton = activeQuizPage.querySelector("[data-advance-question]:not(:disabled)");
  if (!nextButton || nextButton.closest("[hidden]")) return;

  event.preventDefault();
  nextButton.click();
});

const pageNames = {
  accueil: "Vue d’ensemble",
  alphabet: "Alphabet",
  signe: "Signe",
  "fiche-signe-1": "Fiche 01 — Signe",
  "fiche-signe-2": "Fiche 04 — Signe",
  "fiche-signe-3": "Fiche 07 — Ä’sada",
  "fiche-signe-4": "Fiche 08 — Sagna thiëung kaêk",
  "fiche-signe-5": "Fiche 09 — Trreye sap",
  "fiche-signe-6": "Fiche 10 — Rro’bate",
  "fiche-signe-7": "Fiche 11 — Rrèr mouk",
  "fiche-signe-8": "Fiche 12 — Saing’yo",
  "fiche-signe-9": "Fiche 13 — Thmègne Kandol",
  "fiche-signe-10": "Fiche 14 — Bantà",
  "fiche-signe-11": "Fiche 15 — Pä’dè’sète",
  "fiche-signe-12": "Fiche 16 — Tiot pi",
  "fiche-alphabet-1": "Fiche 01 — Alphabet",
  "fiche-alphabet-2": "Fiche 02 — Alphabet",
  "fiche-alphabet-3": "Quiz - Devine la lettre",
  "fiche-alphabet-4": "Quiz - Devine le son",
  "fiche-alphabet-5": "Quiz - Tracer les consonnes",
  "fiche-alphabet-6": "Fiche 06 — Voyelles",
  "fiche-alphabet-7": "Fiche 10 — Voyelles complètes / indépendantes",
  "fiche-alphabet-8": "Quiz personnalisé — Alphabet",
  chiffres: "Chiffres",
  "fiche-chiffres-1": "Fiche 01 — Chiffres",
  "fiche-chiffres-2": "Fiche 02 — Chiffres",
  "fiche-chiffres-3": "Fiche 05 — Chiffres",
  "fiche-chiffres-4": "Fiche 08 — Chiffres",
  "fiche-chiffres-5": "Quiz - Devine le chiffre",
  "fiche-chiffres-6": "Quiz - Trace le chiffre",
  vocabulaire: "Vocabulaire",
  "fiche-vocabulaire-1": "Fiche 01 — Vocabulaire",
  "fiche-vocabulaire-quiz-essentiels": "Quiz - Les indispensables",
  "fiche-vocabulaire-9": "Fiche 03 — Vocabulaire",
  "fiche-vocabulaire-quiz-alphabet": "Quiz - Les mots de l’alphabet",
  "fiche-vocabulaire-11": "Fiche 05 — Vocabulaire",
  "fiche-vocabulaire-10": "Fiche 06 — Vocabulaire",
  "fiche-vocabulaire-quiz": "Quiz - Géographie, pays et villes",
  "fiche-vocabulaire-trace": "Quiz - Tracer les mots",
  "fiche-vocabulaire-2": "Fiche 09 — Vocabulaire",
  "fiche-vocabulaire-3": "Fiche 10 — Vocabulaire",
  "fiche-vocabulaire-4": "Fiche 11 — Vocabulaire",
  "fiche-vocabulaire-5": "Fiche 12 — Vocabulaire",
  "fiche-vocabulaire-6": "Fiche 13 — Vocabulaire",
  "fiche-vocabulaire-7": "Fiche 14 — Vocabulaire",
  "fiche-vocabulaire-8": "Fiche 15 — Vocabulaire",
  phrases: "Phrases",
  "fiche-phrases-1": "Fiche 01 — Phrases",
  progression: "Ma progression",
  "progression-details": "Détail du temps par fiche",
};
extraQuizDefinitions.forEach(({ id, number, title }) => { pageNames[id] = `Fiche ${number} — ${title}`; });

let khmerSpeechRequest = 0;
let activeKhmerSpeechStatus = null;
let activeKhmerAudio = null;
let activeKhmerAudioUrl = null;

function stopKhmerSpeech() {
  khmerSpeechRequest += 1;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  if (activeKhmerAudio) {
    activeKhmerAudio.pause();
    activeKhmerAudio = null;
  }
  if (activeKhmerAudioUrl) {
    URL.revokeObjectURL(activeKhmerAudioUrl);
    activeKhmerAudioUrl = null;
  }
  document.querySelectorAll(".khmer-audio-button.is-speaking, .khmer-number-card.is-speaking, .independent-vowel-card.is-speaking").forEach((control) => {
    control.classList.remove("is-speaking");
  });
  if (activeKhmerSpeechStatus) activeKhmerSpeechStatus.textContent = "";
  activeKhmerSpeechStatus = null;
}

async function playKhmerRecording(source, text, control) {
  stopKhmerSpeech();
  const requestId = khmerSpeechRequest;
  const status = getKhmerSpeechStatus(control);
  activeKhmerSpeechStatus = status;
  status.textContent = `Chargement de ${text}.`;
  let audioSource = source;
  if (window.location.protocol === "file:") {
    try {
      const response = await fetch(source);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const blob = await response.blob();
      if (requestId !== khmerSpeechRequest) return;
      activeKhmerAudioUrl = URL.createObjectURL(blob);
      audioSource = activeKhmerAudioUrl;
    } catch (error) {
      console.warn("Chargement local de l’enregistrement impossible ; essai de lecture directe.", error);
    }
  }
  if (requestId !== khmerSpeechRequest) return;
  const audio = new Audio(audioSource);
  activeKhmerAudio = audio;
  const releaseAudio = () => {
    activeKhmerAudio = null;
    if (activeKhmerAudioUrl) {
      URL.revokeObjectURL(activeKhmerAudioUrl);
      activeKhmerAudioUrl = null;
    }
    control.classList.remove("is-speaking");
  };
  const fail = () => {
    if (requestId !== khmerSpeechRequest || activeKhmerAudio !== audio) return;
    releaseAudio();
    status.textContent = "La lecture de l’enregistrement n’a pas pu être effectuée.";
  };
  audio.onended = () => {
    if (requestId !== khmerSpeechRequest || activeKhmerAudio !== audio) return;
    releaseAudio();
    status.textContent = "Lecture terminée.";
  };
  audio.onerror = fail;
  control.classList.add("is-speaking");
  status.textContent = `Lecture de ${text}.`;
  try {
    await audio.play();
  } catch {
    fail();
  }
}

function getKhmerSpeechStatus(control) {
  const page = control.closest(".page-view");
  let status = page.querySelector(".number-audio-status");
  if (!status) {
    status = document.createElement("p");
    status.className = "number-audio-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    page.querySelector("h1").after(status);
  }
  status.classList.add("khmer-speech-status");
  return status;
}

function findLocalKhmerVoice(synthesis) {
  return synthesis.getVoices().find((voice) =>
    voice.localService && voice.lang.toLowerCase().startsWith("km"));
}

function waitForLocalKhmerVoice(synthesis) {
  const voice = findLocalKhmerVoice(synthesis);
  if (voice) return Promise.resolve(voice);

  return new Promise((resolve) => {
    const finish = () => {
      window.clearTimeout(timeout);
      synthesis.removeEventListener("voiceschanged", onVoicesChanged);
      resolve(findLocalKhmerVoice(synthesis));
    };
    const onVoicesChanged = () => {
      if (findLocalKhmerVoice(synthesis)) finish();
    };
    const timeout = window.setTimeout(finish, 1000);
    synthesis.addEventListener("voiceschanged", onVoicesChanged);
    onVoicesChanged();
  });
}

async function speakKhmer(text, control) {
  stopKhmerSpeech();
  const requestId = khmerSpeechRequest;
  const status = getKhmerSpeechStatus(control);
  activeKhmerSpeechStatus = status;
  const synthesis = window.speechSynthesis;
  if (!synthesis || !window.SpeechSynthesisUtterance) {
    status.textContent = "La lecture audio n’est pas prise en charge par ce navigateur.";
    return;
  }

  status.textContent = "Recherche d’une voix khmère locale…";
  const voice = await waitForLocalKhmerVoice(synthesis);
  if (requestId !== khmerSpeechRequest) return;
  if (!voice) {
    status.textContent = "Aucune voix khmère locale n’est disponible. Si ton appareil le permet, installe-en une puis réessaie.";
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  control.classList.add("is-speaking");
  status.textContent = `Lecture de ${text}.`;
  utterance.onend = () => {
    if (requestId !== khmerSpeechRequest) return;
    control.classList.remove("is-speaking");
    status.textContent = "Lecture terminée.";
  };
  utterance.onerror = () => {
    if (requestId !== khmerSpeechRequest) return;
    control.classList.remove("is-speaking");
    status.textContent = "La lecture audio en khmer n’a pas pu être effectuée.";
  };
  try {
    synthesis.speak(utterance);
  } catch {
    control.classList.remove("is-speaking");
    status.textContent = "La lecture audio en khmer n’a pas pu être effectuée.";
  }
}

function createKhmerAudioButton(text, label) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "khmer-audio-button";
  button.dataset.speechText = text;
  button.setAttribute("aria-label", label);
  button.title = label;
  button.textContent = "🔊";
  return button;
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-speech-text]");
  if (!button) return;
  if (button.dataset.audioSource) {
    playKhmerRecording(button.dataset.audioSource, button.dataset.speechText, button);
  } else {
    speakKhmer(button.dataset.speechText, button);
  }
});

const consonantGroups = [
  {
    name: "Gutturales",
    consonants: [
      ["ក", "kâ:", "light"],
      ["ខ", "kʰâ:", "light"],
      ["គ", "kò:", "heavy"],
      ["ឃ", "kʰò:", "heavy"],
      ["ង", "nᶢò:", "heavy"],
    ],
  },
  {
    name: "Palatales",
    consonants: [
      ["ច", "tyâ:", "light"],
      ["ឆ", "tchʰâ:", "light"],
      ["ជ", "tyò:", "heavy"],
      ["ឈ", "tchʰò:", "heavy"],
      ["ញ", "ñò:", "heavy"],
    ],
  },
  {
    name: "Rétroflexes",
    consonants: [
      ["ដ", "dâ:", "light"],
      ["ឋ", "tʰâ:", "light"],
      ["ឌ", "dò:", "heavy"],
      ["ឍ", "tʰò:", "heavy"],
      ["ណ", "nâ:", "light"],
    ],
  },
  {
    name: "Dentales",
    consonants: [
      ["ត", "tâ:", "light"],
      ["ថ", "tʰâ:", "light"],
      ["ទ", "tò:", "heavy"],
      ["ធ", "tʰò:", "heavy"],
      ["ន", "nò:", "heavy"],
    ],
  },
  {
    name: "Labiales",
    consonants: [
      ["ប", "bâ:", "light"],
      ["ផ", "pʰâ:", "light"],
      ["ព", "pò:", "heavy"],
      ["ភ", "pʰò:", "heavy"],
      ["ម", "mò:", "heavy"],
    ],
  },
  {
    name: "Semi-voyelles",
    consonants: [
      ["យ", "yò:", "heavy"],
      ["រ", "rò:", "heavy"],
      ["ល", "lò:", "heavy"],
      ["វ", "vò:", "heavy"],
    ],
  },
  {
    name: "Divers",
    consonants: [
      ["ស", "sâ:", "light"],
      ["ហ", "Hâ:", "light"],
      ["ឡ", "lâ:", "light"],
      ["អ", "â:", "light"],
    ],
  },
];

const allConsonants = consonantGroups.flatMap((group) =>
  group.consonants.map(([letter, transliteration, series]) => ({
    letter,
    transliteration,
    series,
    group: group.name,
  })),
);

const alphabetVocabularyByLetter = new Map();
document.querySelectorAll("#page-fiche-vocabulaire-9 .alphabet-vocabulary-grid .vocabulary-card").forEach((entry) => {
  const letter = entry.querySelector(".step-number")?.textContent.trim();
  const label = entry.querySelector(".module-kicker")?.textContent.trim();
  const word = entry.querySelector(".vocabulary-khmer");
  const pronunciation = entry.querySelector(".vocabulary-pronunciation")?.textContent.trim();
  const image = entry.querySelector(".alphabet-vocabulary-image");

  if (!letter || !label || !word || !pronunciation || !image || !word.dataset.audioSource) {
    throw new Error("Une entrée de vocabulaire de l’alphabet est incomplète.");
  }
  if (alphabetVocabularyByLetter.has(letter)) {
    throw new Error(`Plusieurs mots de vocabulaire sont associés à la consonne ${letter}.`);
  }

  alphabetVocabularyByLetter.set(letter, {
    label,
    word: word.textContent.trim(),
    pronunciation,
    imageSource: image.getAttribute("src"),
    audioSource: word.dataset.audioSource,
  });
});

if (alphabetVocabularyByLetter.size !== allConsonants.length ||
    allConsonants.some(({ letter }) => !alphabetVocabularyByLetter.has(letter))) {
  throw new Error("Les mots de la fiche vocabulaire ne correspondent pas aux 33 consonnes.");
}

function formatConsonantWithSubscript(letter) {
  if (letter === "ឡ") return letter;
  return `${letter}្${letter}`;
}

function renderConsonantWithSubscript(element, letter) {
  const text = formatConsonantWithSubscript(letter);
  if (letter !== "ស") {
    element.textContent = text;
    return;
  }

  const wrapper = document.createElement("span");
  wrapper.className = "sa-subscript";
  const nativeGlyph = document.createElement("span");
  nativeGlyph.className = "sa-subscript-native";
  nativeGlyph.textContent = text;
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 305 312");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", "M159 250 C163 242 170 239 178 241 C189 242 192 249 192 258 L192 277 C192 286 198 290 210 290 H235");
  svg.append(path);
  wrapper.append(nativeGlyph, svg);
  element.replaceChildren(wrapper);
}

function formatTransliteration(consonant) {
  const sameSound = allConsonants.filter(({ transliteration }) => transliteration === consonant.transliteration);
  if (sameSound.length < 2) return consonant.transliteration;

  const soundNumber = sameSound.findIndex(({ letter }) => letter === consonant.letter) + 1;
  return `${consonant.transliteration} ${soundNumber}`;
}

function populateConsonantGrid(container, { interactive = false, showTranscriptions = false, optionMode = "letter" } = {}) {
  if (!container) return;
  const hasVocabularyFlipCards = container === consonantGrid;

  consonantGroups.forEach((group) => {
    const groupElement = document.createElement("section");
    groupElement.className = "consonant-group";

    const heading = document.createElement("h2");
    heading.className = "consonant-group-title";
    heading.textContent = group.name;
    groupElement.append(heading);

    const cards = document.createElement("div");
    cards.className = "consonant-cards";

    group.consonants.forEach(([letter, transliteration, series]) => {
      const card = document.createElement(interactive ? "button" : "article");
      card.className = `consonant-card is-${series}`;
      card.dataset.series = series;
      let face = card;
      let flipInner = null;
      if (hasVocabularyFlipCards) {
        const vocabulary = alphabetVocabularyByLetter.get(letter);
        if (!vocabulary) throw new Error(`Aucun mot de vocabulaire associé à la consonne ${letter}.`);

        card.classList.add("consonant-flip-card");
        flipInner = document.createElement("div");
        flipInner.className = "consonant-flip-inner";
        face = document.createElement("div");
        face.className = "consonant-card-face consonant-card-front";
        face.dataset.face = "front";
        face.setAttribute("aria-hidden", "false");
        flipInner.append(face);
        card.append(flipInner);
      }
      if (interactive) {
        card.type = "button";
        card.classList.add("quiz-option");
        card.dataset.consonant = letter;
        card.setAttribute("aria-label", optionMode === "sound"
          ? `Son phonétique ${formatTransliteration({ letter, transliteration })}`
          : `Consonne khmère ${letter}`);
        card.setAttribute("aria-pressed", "false");
      } else {
        const label = hasVocabularyFlipCards
          ? letter
          : letter === "ឡ"
          ? `${letter}, avec représentation personnalisée de sa sous-consonne`
          : `${letter}, sous-consonne ${letter}`;
        card.dataset.phoneticHiddenLabel = label;
        card.dataset.phoneticLabel = `${label}, ${transliteration}`;
        card.setAttribute("aria-label", card.dataset.phoneticLabel);
      }

      if (interactive && optionMode === "sound") {
        card.classList.add("quiz-sound-option");
        const reading = document.createElement("span");
        reading.className = "consonant-transliteration";
        reading.textContent = formatTransliteration({ letter, transliteration });
        face.append(reading);
      } else {
        const khmerLetter = document.createElement("span");
        khmerLetter.className = "consonant-letter consonant-letter-with-sub";
        if (letter === "ឡ") khmerLetter.classList.add("has-custom-la-subscript");
        khmerLetter.lang = "km";
        renderConsonantWithSubscript(khmerLetter, letter);
        face.append(khmerLetter);
      }

      if (!interactive) {
        const baseConsonant = document.createElement("span");
        baseConsonant.className = "consonant-letter consonant-letter-base";
        baseConsonant.lang = "km";
        baseConsonant.textContent = letter;
        baseConsonant.hidden = true;
        face.append(baseConsonant);
      }

      if (showTranscriptions) {
        const reading = document.createElement("span");
        reading.className = "consonant-transliteration";
        reading.textContent = transliteration;
        face.append(reading);
      }

      if (hasVocabularyFlipCards) {
        const vocabulary = alphabetVocabularyByLetter.get(letter);
        const backFace = document.createElement("div");
        backFace.className = "consonant-card-face consonant-card-back";
        backFace.dataset.face = "back";
        backFace.id = `consonant-vocabulary-${allConsonants.findIndex((item) => item.letter === letter) + 1}`;
        backFace.setAttribute("aria-hidden", "true");

        const image = document.createElement("img");
        image.className = "consonant-vocabulary-image";
        image.src = vocabulary.imageSource;
        image.alt = `Illustration : ${vocabulary.label.toLowerCase()}`;
        image.loading = "lazy";
        backFace.append(image);

        const wordLabel = document.createElement("span");
        wordLabel.className = "consonant-vocabulary-label";
        wordLabel.textContent = vocabulary.label;
        backFace.append(wordLabel);

        const word = document.createElement("span");
        word.className = "consonant-vocabulary-word";
        word.lang = "km";
        word.textContent = vocabulary.word;
        backFace.append(word);

        const pronunciation = document.createElement("span");
        pronunciation.className = "consonant-vocabulary-pronunciation";
        pronunciation.textContent = vocabulary.pronunciation;
        backFace.append(pronunciation);
        flipInner.append(backFace);

        const flipButton = document.createElement("button");
        flipButton.type = "button";
        flipButton.className = "consonant-flip-toggle";
        flipButton.dataset.consonantFlip = "";
        flipButton.setAttribute("aria-controls", backFace.id);
        flipButton.setAttribute("aria-expanded", "false");
        flipButton.setAttribute("aria-label", `Afficher le mot associé à la consonne ${letter}`);
        card.append(flipButton);

        const audioButton = createKhmerAudioButton(vocabulary.word, `Écouter ${vocabulary.word} (${vocabulary.pronunciation})`);
        audioButton.classList.add("consonant-card-audio");
        audioButton.dataset.audioSource = vocabulary.audioSource;
        audioButton.hidden = true;
        card.append(audioButton);
      }
      cards.append(card);
    });

    groupElement.append(cards);
    container.append(groupElement);
  });
}

const consonantGrid = document.querySelector("#consonant-grid");
populateConsonantGrid(consonantGrid, { showTranscriptions: true });
const quizAnswerGrid = document.querySelector("#quiz-answer-grid");
populateConsonantGrid(quizAnswerGrid, { interactive: true });
const reverseQuizAnswerGrid = document.querySelector("#reverse-quiz-answer-grid");
populateConsonantGrid(reverseQuizAnswerGrid, { interactive: true, optionMode: "sound" });

consonantGrid.addEventListener("click", (event) => {
  const flipButton = event.target.closest("[data-consonant-flip]");
  if (!flipButton) return;

  const card = flipButton.closest(".consonant-flip-card");
  const isFlipped = card.classList.toggle("is-flipped");
  const letter = card.querySelector(".consonant-card-front .consonant-letter-base").textContent;
  const word = card.querySelector(".consonant-vocabulary-word").textContent;
  flipButton.setAttribute("aria-expanded", String(isFlipped));
  flipButton.setAttribute("aria-label", isFlipped
    ? `Afficher la consonne ${letter}`
    : `Afficher le mot ${word} associé à la consonne ${letter}`);
  card.querySelectorAll(".consonant-card-face").forEach((face) => {
    face.setAttribute("aria-hidden", String(face.dataset.face !== (isFlipped ? "back" : "front")));
  });
  card.querySelector(".consonant-card-audio").hidden = !isFlipped;
});

const vowelSigns = [
  "◌ា", "◌ិ", "◌ី", "◌ឹ", "◌ឺ",
  "◌ុ", "◌ូ", "◌ួ", "◌ើ", "◌ឿ",
  "◌ៀ", "◌េ", "◌ែ", "◌ៃ", "◌ោ",
  "◌ៅ", "◌ុំ", "◌ំ", "◌ាំ", "◌ះ",
  "◌ិះ", "ុះ", "◌េះ", "◌ោះ", "ឹះ",
];

const vowelTranscriptions = {
  light: [
    "a:", "eᴷ", "èy", "œᴷ", "œ:",
    "òᴷ", "ô:", "ou:œ", "a:œ", "u:œ",
    "i:œ", "é:", "a:è", "ay", "a:ò",
    "aw", "òm", "âm", "am", "aH",
    "eH", "òH", "èH", "âH", "œH",
  ],
  heavy: [
    "i:œ", "iᴷ", "i:", "uᴷ", "u:",
    "ouᴷ", "ou:", "ou:œ", "eu:", "u:œ",
    "i:œ", "é:", "è:", "éy", "oû:",
    "euw", "oum", "oum", "ôam", "êœH",
    "iH", "ouH", "éH", "ou:œH", "uH",
  ],
};

const vowelGrid = document.querySelector("#vowel-grid");
const selectedVowelType = document.querySelector("#selected-vowel-type");

function setPhoneticVisibility(grid, isVisible) {
  grid.dataset.phonetics = isVisible ? "show" : "hide";
  grid.querySelectorAll("[data-phonetic-label]").forEach((card) => {
    card.querySelector(".consonant-transliteration, .vowel-transliteration").hidden = !isVisible;
    card.setAttribute("aria-label", isVisible ? card.dataset.phoneticLabel : card.dataset.phoneticHiddenLabel);
  });
}

function populateVowelGrid(series) {
  const transcriptions = vowelTranscriptions[series];
  if (!vowelGrid || !transcriptions) return;

  stopKhmerSpeech();
  const seriesLabel = series === "light" ? "Légère (â)" : "Lourde (ô)";
  vowelGrid.replaceChildren();
  vowelGrid.dataset.series = series;
  selectedVowelType.textContent = seriesLabel;

  vowelSigns.forEach((sign, index) => {
    const card = document.createElement("article");
    card.className = `vowel-card is-${series}`;
    card.dataset.phoneticLabel = `${sign}, ${transcriptions[index]}, série ${seriesLabel}`;
    card.dataset.phoneticHiddenLabel = `${sign}, série ${seriesLabel}`;

    const glyph = document.createElement("span");
    glyph.className = "vowel-glyph";
    glyph.lang = "km";
    glyph.textContent = sign;

    const reading = document.createElement("span");
    reading.className = "vowel-transliteration";
    reading.textContent = transcriptions[index];

    card.append(glyph, reading);
    vowelGrid.append(card);
  });

  setPhoneticVisibility(vowelGrid, vowelGrid.dataset.phonetics !== "hide");

  document.querySelectorAll("[data-vowel-filter]").forEach((button) => {
    const isSelected = button.dataset.vowelFilter === series;
    button.classList.toggle("is-selected", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));
  });
}

document.querySelectorAll("[data-vowel-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    populateVowelGrid(button.dataset.vowelFilter);
  });
});

populateVowelGrid("light");

document.querySelectorAll("[data-phonetic-grid]").forEach((group) => {
  const grid = document.getElementById(group.dataset.phoneticGrid);
  group.querySelectorAll("[data-phonetic-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      group.querySelectorAll("[data-phonetic-filter]").forEach((filterButton) => {
        const isSelected = filterButton === button;
        filterButton.classList.toggle("is-selected", isSelected);
        filterButton.setAttribute("aria-pressed", String(isSelected));
      });
      setPhoneticVisibility(grid, button.dataset.phoneticFilter === "show");
    });
  });
});

const independentVowels = [
  ["ឥ", "éᴷ", "IPA : ʔe"],
  ["ឦ", "èy", "IPA : ʔəj (long)"],
  ["ឧ", "ouᴷ", "IPA : ʔu"],
  ["ឩ", "ou:", "IPA : ʔuː"],
  ["ឪ", "œw", "IPA : ʔɨw"],
  ["ឫ", "ruᴷ", "IPA : ʔrɨ"],
  ["ឬ", "ru:", "IPA : ʔrɨː"],
  ["ឭ", "luᴷ", "IPA : ʔlɨ"],
  ["ឮ", "lu:", "IPA : ʔlɨː"],
  ["ឯ", "a:è", "IPA : ʔeː"],
  ["ឰ", "ay", "IPA : ʔaj"],
  ["ឱ", "a:ò", "IPA : ʔaːo"],
  ["ឲ", "a:ò", "IPA : ʔaːo"],
  ["ឳ", "aw", "IPA : ʔaw"],
];

const independentVowelExamples = new Map([
  ["ឥ", { word: "ឥឡូវនេះ", pronunciation: "éleuwni / éyeleuwni", meaning: "maintenant, à présent" }],
  ["ឦ", { word: "ឦសាន", pronunciation: "eyessane", meaning: "nord-est" }],
  ["ឧ", { word: "ឧទាហរណ៍", pronunciation: "Out'hôr", meaning: "exemple" }],
  ["ឩ", { pronunciation: "ou", meaning: "Forme ancienne, conservée dans des écrits anciens et peu utilisée aujourd’hui." }],
  ["ឪ", { word: "ឪពុក", pronunciation: "euwpok", meaning: "père" }],
  ["ឫ", { word: "ឫស្សី", pronunciation: "Rrru'sèye", meaning: "bambou" }],
  ["ឬ", { word: "ឬ", pronunciation: "Rru", meaning: "ou" }],
  ["ឭ", { word: "រំលឹក", pronunciation: "Rro'leuk", meaning: "se rappeler de vieux souvenirs" }],
  ["ឮ", { word: "ឮ", pronunciation: "Leu", meaning: "entendre" }],
  ["ឯ", { word: "ឯង", pronunciation: "èng", meaning: "soi-même ; toi-même" }],
  ["ឰ", { romanizedWord: "Ayedor", pronunciation: "Ayedor", meaning: "sur, dans ; pour le ciel ou les êtres" }],
  ["ឱ", { word: "ឱ្យ", pronunciation: "Aoye", meaning: "donner" }],
  ["ឲ", { word: "ឲ្យ", pronunciation: "Aoye", meaning: "donner (graphie moderne)" }],
  ["ឳ", { romanizedWord: "Krra'aew", pronunciation: "Krra'aew", meaning: "mélodieux" }],
]);

const independentVowelGrid = document.querySelector("#independent-vowel-grid");

function populateIndependentVowelGrid() {
  if (!independentVowelGrid) return;

  independentVowels.forEach(([letter, transcription, ipa], index) => {
    const example = independentVowelExamples.get(letter);
    if (!example) throw new Error(`Aucun exemple associé à la voyelle indépendante ${letter}.`);

    const card = document.createElement("article");
    card.className = "independent-vowel-card";
    card.dataset.ipa = ipa;
    card.dataset.hasExampleWord = String(Boolean(example.word || example.romanizedWord));
    card.setAttribute("aria-label", `Voyelle indépendante ${letter}`);

    const inner = document.createElement("div");
    inner.className = "independent-vowel-flip-inner";

    const front = document.createElement("div");
    front.className = "independent-vowel-face independent-vowel-front";
    front.dataset.face = "front";
    front.setAttribute("aria-hidden", "false");
    const glyph = document.createElement("span");
    glyph.className = "independent-vowel-glyph";
    glyph.lang = "km";
    glyph.textContent = letter;

    const reading = document.createElement("span");
    reading.className = "independent-vowel-transcription";
    reading.textContent = transcription;

    const frontAudio = createKhmerAudioButton(letter, `Écouter la voyelle indépendante ${index + 1}`);
    frontAudio.classList.add("independent-vowel-audio");
    frontAudio.dataset.face = "front";
    front.append(glyph, reading, frontAudio);

    const back = document.createElement("div");
    back.className = "independent-vowel-face independent-vowel-back";
    back.dataset.face = "back";
    back.id = `independent-vowel-example-${index + 1}`;
    back.setAttribute("aria-hidden", "true");

    if (card.dataset.hasExampleWord !== "true") {
      const exampleLabel = document.createElement("span");
      exampleLabel.className = "independent-vowel-example-label";
      exampleLabel.textContent = "FORME ANCIENNE";
      back.append(exampleLabel);
    }

    const exampleWord = document.createElement("span");
    exampleWord.className = "independent-vowel-example-word";
    if (example.word) {
      exampleWord.lang = "km";
      exampleWord.textContent = example.word;
    } else {
      exampleWord.lang = "km-Latn";
      exampleWord.textContent = example.romanizedWord || "—";
    }
    back.append(exampleWord);

    const examplePronunciation = document.createElement("span");
    examplePronunciation.className = "independent-vowel-example-pronunciation";
    examplePronunciation.textContent = example.pronunciation;
    back.append(examplePronunciation);

    const exampleMeaning = document.createElement("span");
    exampleMeaning.className = "independent-vowel-example-meaning";
    exampleMeaning.textContent = example.meaning;
    back.append(exampleMeaning);

    if (example.word) {
      const backAudio = createKhmerAudioButton(example.word, `Écouter ${example.word}, ${example.pronunciation}`);
      backAudio.classList.add("independent-vowel-audio");
      backAudio.dataset.face = "back";
      backAudio.hidden = true;
      back.append(backAudio);
    }

    inner.append(front, back);
    card.append(inner);

    const flipButton = document.createElement("button");
    flipButton.type = "button";
    flipButton.className = "independent-vowel-flip-toggle";
    flipButton.dataset.independentVowelFlip = "";
    flipButton.setAttribute("aria-controls", back.id);
    flipButton.setAttribute("aria-expanded", "false");
    flipButton.setAttribute("aria-label", card.dataset.hasExampleWord === "true"
      ? `Afficher un mot contenant la voyelle ${letter}`
      : `Afficher la note sur la voyelle ${letter}`);
    card.append(flipButton);

    independentVowelGrid.append(card);
  });
}

populateIndependentVowelGrid();

independentVowelGrid.addEventListener("click", (event) => {
  const flipButton = event.target.closest("[data-independent-vowel-flip]");
  if (!flipButton) return;

  const card = flipButton.closest(".independent-vowel-card");
  const isFlipped = card.classList.toggle("is-flipped");
  const letter = card.querySelector(".independent-vowel-glyph").textContent;
  flipButton.setAttribute("aria-expanded", String(isFlipped));
  flipButton.setAttribute("aria-label", isFlipped
    ? `Afficher la voyelle indépendante ${letter}`
    : card.dataset.hasExampleWord === "true"
      ? `Afficher un mot contenant la voyelle ${letter}`
      : `Afficher la note sur la voyelle ${letter}`);
  card.querySelectorAll(".independent-vowel-face").forEach((face) => {
    face.setAttribute("aria-hidden", String(face.dataset.face !== (isFlipped ? "back" : "front")));
  });
  card.querySelectorAll(".independent-vowel-audio").forEach((audioButton) => {
    audioButton.hidden = audioButton.dataset.face !== (isFlipped ? "back" : "front");
  });
});

document.querySelectorAll('[id^="page-fiche-vocabulaire-"] .vocabulary-card, #page-fiche-signe-1 .vocabulary-card').forEach((card) => {
  const word = card.querySelector(".vocabulary-khmer");
  if (!word) return;
  const text = word.textContent.trim().replace(/\s*\/\s*/g, ". ");
  const button = createKhmerAudioButton(text, `Écouter ${text}`);
  if (word.dataset.audioSource) button.dataset.audioSource = word.dataset.audioSource;
  word.parentElement.append(button);
});

document.querySelectorAll(".khmer-audio-term").forEach((term) => {
  const text = term.textContent.trim();
  const button = createKhmerAudioButton(text, `Écouter ${text}`);
  button.dataset.audioSource = term.dataset.audioSource;
  button.classList.add("khmer-inline-audio");
  term.after(button);
});

const khmerNumberSets = [
  {
    gridId: "khmer-digit-grid",
    statusId: "khmer-digit-audio-status",
    audioStartIndex: 18,
    numbers: [
      ["០", "សូន្យ", "so:n", 0],
      ["១", "មួយ", "mu:oy", 1],
      ["២", "ពីរ", "pi:", 2],
      ["៣", "បី", "bey", 3],
      ["៤", "បួន", "bou:en", 4],
      ["៥", "ប្រាំ", "pram", 5],
      ["៦", "ប្រាំមួយ", "pram mu:oy", 6],
      ["៧", "ប្រាំពីរ", "pram pi:", 7],
      ["៨", "ប្រាំបី", "pram bey", 8],
      ["៩", "ប្រាំបួន", "pram bou:en", 9],
    ],
  },
  {
    gridId: "khmer-tens-grid",
    statusId: "khmer-tens-audio-status",
    audioStartIndex: 28,
    numbers: [
      ["១០", "ដប់", "dop", 10],
      ["២០", "ម្ភៃ", "mop’hèy", 20],
      ["៣០", "សាមសិប", "sa:m-so:p", 30],
      ["៤០", "សែសិប", "sa:ë-sep", 40],
      ["៥០", "ហាសិប", "ha:sep", 50],
      ["៦០", "ហុកសិប", "hok-sep", 60],
      ["៧០", "ចិតសិប", "tyet-sep", 70],
      ["៨០", "ប៉ែតសិប", "pa:t-sep", 80],
      ["៩០", "កៅសិប", "kaw-sep", 90],
    ],
  },
  {
    gridId: "khmer-large-number-grid",
    statusId: "khmer-large-number-audio-status",
    audioStartIndex: 37,
    numbers: [
      ["១០០", "មួយរយ", "mu:oy ro:y", 100],
      ["១០០០", "មួយពាន់", "mu:oy poăn", 1000],
      ["១០០០០", "មួយម៉ឺន", "mu:oy moŭn", 10000],
      ["១០០០០០", "មួយសែន", "mu:oy saen", 100000],
      ["១០០០០០០", "មួយលាន", "mu:oy leăn", 1000000],
    ],
  },
];
function populateKhmerNumberCards({ gridId, statusId, audioStartIndex, numbers }) {
  const grid = document.querySelector(`#${gridId}`);
  const status = document.querySelector(`#${statusId}`);
  if (!grid || !status) return;

  numbers.forEach(([digit, spelling, transcription, value], index) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "khmer-number-card";
    card.dataset.khmerSpelling = spelling;
    card.dataset.audioSource = `audio/signes-chiffres/${String(audioStartIndex + index).padStart(2, "0")}.wav`;
    card.setAttribute("aria-label", `Écouter ${value} : ${spelling}, ${transcription}`);
    card.setAttribute("aria-pressed", "false");

    const glyph = document.createElement("span");
    glyph.className = "khmer-number-glyph";
    glyph.lang = "km";
    glyph.textContent = digit;

    const khmerName = document.createElement("span");
    khmerName.className = "khmer-number-spelling";
    khmerName.lang = "km";
    khmerName.textContent = spelling;

    const phonetic = document.createElement("span");
    phonetic.className = "khmer-number-transcription";
    phonetic.textContent = transcription;

    const arabicValue = document.createElement("span");
    arabicValue.className = "khmer-number-value";
    arabicValue.textContent = new Intl.NumberFormat("fr-FR").format(value).replace(/\u202f/g, " ");

    const audioIcon = document.createElement("span");
    audioIcon.className = "khmer-audio-icon";
    audioIcon.setAttribute("aria-hidden", "true");
    audioIcon.textContent = "🔊";
    card.append(glyph, khmerName, phonetic, arabicValue, audioIcon);
    grid.append(card);
  });

  grid.addEventListener("click", (event) => {
    const selectedCard = event.target.closest(".khmer-number-card");
    if (!selectedCard || !grid.contains(selectedCard)) return;

    grid.querySelectorAll(".khmer-number-card").forEach((card) => {
      const isSelected = card === selectedCard;
      card.classList.toggle("is-selected", isSelected);
      card.setAttribute("aria-pressed", String(isSelected));
    });

    playKhmerRecording(selectedCard.dataset.audioSource, selectedCard.dataset.khmerSpelling, selectedCard);
  });
}

khmerNumberSets.forEach(populateKhmerNumberCards);

document.querySelectorAll("[data-consonant-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.consonantFilter;
    const selectedLabel = button.textContent.trim();

    document.querySelectorAll("[data-consonant-filter]").forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });

    consonantGrid.querySelectorAll(".consonant-group").forEach((group) => {
      group.querySelectorAll(".consonant-card").forEach((card) => {
        card.hidden = selectedFilter !== "all" && card.dataset.series !== selectedFilter;
      });
      group.hidden = !group.querySelector(".consonant-card:not([hidden])");
    });

    document.querySelector("#selected-consonant-type").textContent = selectedLabel;
  });
});

document.querySelectorAll("[data-subconsonant-filter]").forEach((button) => {
  button.addEventListener("click", () => {
    const isVisible = button.dataset.subconsonantFilter === "show";

    document.querySelectorAll("[data-subconsonant-filter]").forEach((filterButton) => {
      const isSelected = filterButton === button;
      filterButton.classList.toggle("is-selected", isSelected);
      filterButton.setAttribute("aria-pressed", String(isSelected));
    });

    consonantGrid.querySelectorAll(".consonant-card").forEach((card) => {
      card.querySelector(".consonant-letter:not(.consonant-letter-base)").hidden = !isVisible;
      card.querySelector(".consonant-letter-base").hidden = isVisible;
    });
  });
});

const quizSession = document.querySelector("#quiz-session");
const quizResults = document.querySelector("#quiz-results");
const quizSound = document.querySelector("#quiz-sound");
const quizCategoryHint = document.querySelector("#quiz-category-hint");
const quizFeedback = document.querySelector("#quiz-feedback");
const quizRoundCounter = document.querySelector("#quiz-round-counter");
const quizNextButton = document.querySelector("#quiz-next");
const quizStorageNotice = document.querySelector("#quiz-storage-notice");
const progressStorageKey = "khmer-alphabet-found-consonants-v1";
const seenStorageKey = "khmer-alphabet-seen-consonants-v1";
const missedStorageKey = "khmer-alphabet-missed-consonants-v1";
const previousQuizStorageKey = "khmer-alphabet-previous-quiz-v1";
const validConsonants = new Set(allConsonants.map(({ letter }) => letter));
const foundConsonants = new Set();
const seenConsonants = new Set();
const missedConsonants = new Set();
let roundQuestions = [];
let previousQuiz = [];
let currentQuestionIndex = 0;
let roundCorrectAnswers = 0;
let questionAnswered = false;

function showStorageNotice(message, noticeElement = quizStorageNotice) {
  noticeElement.textContent = message;
  noticeElement.hidden = false;
}

function loadConsonantList(key, label, maxLength = allConsonants.length, defaultValue = [], noticeElement = quizStorageNotice) {
  try {
    const savedValue = progressStorage.getItem(key);
    if (savedValue === null) return defaultValue;

    const parsedValue = JSON.parse(savedValue);
    if (
      !Array.isArray(parsedValue)
      || parsedValue.length > maxLength
      || parsedValue.some((letter) => !validConsonants.has(letter))
      || new Set(parsedValue).size !== parsedValue.length
    ) {
      throw new TypeError(`Les données de ${label} ne sont pas valides.`);
    }

    return parsedValue;
  } catch (error) {
    showStorageNotice(`Les données de ${label} n’ont pas pu être lues. Elles seront suivies pour cette session seulement.`, noticeElement);
    return [];
  }
}

loadConsonantList(progressStorageKey, "progression").forEach((letter) => foundConsonants.add(letter));
loadConsonantList(seenStorageKey, "historique des consonnes").forEach((letter) => seenConsonants.add(letter));
const seenButNotFound = [...seenConsonants].filter((letter) => !foundConsonants.has(letter));
loadConsonantList(missedStorageKey, "consonnes à revoir", allConsonants.length, seenButNotFound)
  .forEach((letter) => missedConsonants.add(letter));
previousQuiz = loadConsonantList(previousQuizStorageKey, "série précédente", 10);

function updateExerciseProgress() {
  const foundCount = foundConsonants.size;
  const percentage = Math.round((foundCount / allConsonants.length) * 100);
  document.querySelector("#quiz-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#quiz-found-percent").textContent = `${percentage}%`;
  document.querySelector("#quiz-list-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#quiz-list-found-percent").textContent = `${percentage}%`;
  document.querySelector("#quiz-progress-bar").style.width = `${percentage}%`;
  document.querySelector(".mastery-track").setAttribute("aria-valuenow", String(foundCount));
  document.querySelector("#quiz-reset").disabled = foundCount === 0 && seenConsonants.size === 0;
}

function saveQuizState() {
  try {
    progressStorage.setItem(progressStorageKey, JSON.stringify([...foundConsonants]));
    progressStorage.setItem(seenStorageKey, JSON.stringify([...seenConsonants]));
    progressStorage.setItem(missedStorageKey, JSON.stringify([...missedConsonants]));
    progressStorage.setItem(previousQuizStorageKey, JSON.stringify(previousQuiz));
  } catch (error) {
    showStorageNotice("La progression et les consonnes à revoir sont à jour pour cette session, mais n’ont pas pu être sauvegardées sur cet appareil.");
  }
  updateOverviewModuleStats();
}

function shuffleConsonants(consonants = allConsonants) {
  const shuffled = [...consonants];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
  }
  return shuffled;
}

function showQuizQuestion() {
  const question = roundQuestions[currentQuestionIndex];
  questionAnswered = false;
  quizRoundCounter.textContent = `${currentQuestionIndex + 1} / ${roundQuestions.length}`;
  const sameSound = allConsonants.filter(({ transliteration }) => transliteration === question.transliteration);
  const soundNumber = sameSound.findIndex(({ letter }) => letter === question.letter) + 1;
  quizSound.textContent = sameSound.length > 1
    ? `${question.transliteration} ${soundNumber}`
    : question.transliteration;
  quizCategoryHint.hidden = sameSound.length < 2;
  quizCategoryHint.textContent = `Groupe articulatoire : ${question.group}`;
  quizFeedback.className = "quiz-feedback";
  quizFeedback.textContent = "Choisis la consonne khmère correspondante.";
  quizNextButton.disabled = true;
  if (!seenConsonants.has(question.letter)) {
    seenConsonants.add(question.letter);
    saveQuizState();
    updateExerciseProgress();
  }

  quizAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = false;
    option.classList.remove("is-correct", "is-wrong");
    option.setAttribute("aria-pressed", "false");
  });
}

function getNextConsonants(seen = seenConsonants, missed = missedConsonants) {
  return allConsonants.filter(({ letter }) => !seen.has(letter) || missed.has(letter));
}

function updateContinuationOptions() {
  const remaining = getNextConsonants().length;
  const newQuizButton = document.querySelector("#quiz-new-unseen");
  const replayButton = document.querySelector("#quiz-replay");
  newQuizButton.textContent = `Nouvelles consonnes (${remaining} restantes)`;
  newQuizButton.disabled = remaining === 0;
  replayButton.disabled = previousQuiz.length === 0;
  document.querySelector(".quiz-continuation-prompt").textContent = remaining === 0
    ? "Toutes les consonnes ont déjà été proposées. Tu peux générer une série aléatoire ou rejouer la précédente."
    : "Que veux-tu faire ensuite ?";
}

function startQuiz(mode = "unseen") {
  if (mode === "replay") {
    roundQuestions = previousQuiz
      .map((letter) => allConsonants.find((consonant) => consonant.letter === letter))
      .filter(Boolean);
  } else if (mode === "random") {
    roundQuestions = shuffleConsonants().slice(0, 10);
  } else {
    roundQuestions = shuffleConsonants(getNextConsonants()).slice(0, 10);
  }

  currentQuestionIndex = 0;
  roundCorrectAnswers = 0;

  if (roundQuestions.length === 0) {
    quizSession.hidden = true;
    quizResults.hidden = false;
    document.querySelector("#quiz-results-heading").textContent = "Toutes les consonnes ont été proposées.";
    document.querySelector("#quiz-result-score").textContent = "0 / 0";
    updateContinuationOptions();
    return;
  }

  document.querySelector("#quiz-results-heading").textContent = `Fin de la série (${roundQuestions.length} devinettes).`;
  quizSession.hidden = false;
  quizResults.hidden = true;
  showQuizQuestion();
}

function resetQuizProgress() {
  if (!window.confirm("Réinitialiser la progression et l’historique des consonnes déjà proposées ?")) return;

  foundConsonants.clear();
  seenConsonants.clear();
  missedConsonants.clear();
  previousQuiz = [];
  updateExerciseProgress();

  try {
    progressStorage.removeItem(progressStorageKey);
    progressStorage.removeItem(seenStorageKey);
    progressStorage.removeItem(missedStorageKey);
    progressStorage.removeItem(previousQuizStorageKey);
    quizStorageNotice.hidden = true;
  } catch (error) {
    showStorageNotice("La progression a été réinitialisée pour cette session, mais les données locales n’ont pas pu être effacées.");
  }
  clearQuizCompletionDate("fiche-alphabet-3");
  updateOverviewModuleStats();
}

document.querySelector("#quiz-reset").addEventListener("click", resetQuizProgress);

quizAnswerGrid.addEventListener("click", (event) => {
  const selectedOption = event.target.closest(".quiz-option");
  if (!selectedOption || questionAnswered) return;

  questionAnswered = true;
  const question = roundQuestions[currentQuestionIndex];
  const isCorrect = selectedOption.dataset.consonant === question.letter;
  let correctOption = null;

  quizAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = true;
    if (option.dataset.consonant === question.letter) correctOption = option;
  });
  selectedOption.setAttribute("aria-pressed", "true");

  if (isCorrect) {
    roundCorrectAnswers += 1;
    selectedOption.classList.add("is-correct");
    quizFeedback.classList.add("is-correct");
    quizFeedback.textContent = "Bien joué !";

    const wasFound = foundConsonants.has(question.letter);
    const wasMissed = missedConsonants.delete(question.letter);
    if (!wasFound) {
      foundConsonants.add(question.letter);
      updateExerciseProgress();
    }
    if (!wasFound || wasMissed) {
      saveQuizState();
    }
    if (!wasFound && foundConsonants.size === allConsonants.length) {
      recordQuizCompletion("fiche-alphabet-3");
    }
  } else {
    selectedOption.classList.add("is-wrong");
    correctOption.classList.add("is-correct");
    quizFeedback.classList.add("is-wrong");
    quizFeedback.textContent = `Raté. La bonne réponse était ${question.letter}.`;
    if (!missedConsonants.has(question.letter)) {
      missedConsonants.add(question.letter);
      saveQuizState();
    }
  }

  quizNextButton.disabled = false;
});

quizNextButton.addEventListener("click", () => {
  if (quizSession.hidden || !questionAnswered) return;
  if (currentQuestionIndex < roundQuestions.length - 1) {
    currentQuestionIndex += 1;
    showQuizQuestion();
    return;
  }

  previousQuiz = roundQuestions.map(({ letter }) => letter);
  saveQuizState();
  quizSession.hidden = true;
  quizResults.hidden = false;
  document.querySelector("#quiz-results-heading").textContent = `Fin de la série (${roundQuestions.length} devinettes).`;
  document.querySelector("#quiz-result-score").textContent = `${roundCorrectAnswers} / ${roundQuestions.length}`;
  recordCompletedQuizRound("fiche-alphabet-3", roundCorrectAnswers, roundQuestions.length);
  updateContinuationOptions();
});

document.querySelector("#quiz-new-unseen").addEventListener("click", () => startQuiz("unseen"));
document.querySelector("#quiz-new-random").addEventListener("click", () => startQuiz("random"));
document.querySelector("#quiz-replay").addEventListener("click", () => startQuiz("replay"));
updateExerciseProgress();
updateContinuationOptions();

const reverseQuizSession = document.querySelector("#reverse-quiz-session");
const reverseQuizResults = document.querySelector("#reverse-quiz-results");
const reverseQuizLetter = document.querySelector("#reverse-quiz-letter");
const reverseQuizFeedback = document.querySelector("#reverse-quiz-feedback");
const reverseQuizRoundCounter = document.querySelector("#reverse-quiz-round-counter");
const reverseQuizNextButton = document.querySelector("#reverse-quiz-next");
const reverseQuizStorageNotice = document.querySelector("#reverse-quiz-storage-notice");
const reverseQuizProgressStorageKey = "khmer-alphabet-reverse-found-consonants-v1";
const reverseQuizSeenStorageKey = "khmer-alphabet-reverse-seen-consonants-v1";
const reverseQuizMissedStorageKey = "khmer-alphabet-reverse-missed-consonants-v1";
const reverseQuizPreviousStorageKey = "khmer-alphabet-reverse-previous-quiz-v1";
const reverseQuizFoundConsonants = new Set(loadConsonantList(
  reverseQuizProgressStorageKey,
  "progression de la fiche 04",
  allConsonants.length,
  [],
  reverseQuizStorageNotice,
));
const reverseQuizSeenConsonants = new Set(loadConsonantList(
  reverseQuizSeenStorageKey,
  "historique de la fiche 04",
  allConsonants.length,
  [],
  reverseQuizStorageNotice,
));
const reverseQuizSeenButNotFound = [...reverseQuizSeenConsonants]
  .filter((letter) => !reverseQuizFoundConsonants.has(letter));
const reverseQuizMissedConsonants = new Set(loadConsonantList(
  reverseQuizMissedStorageKey,
  "consonnes à revoir de la fiche 04",
  allConsonants.length,
  reverseQuizSeenButNotFound,
  reverseQuizStorageNotice,
));
let reverseQuizPrevious = loadConsonantList(
  reverseQuizPreviousStorageKey,
  "série précédente de la fiche 04",
  10,
  [],
  reverseQuizStorageNotice,
);
let reverseQuizQuestions = [];
let reverseQuizQuestionIndex = 0;
let reverseQuizCorrectAnswers = 0;
let reverseQuizQuestionAnswered = false;

function updateReverseQuizProgress() {
  const foundCount = reverseQuizFoundConsonants.size;
  const percentage = Math.round((foundCount / allConsonants.length) * 100);
  document.querySelector("#reverse-quiz-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#reverse-quiz-found-percent").textContent = `${percentage}%`;
  document.querySelector("#reverse-quiz-list-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#reverse-quiz-list-found-percent").textContent = `${percentage}%`;
  document.querySelector("#reverse-quiz-progress-bar").style.width = `${percentage}%`;
  document.querySelector("#reverse-quiz-progress-track").setAttribute("aria-valuenow", String(foundCount));
  document.querySelector("#reverse-quiz-reset").disabled = foundCount === 0 && reverseQuizSeenConsonants.size === 0;
}

function saveReverseQuizState() {
  try {
    progressStorage.setItem(reverseQuizProgressStorageKey, JSON.stringify([...reverseQuizFoundConsonants]));
    progressStorage.setItem(reverseQuizSeenStorageKey, JSON.stringify([...reverseQuizSeenConsonants]));
    progressStorage.setItem(reverseQuizMissedStorageKey, JSON.stringify([...reverseQuizMissedConsonants]));
    progressStorage.setItem(reverseQuizPreviousStorageKey, JSON.stringify(reverseQuizPrevious));
  } catch (error) {
    showStorageNotice(
      "La progression et les consonnes à revoir sont à jour pour cette session, mais n’ont pas pu être sauvegardées sur cet appareil.",
      reverseQuizStorageNotice,
    );
  }
  updateOverviewModuleStats();
}

function updateReverseQuizContinuationOptions() {
  const remaining = getNextConsonants(reverseQuizSeenConsonants, reverseQuizMissedConsonants).length;
  const newQuizButton = document.querySelector("#reverse-quiz-new-unseen");
  const replayButton = document.querySelector("#reverse-quiz-replay");
  newQuizButton.textContent = `Nouvelles consonnes (${remaining} restantes)`;
  newQuizButton.disabled = remaining === 0;
  replayButton.disabled = reverseQuizPrevious.length === 0;
  document.querySelector("#reverse-quiz-continuation-prompt").textContent = remaining === 0
    ? "Toutes les consonnes ont déjà été proposées. Tu peux générer une série aléatoire ou rejouer la précédente."
    : "Que veux-tu faire ensuite ?";
}

function showReverseQuizQuestion() {
  const question = reverseQuizQuestions[reverseQuizQuestionIndex];
  reverseQuizQuestionAnswered = false;
  reverseQuizRoundCounter.textContent = `${reverseQuizQuestionIndex + 1} / ${reverseQuizQuestions.length}`;
  reverseQuizLetter.textContent = question.letter;
  reverseQuizFeedback.className = "quiz-feedback";
  reverseQuizFeedback.textContent = "Choisis le son phonétique correspondant.";
  reverseQuizNextButton.disabled = true;

  if (!reverseQuizSeenConsonants.has(question.letter)) {
    reverseQuizSeenConsonants.add(question.letter);
    saveReverseQuizState();
    updateReverseQuizProgress();
  }

  reverseQuizAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = false;
    option.classList.remove("is-correct", "is-wrong");
    option.setAttribute("aria-pressed", "false");
  });
}

function startReverseQuiz(mode = "unseen") {
  if (mode === "replay") {
    reverseQuizQuestions = reverseQuizPrevious
      .map((letter) => allConsonants.find((consonant) => consonant.letter === letter))
      .filter(Boolean);
  } else if (mode === "random") {
    reverseQuizQuestions = shuffleConsonants().slice(0, 10);
  } else {
    reverseQuizQuestions = shuffleConsonants(
      getNextConsonants(reverseQuizSeenConsonants, reverseQuizMissedConsonants),
    ).slice(0, 10);
  }

  reverseQuizQuestionIndex = 0;
  reverseQuizCorrectAnswers = 0;

  if (reverseQuizQuestions.length === 0) {
    reverseQuizSession.hidden = true;
    reverseQuizResults.hidden = false;
    document.querySelector("#reverse-quiz-results-heading").textContent = "Toutes les consonnes ont déjà été proposées.";
    document.querySelector("#reverse-quiz-result-score").textContent = "0 / 0";
    updateReverseQuizContinuationOptions();
    return;
  }

  document.querySelector("#reverse-quiz-results-heading").textContent = `Fin de la série (${reverseQuizQuestions.length} devinettes).`;
  reverseQuizSession.hidden = false;
  reverseQuizResults.hidden = true;
  showReverseQuizQuestion();
}

function resetReverseQuizProgress() {
  if (!window.confirm("Réinitialiser la progression et l’historique des consonnes de la fiche 04 ?")) return;

  reverseQuizFoundConsonants.clear();
  reverseQuizSeenConsonants.clear();
  reverseQuizMissedConsonants.clear();
  reverseQuizPrevious = [];
  updateReverseQuizProgress();

  try {
    progressStorage.removeItem(reverseQuizProgressStorageKey);
    progressStorage.removeItem(reverseQuizSeenStorageKey);
    progressStorage.removeItem(reverseQuizMissedStorageKey);
    progressStorage.removeItem(reverseQuizPreviousStorageKey);
    reverseQuizStorageNotice.hidden = true;
  } catch (error) {
    showStorageNotice("La progression et l’historique ont été réinitialisés pour cette session, mais les données locales n’ont pas pu être effacées.", reverseQuizStorageNotice);
  }
  clearQuizCompletionDate("fiche-alphabet-4");
  updateOverviewModuleStats();
}

document.querySelector("#reverse-quiz-reset").addEventListener("click", resetReverseQuizProgress);

reverseQuizAnswerGrid.addEventListener("click", (event) => {
  const selectedOption = event.target.closest(".quiz-option");
  if (!selectedOption || reverseQuizQuestionAnswered) return;

  reverseQuizQuestionAnswered = true;
  const question = reverseQuizQuestions[reverseQuizQuestionIndex];
  const isCorrect = selectedOption.dataset.consonant === question.letter;
  let correctOption = null;

  reverseQuizAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = true;
    if (option.dataset.consonant === question.letter) correctOption = option;
  });
  selectedOption.setAttribute("aria-pressed", "true");

  if (isCorrect) {
    reverseQuizCorrectAnswers += 1;
    selectedOption.classList.add("is-correct");
    reverseQuizFeedback.classList.add("is-correct");
    reverseQuizFeedback.textContent = "Bien joué !";

    const wasFound = reverseQuizFoundConsonants.has(question.letter);
    const wasMissed = reverseQuizMissedConsonants.delete(question.letter);
    if (!wasFound) {
      reverseQuizFoundConsonants.add(question.letter);
      updateReverseQuizProgress();
    }
    if (!wasFound || wasMissed) saveReverseQuizState();
    if (!wasFound && reverseQuizFoundConsonants.size === allConsonants.length) {
      recordQuizCompletion("fiche-alphabet-4");
    }
  } else {
    selectedOption.classList.add("is-wrong");
    correctOption.classList.add("is-correct");
    reverseQuizFeedback.classList.add("is-wrong");
    reverseQuizFeedback.textContent = `Raté. Le bon son était ${formatTransliteration(question)}.`;
    if (!reverseQuizMissedConsonants.has(question.letter)) {
      reverseQuizMissedConsonants.add(question.letter);
      saveReverseQuizState();
    }
  }

  reverseQuizNextButton.disabled = false;
});

reverseQuizNextButton.addEventListener("click", () => {
  if (reverseQuizSession.hidden || !reverseQuizQuestionAnswered) return;
  if (reverseQuizQuestionIndex < reverseQuizQuestions.length - 1) {
    reverseQuizQuestionIndex += 1;
    showReverseQuizQuestion();
    return;
  }

  reverseQuizPrevious = reverseQuizQuestions.map(({ letter }) => letter);
  saveReverseQuizState();
  reverseQuizSession.hidden = true;
  reverseQuizResults.hidden = false;
  document.querySelector("#reverse-quiz-results-heading").textContent = `Fin de la série (${reverseQuizQuestions.length} devinettes).`;
  document.querySelector("#reverse-quiz-result-score").textContent = `${reverseQuizCorrectAnswers} / ${reverseQuizQuestions.length}`;
  recordCompletedQuizRound("fiche-alphabet-4", reverseQuizCorrectAnswers, reverseQuizQuestions.length);
  updateReverseQuizContinuationOptions();
});

document.querySelector("#reverse-quiz-new-unseen").addEventListener("click", () => startReverseQuiz("unseen"));
document.querySelector("#reverse-quiz-new-random").addEventListener("click", () => startReverseQuiz("random"));
document.querySelector("#reverse-quiz-replay").addEventListener("click", () => startReverseQuiz("replay"));
updateReverseQuizProgress();
updateReverseQuizContinuationOptions();

const drawingQuizSession = document.querySelector("#drawing-quiz-session");
const drawingQuizResults = document.querySelector("#drawing-quiz-results");
const drawingQuizLetter = document.querySelector("#drawing-quiz-letter");
const drawingQuizSound = document.querySelector("#drawing-quiz-sound");
const drawingQuizFeedback = document.querySelector("#drawing-quiz-feedback");
const drawingQuizRoundCounter = document.querySelector("#drawing-quiz-round-counter");
const drawingQuizValidateButton = document.querySelector("#drawing-quiz-validate");
const drawingQuizAnswerActions = document.querySelector("#drawing-quiz-answer-actions");
const drawingQuizStorageNotice = document.querySelector("#drawing-quiz-storage-notice");
const drawingQuizCanvas = document.querySelector("#drawing-quiz-canvas");
const drawingContext = drawingQuizCanvas.getContext("2d");
if (!drawingContext) throw new Error("Impossible d’initialiser la zone de dessin.");

const drawingQuizProgressStorageKey = "khmer-alphabet-drawing-found-consonants-v1";
const drawingQuizSeenStorageKey = "khmer-alphabet-drawing-seen-consonants-v1";
const drawingQuizMissedStorageKey = "khmer-alphabet-drawing-missed-consonants-v1";
const drawingQuizPreviousStorageKey = "khmer-alphabet-drawing-previous-quiz-v1";
const drawingQuizFoundConsonants = new Set(loadConsonantList(
  drawingQuizProgressStorageKey,
  "progression de la fiche 05",
  allConsonants.length,
  [],
  drawingQuizStorageNotice,
));
const drawingQuizSeenConsonants = new Set(loadConsonantList(
  drawingQuizSeenStorageKey,
  "historique de la fiche 05",
  allConsonants.length,
  [],
  drawingQuizStorageNotice,
));
const drawingQuizSeenButNotFound = [...drawingQuizSeenConsonants]
  .filter((letter) => !drawingQuizFoundConsonants.has(letter));
const drawingQuizMissedConsonants = new Set(loadConsonantList(
  drawingQuizMissedStorageKey,
  "consonnes à revoir de la fiche 05",
  allConsonants.length,
  drawingQuizSeenButNotFound,
  drawingQuizStorageNotice,
));
let drawingQuizPrevious = loadConsonantList(
  drawingQuizPreviousStorageKey,
  "série précédente de la fiche 05",
  10,
  [],
  drawingQuizStorageNotice,
);
let drawingQuizQuestions = [];
let drawingQuizQuestionIndex = 0;
let drawingQuizCorrectAnswers = 0;
let drawingQuizQuestionAnswered = false;
let drawingQuizDrawingValidated = false;
let drawingQuizAdvanceTimeout = null;
let drawingQuizAdvancePending = false;
let drawingPointerActive = false;
let drawingHasStroke = false;
let drawingPointerId = null;
let drawingCurrentStroke = null;
const drawingQuizStrokes = [];
const drawingQuizUndoneStrokes = [];

function updateDrawingQuizHistoryButtons() {
  document.querySelector("#drawing-quiz-undo").disabled =
    drawingPointerActive || drawingQuizDrawingValidated || drawingQuizQuestionAnswered || drawingQuizStrokes.length === 0;
  document.querySelector("#drawing-quiz-redo").disabled =
    drawingPointerActive || drawingQuizDrawingValidated || drawingQuizQuestionAnswered || drawingQuizUndoneStrokes.length === 0;
}

function updateDrawingQuizProgress() {
  const foundCount = drawingQuizFoundConsonants.size;
  const percentage = Math.round((foundCount / allConsonants.length) * 100);
  document.querySelector("#drawing-quiz-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#drawing-quiz-found-percent").textContent = `${percentage}%`;
  document.querySelector("#drawing-quiz-list-found-count").textContent = `${foundCount} / ${allConsonants.length}`;
  document.querySelector("#drawing-quiz-list-found-percent").textContent = `${percentage}%`;
  document.querySelector("#drawing-quiz-progress-bar").style.width = `${percentage}%`;
  document.querySelector("#drawing-quiz-progress-track").setAttribute("aria-valuenow", String(foundCount));
  document.querySelector("#drawing-quiz-reset").disabled = foundCount === 0 && drawingQuizSeenConsonants.size === 0;
}

function saveDrawingQuizState() {
  try {
    progressStorage.setItem(drawingQuizProgressStorageKey, JSON.stringify([...drawingQuizFoundConsonants]));
    progressStorage.setItem(drawingQuizSeenStorageKey, JSON.stringify([...drawingQuizSeenConsonants]));
    progressStorage.setItem(drawingQuizMissedStorageKey, JSON.stringify([...drawingQuizMissedConsonants]));
    progressStorage.setItem(drawingQuizPreviousStorageKey, JSON.stringify(drawingQuizPrevious));
  } catch (error) {
    showStorageNotice(
      "La progression et les consonnes à revoir sont à jour pour cette session, mais n’ont pas pu être sauvegardées sur cet appareil.",
      drawingQuizStorageNotice,
    );
  }
  updateOverviewModuleStats();
}

function updateDrawingQuizContinuationOptions() {
  const remaining = getNextConsonants(drawingQuizSeenConsonants, drawingQuizMissedConsonants).length;
  const newQuizButton = document.querySelector("#drawing-quiz-new-unseen");
  const replayButton = document.querySelector("#drawing-quiz-replay");
  newQuizButton.textContent = `Nouvelles consonnes (${remaining} restantes)`;
  newQuizButton.disabled = remaining === 0;
  replayButton.disabled = drawingQuizPrevious.length === 0;
  document.querySelector("#drawing-quiz-continuation-prompt").textContent = remaining === 0
    ? "Toutes les consonnes ont déjà été proposées. Tu peux générer une série aléatoire ou rejouer la précédente."
    : "Que veux-tu faire ensuite ?";
}

function clearDrawingCanvas() {
  const capturedPointerId = drawingPointerId;
  drawingPointerActive = false;
  drawingPointerId = null;
  drawingCurrentStroke = null;
  if (capturedPointerId !== null && drawingQuizCanvas.hasPointerCapture(capturedPointerId)) {
    drawingQuizCanvas.releasePointerCapture(capturedPointerId);
  }
  drawingContext.clearRect(0, 0, drawingQuizCanvas.width, drawingQuizCanvas.height);
  drawingQuizStrokes.length = 0;
  drawingQuizUndoneStrokes.length = 0;
  drawingHasStroke = false;
  document.querySelector("#drawing-quiz-clear").disabled = true;
  drawingQuizValidateButton.disabled = true;
  updateDrawingQuizHistoryButtons();
  if (!drawingQuizQuestionAnswered) {
    drawingQuizFeedback.className = "quiz-feedback drawing-feedback";
    drawingQuizFeedback.textContent = "Trace la consonne à partir de sa transcription, puis valide ton dessin.";
  }
}

function prepareDrawingCanvas() {
  drawingContext.lineWidth = 14;
  drawingContext.lineCap = "round";
  drawingContext.lineJoin = "round";
  drawingContext.strokeStyle = "#dce8d4";
  clearDrawingCanvas();
}

function showDrawingQuizQuestion() {
  const question = drawingQuizQuestions[drawingQuizQuestionIndex];
  if (drawingQuizAdvanceTimeout !== null) {
    window.clearTimeout(drawingQuizAdvanceTimeout);
    drawingQuizAdvanceTimeout = null;
  }
  drawingQuizQuestionAnswered = false;
  drawingQuizDrawingValidated = false;
  drawingPointerActive = false;
  drawingQuizRoundCounter.textContent = `${drawingQuizQuestionIndex + 1} / ${drawingQuizQuestions.length}`;
  drawingQuizLetter.textContent = question.letter;
  drawingQuizLetter.classList.toggle("has-custom-la-subscript", question.letter === "ឡ");
  drawingQuizLetter.hidden = true;
  drawingQuizSound.textContent = formatTransliteration(question);
  drawingQuizValidateButton.disabled = true;
  drawingQuizAnswerActions.hidden = true;
  document.querySelector("#drawing-quiz-clear").disabled = true;
  document.querySelector("#drawing-quiz-accept").disabled = true;
  document.querySelector("#drawing-quiz-reject").disabled = true;
  updateDrawingQuizHistoryButtons();
  drawingQuizFeedback.className = "quiz-feedback drawing-feedback";
  drawingQuizFeedback.textContent = "Trace la consonne à partir de sa transcription, puis valide ton dessin.";
  prepareDrawingCanvas();

  if (!drawingQuizSeenConsonants.has(question.letter)) {
    drawingQuizSeenConsonants.add(question.letter);
    saveDrawingQuizState();
    updateDrawingQuizProgress();
  }
}

function startDrawingQuiz(mode = "unseen") {
  if (mode === "replay") {
    drawingQuizQuestions = drawingQuizPrevious
      .map((letter) => allConsonants.find((consonant) => consonant.letter === letter))
      .filter(Boolean);
  } else if (mode === "random") {
    drawingQuizQuestions = shuffleConsonants().slice(0, 10);
  } else {
    drawingQuizQuestions = shuffleConsonants(
      getNextConsonants(drawingQuizSeenConsonants, drawingQuizMissedConsonants),
    ).slice(0, 10);
  }

  drawingQuizQuestionIndex = 0;
  drawingQuizCorrectAnswers = 0;

  if (drawingQuizQuestions.length === 0) {
    drawingQuizSession.hidden = true;
    drawingQuizResults.hidden = false;
    document.querySelector("#drawing-quiz-results-heading").textContent = "Toutes les consonnes ont déjà été proposées.";
    document.querySelector("#drawing-quiz-result-score").textContent = "0 / 0";
    updateDrawingQuizContinuationOptions();
    return;
  }

  document.querySelector("#drawing-quiz-results-heading").textContent = `Fin de la série (${drawingQuizQuestions.length} devinettes).`;
  drawingQuizSession.hidden = false;
  drawingQuizResults.hidden = true;
  showDrawingQuizQuestion();
}

function resetDrawingQuizProgress() {
  if (!window.confirm("Réinitialiser la progression et l’historique des consonnes de la fiche 05 ?")) return;

  drawingQuizFoundConsonants.clear();
  drawingQuizSeenConsonants.clear();
  drawingQuizMissedConsonants.clear();
  drawingQuizPrevious = [];
  updateDrawingQuizProgress();

  try {
    progressStorage.removeItem(drawingQuizProgressStorageKey);
    progressStorage.removeItem(drawingQuizSeenStorageKey);
    progressStorage.removeItem(drawingQuizMissedStorageKey);
    progressStorage.removeItem(drawingQuizPreviousStorageKey);
    drawingQuizStorageNotice.hidden = true;
  } catch (error) {
    showStorageNotice("La progression et l’historique ont été réinitialisés pour cette session, mais les données locales n’ont pas pu être effacées.", drawingQuizStorageNotice);
  }
  clearQuizCompletionDate("fiche-alphabet-5");
  updateOverviewModuleStats();
}

function revealDrawingTarget() {
  if (!drawingHasStroke || drawingQuizDrawingValidated || drawingQuizQuestionAnswered) return;

  drawingQuizDrawingValidated = true;
  drawingPointerActive = false;
  drawingPointerId = null;
  drawingCurrentStroke = null;
  const question = drawingQuizQuestions[drawingQuizQuestionIndex];
  renderConsonantWithSubscript(drawingQuizLetter, question.letter);
  drawingQuizLetter.classList.toggle("has-custom-la-subscript", question.letter === "ឡ");
  drawingQuizLetter.hidden = false;
  document.querySelector("#drawing-quiz-clear").disabled = true;
  drawingQuizValidateButton.disabled = true;
  updateDrawingQuizHistoryButtons();
  drawingQuizAnswerActions.hidden = false;
  document.querySelector("#drawing-quiz-accept").disabled = false;
  document.querySelector("#drawing-quiz-reject").disabled = false;
  drawingQuizFeedback.className = "quiz-feedback drawing-feedback";
  drawingQuizFeedback.textContent = "Ton tracé correspond-il à la consonne affichée ?";
}

function advanceDrawingQuiz() {
  if (drawingQuizSession.hidden || !drawingQuizQuestionAnswered) return;
  if (drawingQuizQuestionIndex < drawingQuizQuestions.length - 1) {
    drawingQuizQuestionIndex += 1;
    showDrawingQuizQuestion();
    return;
  }

  drawingQuizPrevious = drawingQuizQuestions.map(({ letter }) => letter);
  saveDrawingQuizState();
  drawingQuizSession.hidden = true;
  drawingQuizResults.hidden = false;
  document.querySelector("#drawing-quiz-results-heading").textContent = `Fin de la série (${drawingQuizQuestions.length} tracés).`;
  document.querySelector("#drawing-quiz-result-score").textContent = `${drawingQuizCorrectAnswers} / ${drawingQuizQuestions.length}`;
  recordCompletedQuizRound("fiche-alphabet-5", drawingQuizCorrectAnswers, drawingQuizQuestions.length);
  updateDrawingQuizContinuationOptions();
}

function validateDrawing(matchesTarget) {
  if (!drawingQuizDrawingValidated || drawingQuizQuestionAnswered) return;

  drawingQuizQuestionAnswered = true;
  drawingPointerActive = false;
  const question = drawingQuizQuestions[drawingQuizQuestionIndex];
  if (matchesTarget) {
    drawingQuizCorrectAnswers += 1;
    drawingQuizFeedback.className = "quiz-feedback drawing-feedback is-correct";
    drawingQuizFeedback.textContent = "Bien joué ! Ta validation a été prise en compte.";

    const wasFound = drawingQuizFoundConsonants.has(question.letter);
    const wasMissed = drawingQuizMissedConsonants.delete(question.letter);
    if (!wasFound) {
      drawingQuizFoundConsonants.add(question.letter);
      updateDrawingQuizProgress();
    }
    if (!wasFound || wasMissed) saveDrawingQuizState();
    if (!wasFound && drawingQuizFoundConsonants.size === allConsonants.length) {
      recordQuizCompletion("fiche-alphabet-5");
    }
  } else {
    drawingQuizFeedback.className = "quiz-feedback drawing-feedback is-wrong";
    drawingQuizFeedback.textContent = "Tracé refusé : il ne compte pas dans la progression et sera proposé à nouveau.";
    if (!drawingQuizMissedConsonants.has(question.letter)) {
      drawingQuizMissedConsonants.add(question.letter);
      saveDrawingQuizState();
    }
  }

  document.querySelector("#drawing-quiz-accept").disabled = true;
  document.querySelector("#drawing-quiz-reject").disabled = true;
  drawingQuizAdvanceTimeout = window.setTimeout(() => {
    drawingQuizAdvanceTimeout = null;
    if (studyTimePausedForSync) drawingQuizAdvancePending = true;
    else advanceDrawingQuiz();
  }, 700);
}

function getDrawingPoint(event) {
  const bounds = drawingQuizCanvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * drawingQuizCanvas.width,
    y: ((event.clientY - bounds.top) / bounds.height) * drawingQuizCanvas.height,
  };
}

drawingQuizCanvas.addEventListener("pointerdown", (event) => {
  if (drawingQuizQuestionAnswered || drawingQuizDrawingValidated) return;
  event.preventDefault();
  drawingQuizCanvas.setPointerCapture(event.pointerId);
  const point = getDrawingPoint(event);
  drawingContext.beginPath();
  drawingContext.moveTo(point.x, point.y);
  drawingPointerId = event.pointerId;
  drawingCurrentStroke = [point.x, point.y];
  drawingQuizStrokes.push(drawingCurrentStroke);
  drawingQuizUndoneStrokes.length = 0;
  drawingPointerActive = true;
  drawingHasStroke = true;
  document.querySelector("#drawing-quiz-clear").disabled = false;
  drawingQuizValidateButton.disabled = false;
  updateDrawingQuizHistoryButtons();
  drawingQuizFeedback.textContent = "Ton dessin est prêt : valide-le pour révéler la consonne.";
});

drawingQuizCanvas.addEventListener("pointermove", (event) => {
  if (!drawingPointerActive || event.pointerId !== drawingPointerId) return;
  const point = getDrawingPoint(event);
  drawingCurrentStroke.push(point.x, point.y);
  drawingContext.lineTo(point.x, point.y);
  drawingContext.stroke();
});

["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
  drawingQuizCanvas.addEventListener(eventName, (event) => {
    if (event.pointerId !== drawingPointerId) return;
    drawingPointerActive = false;
    drawingPointerId = null;
    drawingCurrentStroke = null;
    updateDrawingQuizHistoryButtons();
  });
});

document.querySelector("#drawing-quiz-clear").addEventListener("click", clearDrawingCanvas);
document.querySelector("#drawing-quiz-undo").addEventListener("click", () => {
  if (drawingPointerActive || drawingQuizDrawingValidated || drawingQuizQuestionAnswered || drawingQuizStrokes.length === 0) return;
  drawingQuizUndoneStrokes.push(drawingQuizStrokes.pop());
  redrawCanvasStrokes(drawingQuizCanvas, drawingContext, drawingQuizStrokes);
  drawingHasStroke = drawingQuizStrokes.length > 0;
  document.querySelector("#drawing-quiz-clear").disabled = !drawingHasStroke;
  drawingQuizValidateButton.disabled = !drawingHasStroke;
  updateDrawingQuizHistoryButtons();
});
document.querySelector("#drawing-quiz-redo").addEventListener("click", () => {
  if (drawingPointerActive || drawingQuizDrawingValidated || drawingQuizQuestionAnswered || drawingQuizUndoneStrokes.length === 0) return;
  drawingQuizStrokes.push(drawingQuizUndoneStrokes.pop());
  redrawCanvasStrokes(drawingQuizCanvas, drawingContext, drawingQuizStrokes);
  drawingHasStroke = drawingQuizStrokes.length > 0;
  document.querySelector("#drawing-quiz-clear").disabled = !drawingHasStroke;
  drawingQuizValidateButton.disabled = !drawingHasStroke;
  updateDrawingQuizHistoryButtons();
});
drawingQuizValidateButton.addEventListener("click", revealDrawingTarget);
document.querySelector("#drawing-quiz-accept").addEventListener("click", () => validateDrawing(true));
document.querySelector("#drawing-quiz-reject").addEventListener("click", () => validateDrawing(false));
document.querySelector("#drawing-quiz-reset").addEventListener("click", resetDrawingQuizProgress);

document.querySelector("#drawing-quiz-new-unseen").addEventListener("click", () => startDrawingQuiz("unseen"));
document.querySelector("#drawing-quiz-new-random").addEventListener("click", () => startDrawingQuiz("random"));
document.querySelector("#drawing-quiz-replay").addEventListener("click", () => startDrawingQuiz("replay"));
updateDrawingQuizProgress();
updateDrawingQuizContinuationOptions();

const customLetterSelectionGrid = document.querySelector("#custom-letter-selection-grid");
const customQuizSelections = document.querySelector("#custom-quiz-selections");
const customQuizItems = [
  ...allConsonants.map((item) => ({ ...item, id: `consonant-${item.letter}`, kind: "consonant" })),
  ...["light", "heavy"].flatMap((series) => vowelSigns.map((letter, index) => ({
    id: `vowel-${series}-${index}`, letter, transliteration: vowelTranscriptions[series][index], series, kind: "vowel",
  }))),
  ...independentVowels.map(([letter, transliteration], index) => ({
    id: `independent-${index}`, letter, transliteration, kind: "independent",
  })),
];
const customLetterAnswerGrid = document.querySelector("#custom-letter-answer-grid");
const customSoundAnswerGrid = document.querySelector("#custom-sound-answer-grid");
const customQuizSetup = document.querySelector("#custom-quiz-setup");
const customQuizSession = document.querySelector("#custom-quiz-session");
const customQuizResults = document.querySelector("#custom-quiz-results");
const customQuizQuestionCountInput = document.querySelector("#custom-quiz-question-count");
const customQuizAvailability = document.querySelector("#custom-quiz-availability");
const customQuizLaunchButton = document.querySelector("#custom-quiz-launch");
const customQuizQuestionLabel = document.querySelector("#custom-quiz-question-label");
const customQuizPromptLabel = document.querySelector("#custom-quiz-prompt-label");
const customQuizPrompt = document.querySelector("#custom-quiz-prompt");
const customQuizFeedback = document.querySelector("#custom-quiz-feedback");
const customQuizRoundCounter = document.querySelector("#custom-quiz-round-counter");
const customQuizRoundScore = document.querySelector("#custom-quiz-round-score");
const customQuizNextButton = document.querySelector("#custom-quiz-next");
const customQuizCanvas = document.querySelector("#custom-quiz-canvas");
const customQuizDrawingPanel = document.querySelector("#custom-quiz-drawing-panel");
const customQuizDrawingContext = customQuizCanvas.getContext("2d");
const customQuizClearButton = document.querySelector("#custom-quiz-clear");
const customQuizUndoButton = document.querySelector("#custom-quiz-undo");
const customQuizRedoButton = document.querySelector("#custom-quiz-redo");
const customQuizRevealButton = document.querySelector("#custom-quiz-reveal");
const customQuizRevealedLetter = document.querySelector("#custom-quiz-revealed-letter");
const customQuizSelfAssessment = document.querySelector("#custom-quiz-self-assessment");
const customQuizDrawingActions = document.querySelector("#custom-quiz-drawing-actions");
const customQuizTypeInputs = [...document.querySelectorAll('input[name="custom-quiz-type"]')];
let customQuizQuestions = [];
let customQuizQuestionIndex = 0;
let customQuizCorrectAnswers = 0;
let customQuizQuestionAnswered = false;
let customQuizDrawingPointerActive = false;
let customQuizDrawingHasStroke = false;
let customQuizDrawingRevealed = false;
let customQuizDrawingPointerId = null;
let customQuizDrawingCurrentStroke = null;
const customQuizDrawingStrokes = [];
const customQuizDrawingUndoneStrokes = [];

if (!customQuizDrawingContext) throw new Error("La zone de dessin du quiz personnalisé n’a pas pu être initialisée.");
customQuizDrawingContext.lineWidth = 14;
customQuizDrawingContext.lineCap = "round";
customQuizDrawingContext.lineJoin = "round";
customQuizDrawingContext.strokeStyle = "#dce8d4";

function updateCustomQuizDrawingHistoryButtons() {
  const locked = customQuizDrawingPointerActive || customQuizDrawingRevealed || customQuizQuestionAnswered;
  customQuizUndoButton.disabled = locked || customQuizDrawingStrokes.length === 0;
  customQuizRedoButton.disabled = locked || customQuizDrawingUndoneStrokes.length === 0;
}

function updateCustomQuizSetup() {
  const selectedTypeCount = customQuizTypeInputs.filter(({ checked }) => checked).length;
  const selectedLetterCount = customQuizSelections.querySelectorAll('.quiz-option[aria-pressed="true"]').length;
  const availableCount = selectedTypeCount * selectedLetterCount;
  const currentCount = Number(customQuizQuestionCountInput.value);

  customQuizQuestionCountInput.max = String(availableCount);
  customQuizQuestionCountInput.disabled = availableCount === 0;
  if (availableCount > 0 && currentCount > availableCount) {
    customQuizQuestionCountInput.value = String(availableCount);
  }
  customQuizAvailability.textContent = `${availableCount} question${availableCount === 1 ? "" : "s"} différente${availableCount === 1 ? "" : "s"} disponible${availableCount === 1 ? "" : "s"} avec cette sélection.`;
  customQuizLaunchButton.disabled = availableCount === 0
    || !Number.isInteger(Number(customQuizQuestionCountInput.value))
    || Number(customQuizQuestionCountInput.value) < 1
    || Number(customQuizQuestionCountInput.value) > availableCount;
}

function setCustomLetterSelection(selected) {
  customQuizSelections.querySelectorAll(".quiz-option").forEach((option) => {
    option.setAttribute("aria-pressed", String(selected));
    option.classList.toggle("is-selected", selected);
  });
  updateCustomQuizSetup();
}

function resetCustomQuizSession() {
  customQuizQuestions = [];
  customQuizQuestionIndex = 0;
  customQuizCorrectAnswers = 0;
  customQuizQuestionAnswered = false;
  customQuizSession.hidden = true;
  customQuizResults.hidden = true;
  customQuizSetup.hidden = false;
  updateCustomQuizSetup();
}

function clearCustomDrawing() {
  const capturedPointerId = customQuizDrawingPointerId;
  customQuizDrawingPointerActive = false;
  customQuizDrawingPointerId = null;
  customQuizDrawingCurrentStroke = null;
  if (capturedPointerId !== null && customQuizCanvas.hasPointerCapture(capturedPointerId)) {
    customQuizCanvas.releasePointerCapture(capturedPointerId);
  }
  customQuizDrawingContext.clearRect(0, 0, customQuizCanvas.width, customQuizCanvas.height);
  customQuizDrawingContext.beginPath();
  customQuizDrawingStrokes.length = 0;
  customQuizDrawingUndoneStrokes.length = 0;
  customQuizDrawingHasStroke = false;
  customQuizDrawingRevealed = false;
  customQuizRevealedLetter.hidden = true;
  customQuizSelfAssessment.hidden = true;
  customQuizClearButton.disabled = true;
  customQuizRevealButton.disabled = true;
  customQuizRevealButton.hidden = false;
  customQuizNextButton.disabled = true;
  updateCustomQuizDrawingHistoryButtons();
}

function showCustomQuizQuestion() {
  const question = customQuizQuestions[customQuizQuestionIndex];
  customQuizQuestionAnswered = false;
  customQuizRoundCounter.textContent = `${customQuizQuestionIndex + 1} / ${customQuizQuestions.length}`;
  customQuizRoundScore.textContent = String(customQuizCorrectAnswers);
  customQuizFeedback.className = "quiz-feedback";
  customQuizFeedback.textContent = "Réponds à la question.";
  customQuizNextButton.disabled = true;
  customQuizNextButton.hidden = question.type === "trace";
  customLetterAnswerGrid.hidden = question.type !== "letter";
  customSoundAnswerGrid.hidden = question.type !== "sound";
  customQuizDrawingPanel.hidden = question.type !== "trace";
  customQuizDrawingActions.hidden = question.type !== "trace";
  customQuizSelfAssessment.hidden = true;
  customQuizRevealedLetter.hidden = true;
  customQuizSelfAssessment.querySelectorAll("button").forEach((button) => {
    button.disabled = false;
  });

  if (question.type !== "trace") {
    const grid = question.type === "letter" ? customLetterAnswerGrid : customSoundAnswerGrid;
    grid.replaceChildren();
    if (question.kind === "consonant") {
      populateConsonantGrid(grid, { interactive: true, optionMode: question.type === "sound" ? "sound" : "letter" });
    } else {
      const pool = customQuizItems.filter((item) => item.kind === question.kind && item.series === question.series);
      const options = question.type === "sound"
        ? [...new Set(pool.map((item) => item.transliteration))]
        : pool.map((item) => item.letter);
      const optionsContainer = document.createElement("div");
      optionsContainer.className = "digit-quiz-answer-grid";
      shuffleConsonants(options).forEach((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-option digit-quiz-option";
        button.dataset.answer = value;
        const label = document.createElement("span");
        label.className = question.type === "letter" ? "digit-quiz-glyph" : "consonant-transliteration";
        label.textContent = value;
        button.append(label);
        if (question.type === "letter") button.lang = "km";
        optionsContainer.append(button);
      });
      grid.append(optionsContainer);
    }
  }

  if (question.kind !== "consonant") {
    const kindLabel = question.kind === "vowel" ? "VOYELLE KHMÈRE" : "VOYELLE INDÉPENDANTE";
    const seriesLabel = question.kind === "vowel" ? ` · SÉRIE ${question.series === "light" ? "LÉGÈRE" : "LOURDE"}` : "";
    customQuizQuestionLabel.textContent = question.type === "trace" ? `TRACE CETTE ${kindLabel}` :
      question.type === "sound" ? `QUEL EST LE SON DE CETTE ${kindLabel} ?` : `QUELLE EST CETTE ${kindLabel} ?`;
    customQuizPromptLabel.textContent = question.type === "sound" ? kindLabel + seriesLabel : "SON PHONÉTIQUE" + seriesLabel;
    customQuizPrompt.textContent = question.type === "sound" ? question.letter : question.transliteration;
    customQuizPrompt.lang = question.type === "sound" ? "km" : "fr";
    customQuizPrompt.classList.toggle("quiz-letter-prompt", question.type === "sound");
    if (question.type === "trace") clearCustomDrawing();
  } else if (question.type === "letter") {
    customQuizQuestionLabel.textContent = "QUELLE EST CETTE CONSONNE ?";
    customQuizPromptLabel.textContent = "SON PHONÉTIQUE";
    const matchingSounds = allConsonants.filter(({ transliteration }) => transliteration === question.transliteration);
    const soundNumber = matchingSounds.findIndex(({ letter }) => letter === question.letter) + 1;
    customQuizPrompt.textContent = matchingSounds.length > 1 ? `${question.transliteration} ${soundNumber}` : question.transliteration;
    customQuizPrompt.lang = "fr";
  } else if (question.type === "sound") {
    customQuizQuestionLabel.textContent = "QUEL EST LE SON DE CETTE CONSONNE ?";
    customQuizPromptLabel.textContent = "CONSONNE KHMER";
    renderConsonantWithSubscript(customQuizPrompt, question.letter);
    customQuizPrompt.lang = "km";
    customQuizPrompt.classList.add("quiz-letter-prompt");
  } else {
    customQuizQuestionLabel.textContent = "TRACE CETTE CONSONNE À PARTIR DU SON";
    customQuizPromptLabel.textContent = "TRANSCRIPTION PHONÉTIQUE";
    customQuizPrompt.textContent = question.transliteration;
    customQuizPrompt.lang = "fr";
    customQuizPrompt.classList.remove("quiz-letter-prompt");
    clearCustomDrawing();
  }

  if (question.type !== "sound") customQuizPrompt.classList.remove("quiz-letter-prompt");
  customLetterAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = false;
    option.classList.remove("is-correct", "is-wrong");
    option.setAttribute("aria-pressed", "false");
  });
  customSoundAnswerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = false;
    option.classList.remove("is-correct", "is-wrong");
    option.setAttribute("aria-pressed", "false");
  });
}

function startCustomQuiz() {
  updateCustomQuizSetup();
  if (customQuizLaunchButton.disabled) return;

  const selectedTypes = customQuizTypeInputs.filter(({ checked }) => checked).map(({ value }) => value);
  const selectedIds = new Set([...customQuizSelections.querySelectorAll('.quiz-option[aria-pressed="true"]')]
    .map(({ dataset }) => dataset.customId));
  const selectedItems = customQuizItems.filter(({ id }) => selectedIds.has(id));
  const questionPool = selectedTypes.flatMap((type) => selectedItems.map((item) => ({ ...item, type })));
  const questionCount = Number(customQuizQuestionCountInput.value);
  if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > questionPool.length) return;

  customQuizQuestions = shuffleConsonants(questionPool).slice(0, questionCount);
  customQuizQuestionIndex = 0;
  customQuizCorrectAnswers = 0;
  customQuizSetup.hidden = true;
  customQuizResults.hidden = true;
  customQuizSession.hidden = false;
  showCustomQuizQuestion();
}

function completeCustomChoice(isCorrect, selectedOption, answerGrid) {
  if (customQuizQuestionAnswered) return;
  customQuizQuestionAnswered = true;
  const question = customQuizQuestions[customQuizQuestionIndex];
  let correctOption = null;
  answerGrid.querySelectorAll(".quiz-option").forEach((option) => {
    option.disabled = true;
    if (isCorrectCustomOption(option, question)) {
      option.classList.add("is-correct");
      correctOption = option;
    }
  });
  if (correctOption) correctOption.classList.add("is-correct");

  if (isCorrect) {
    customQuizCorrectAnswers += 1;
    customQuizFeedback.className = "quiz-feedback is-correct";
    customQuizFeedback.textContent = "Bonne réponse !";
  } else {
    selectedOption.classList.add("is-wrong");
    customQuizFeedback.className = "quiz-feedback is-wrong";
    customQuizFeedback.textContent = "Ce n’est pas la bonne réponse. La réponse correcte est indiquée en vert.";
  }
  customQuizRoundScore.textContent = String(customQuizCorrectAnswers);
  customQuizNextButton.disabled = false;
}

function isCorrectCustomOption(option, question) {
  if (question.kind === "consonant") return option.dataset.consonant === question.letter;
  if (question.type === "sound") return option.dataset.answer === question.transliteration;
  return customQuizItems.some((item) => item.kind === question.kind && item.series === question.series &&
    item.transliteration === question.transliteration && item.letter === option.dataset.answer);
}

function validateCustomDrawing(isCorrect) {
  if (!customQuizDrawingRevealed || customQuizQuestionAnswered) return;
  customQuizQuestionAnswered = true;
  const question = customQuizQuestions[customQuizQuestionIndex];
  if (isCorrect) {
    customQuizCorrectAnswers += 1;
    customQuizFeedback.className = "quiz-feedback drawing-feedback is-correct";
    customQuizFeedback.textContent = "Bien joué ! Ta validation est prise en compte.";
  } else {
    customQuizFeedback.className = "quiz-feedback drawing-feedback is-wrong";
    customQuizFeedback.textContent = "À revoir : cette réponse ne compte pas dans ton score.";
  }
  customQuizRoundScore.textContent = String(customQuizCorrectAnswers);
  customQuizSelfAssessment.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  advanceCustomQuiz();
}

function advanceCustomQuiz() {
  if (customQuizQuestionIndex < customQuizQuestions.length - 1) {
    customQuizQuestionIndex += 1;
    showCustomQuizQuestion();
    return;
  }

  customQuizSession.hidden = true;
  customQuizResults.hidden = false;
  document.querySelector("#custom-quiz-results-heading").textContent = `Fin de la série (${customQuizQuestions.length} questions).`;
  document.querySelector("#custom-quiz-result-score").textContent = `${customQuizCorrectAnswers} / ${customQuizQuestions.length}`;
}

populateConsonantGrid(customLetterSelectionGrid, { interactive: true });
populateConsonantGrid(customLetterAnswerGrid, { interactive: true });
populateConsonantGrid(customSoundAnswerGrid, { interactive: true, optionMode: "sound" });
customLetterSelectionGrid.querySelectorAll(".quiz-option").forEach((option) => {
  option.dataset.customId = `consonant-${option.dataset.consonant}`;
  option.setAttribute("aria-pressed", "true");
  option.classList.add("is-selected");
});
customQuizItems.filter(({ kind }) => kind !== "consonant").forEach((item) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiz-option digit-quiz-option";
  button.dataset.customId = item.id;
  button.setAttribute("aria-pressed", "false");
  const glyph = document.createElement("span");
  glyph.className = "independent-vowel-glyph";
  glyph.lang = "km";
  glyph.textContent = item.letter;
  const label = document.createElement("span");
  label.className = "independent-vowel-transcription";
  label.textContent = item.kind === "vowel" ? `${item.series === "light" ? "â" : "ô"} · ${item.transliteration}` : item.transliteration;
  button.append(glyph, label);
  document.querySelector(item.kind === "vowel" ? "#custom-vowel-selection-grid" : "#custom-independent-selection-grid").append(button);
});

customQuizSelections.addEventListener("click", (event) => {
  const option = event.target.closest(".quiz-option");
  if (!option) return;
  const selected = option.getAttribute("aria-pressed") !== "true";
  option.setAttribute("aria-pressed", String(selected));
  option.classList.toggle("is-selected", selected);
  updateCustomQuizSetup();
});

document.querySelector("#custom-letters-select-all").addEventListener("click", () => setCustomLetterSelection(true));
document.querySelector("#custom-letters-deselect-all").addEventListener("click", () => setCustomLetterSelection(false));
customQuizTypeInputs.forEach((input) => input.addEventListener("change", updateCustomQuizSetup));
customQuizQuestionCountInput.addEventListener("input", updateCustomQuizSetup);
customQuizLaunchButton.addEventListener("click", startCustomQuiz);
customQuizNextButton.addEventListener("click", advanceCustomQuiz);
document.querySelector("#custom-quiz-restart").addEventListener("click", resetCustomQuizSession);

customLetterAnswerGrid.addEventListener("click", (event) => {
  const selectedOption = event.target.closest(".quiz-option");
  if (!selectedOption || selectedOption.disabled || customQuizQuestionAnswered) return;
  const question = customQuizQuestions[customQuizQuestionIndex];
  completeCustomChoice(isCorrectCustomOption(selectedOption, question), selectedOption, customLetterAnswerGrid);
});
customSoundAnswerGrid.addEventListener("click", (event) => {
  const selectedOption = event.target.closest(".quiz-option");
  if (!selectedOption || selectedOption.disabled || customQuizQuestionAnswered) return;
  const question = customQuizQuestions[customQuizQuestionIndex];
  completeCustomChoice(isCorrectCustomOption(selectedOption, question), selectedOption, customSoundAnswerGrid);
});

customQuizCanvas.addEventListener("pointerdown", (event) => {
  if (customQuizQuestionAnswered || customQuizDrawingRevealed || customQuizDrawingPointerActive) return;
  event.preventDefault();
  customQuizCanvas.setPointerCapture(event.pointerId);
  const bounds = customQuizCanvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * customQuizCanvas.width;
  const y = ((event.clientY - bounds.top) / bounds.height) * customQuizCanvas.height;
  customQuizDrawingContext.beginPath();
  customQuizDrawingContext.moveTo(x, y);
  customQuizDrawingPointerId = event.pointerId;
  customQuizDrawingCurrentStroke = [x, y];
  customQuizDrawingStrokes.push(customQuizDrawingCurrentStroke);
  customQuizDrawingUndoneStrokes.length = 0;
  customQuizDrawingPointerActive = true;
  customQuizDrawingHasStroke = true;
  customQuizClearButton.disabled = false;
  customQuizRevealButton.disabled = false;
  updateCustomQuizDrawingHistoryButtons();
  customQuizFeedback.textContent = "Ton tracé est prêt : révèle la lettre pour t’auto-évaluer.";
});
customQuizCanvas.addEventListener("pointermove", (event) => {
  if (!customQuizDrawingPointerActive || event.pointerId !== customQuizDrawingPointerId) return;
  const bounds = customQuizCanvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) / bounds.width) * customQuizCanvas.width;
  const y = ((event.clientY - bounds.top) / bounds.height) * customQuizCanvas.height;
  customQuizDrawingCurrentStroke.push(x, y);
  customQuizDrawingContext.lineTo(x, y);
  customQuizDrawingContext.stroke();
});
["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
  customQuizCanvas.addEventListener(eventName, (event) => {
    if (event.pointerId !== customQuizDrawingPointerId) return;
    customQuizDrawingPointerActive = false;
    customQuizDrawingPointerId = null;
    customQuizDrawingCurrentStroke = null;
    updateCustomQuizDrawingHistoryButtons();
  });
});
customQuizClearButton.addEventListener("click", clearCustomDrawing);
customQuizUndoButton.addEventListener("click", () => {
  if (customQuizDrawingPointerActive || customQuizDrawingRevealed || customQuizQuestionAnswered ||
      customQuizDrawingStrokes.length === 0) return;
  customQuizDrawingUndoneStrokes.push(customQuizDrawingStrokes.pop());
  redrawCanvasStrokes(customQuizCanvas, customQuizDrawingContext, customQuizDrawingStrokes);
  customQuizDrawingHasStroke = customQuizDrawingStrokes.length > 0;
  customQuizClearButton.disabled = !customQuizDrawingHasStroke;
  customQuizRevealButton.disabled = !customQuizDrawingHasStroke;
  updateCustomQuizDrawingHistoryButtons();
});
customQuizRedoButton.addEventListener("click", () => {
  if (customQuizDrawingPointerActive || customQuizDrawingRevealed || customQuizQuestionAnswered ||
      customQuizDrawingUndoneStrokes.length === 0) return;
  customQuizDrawingStrokes.push(customQuizDrawingUndoneStrokes.pop());
  redrawCanvasStrokes(customQuizCanvas, customQuizDrawingContext, customQuizDrawingStrokes);
  customQuizDrawingHasStroke = customQuizDrawingStrokes.length > 0;
  customQuizClearButton.disabled = !customQuizDrawingHasStroke;
  customQuizRevealButton.disabled = !customQuizDrawingHasStroke;
  updateCustomQuizDrawingHistoryButtons();
});
customQuizRevealButton.addEventListener("click", () => {
  if (!customQuizDrawingHasStroke || customQuizDrawingRevealed || customQuizQuestionAnswered) return;
  customQuizDrawingRevealed = true;
  customQuizDrawingPointerActive = false;
  customQuizDrawingPointerId = null;
  customQuizDrawingCurrentStroke = null;
  const question = customQuizQuestions[customQuizQuestionIndex];
  if (question.kind === "consonant") renderConsonantWithSubscript(customQuizRevealedLetter, question.letter);
  else customQuizRevealedLetter.textContent =
    [...new Set(customQuizItems.filter((item) => item.kind === question.kind && item.series === question.series &&
      item.transliteration === question.transliteration).map((item) => item.letter))].join(" / ");
  customQuizRevealedLetter.classList.toggle("has-custom-la-subscript", question.kind === "consonant" && question.letter === "ឡ");
  customQuizRevealedLetter.hidden = false;
  customQuizClearButton.disabled = true;
  customQuizRevealButton.hidden = true;
  updateCustomQuizDrawingHistoryButtons();
  customQuizSelfAssessment.hidden = false;
  customQuizFeedback.textContent = "Compare ton tracé à la lettre révélée.";
});
document.querySelector("#custom-quiz-correct").addEventListener("click", () => validateCustomDrawing(true));
document.querySelector("#custom-quiz-incorrect").addEventListener("click", () => validateCustomDrawing(false));
updateCustomQuizSetup();

const khmerDigits = khmerNumberSets[0].numbers.map(([digit, spelling, transliteration, value]) => ({
  digit,
  spelling,
  transliteration,
  value,
}));
const validKhmerDigits = new Set(khmerDigits.map(({ value }) => value));
const digitQuizStorageKeys = {
  found: "khmer-digits-found-v1",
  seen: "khmer-digits-seen-v1",
  missed: "khmer-digits-missed-v1",
  previous: "khmer-digits-previous-quiz-v1",
};
const digitQuizStorageNotice = document.querySelector("#digit-quiz-storage-notice");
const digitDrawingStorageNotice = document.querySelector("#digit-drawing-storage-notice");

function loadDigitList(key, label, defaultValue = []) {
  try {
    const savedValue = progressStorage.getItem(key);
    if (savedValue === null) return defaultValue;
    const parsedValue = JSON.parse(savedValue);
    if (!Array.isArray(parsedValue) || parsedValue.length > khmerDigits.length ||
        parsedValue.some((value) => !validKhmerDigits.has(value)) ||
        new Set(parsedValue).size !== parsedValue.length) {
      throw new TypeError(`Les données de ${label} ne sont pas valides.`);
    }
    return parsedValue;
  } catch {
    showStorageNotice(`Les données de ${label} n’ont pas pu être lues. Elles seront suivies pour cette session seulement.`, digitQuizStorageNotice);
    return [];
  }
}

const digitQuizFoundDigits = new Set(loadDigitList(digitQuizStorageKeys.found, "progression des chiffres"));
const digitQuizSeenDigits = new Set(loadDigitList(digitQuizStorageKeys.seen, "historique des chiffres"));
const digitQuizMissedDigits = new Set(loadDigitList(
  digitQuizStorageKeys.missed,
  "chiffres à revoir",
  [...digitQuizSeenDigits].filter((value) => !digitQuizFoundDigits.has(value)),
));
let digitQuizPrevious = loadDigitList(digitQuizStorageKeys.previous, "série précédente des chiffres");
let digitQuizQuestions = [];
let digitQuizQuestionIndex = 0;
let digitQuizCorrectAnswers = 0;
let digitQuizQuestionAnswered = false;

function updateDigitQuizProgress() {
  const foundCount = digitQuizFoundDigits.size;
  const percentage = Math.round((foundCount / khmerDigits.length) * 100);
  document.querySelector("#digit-quiz-found-count").textContent = `${foundCount} / ${khmerDigits.length}`;
  document.querySelector("#digit-quiz-found-percent").textContent = `${percentage}%`;
  document.querySelector("#digit-quiz-list-found-count").textContent = `${foundCount} / ${khmerDigits.length}`;
  document.querySelector("#digit-quiz-list-found-percent").textContent = `${percentage}%`;
  document.querySelector("#digit-quiz-progress-bar").style.width = `${percentage}%`;
  document.querySelector("#digit-quiz-progress-track").setAttribute("aria-valuenow", String(foundCount));
  document.querySelector("#digit-quiz-reset").disabled = foundCount === 0 && digitQuizSeenDigits.size === 0;
}

function saveDigitQuizState() {
  try {
    progressStorage.setItem(digitQuizStorageKeys.found, JSON.stringify([...digitQuizFoundDigits]));
    progressStorage.setItem(digitQuizStorageKeys.seen, JSON.stringify([...digitQuizSeenDigits]));
    progressStorage.setItem(digitQuizStorageKeys.missed, JSON.stringify([...digitQuizMissedDigits]));
    progressStorage.setItem(digitQuizStorageKeys.previous, JSON.stringify(digitQuizPrevious));
  } catch {
    showStorageNotice("La progression des chiffres n’a pas pu être sauvegardée sur cet appareil.", digitQuizStorageNotice);
  }
  updateOverviewModuleStats();
}

function getNextDigits() {
  return khmerDigits.filter(({ value }) => !digitQuizSeenDigits.has(value) || digitQuizMissedDigits.has(value));
}

function updateDigitQuizContinuationOptions() {
  const remaining = getNextDigits().length;
  const newQuizButton = document.querySelector("#digit-quiz-new-unseen");
  const replayButton = document.querySelector("#digit-quiz-replay");
  newQuizButton.textContent = `Nouveaux chiffres (${remaining} restants)`;
  newQuizButton.disabled = remaining === 0;
  replayButton.disabled = digitQuizPrevious.length === 0;
  document.querySelector("#digit-quiz-continuation-prompt").textContent = remaining === 0
    ? "Tous les chiffres ont déjà été proposés. Tu peux générer une série aléatoire ou rejouer la précédente."
    : "Que veux-tu faire ensuite ?";
}

function renderDigitQuizOptions() {
  const answerGrid = document.querySelector("#digit-quiz-answer-grid");
  answerGrid.replaceChildren();
  shuffleConsonants(khmerDigits).forEach(({ digit, value }) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "quiz-option digit-quiz-option";
    option.dataset.value = String(value);
    option.setAttribute("aria-label", `Chiffre khmer ${digit}`);
    option.setAttribute("aria-pressed", "false");
    const glyph = document.createElement("span");
    glyph.className = "digit-quiz-glyph";
    glyph.lang = "km";
    glyph.textContent = digit;
    option.append(glyph);
    answerGrid.append(option);
  });
}

function showDigitQuizQuestion() {
  const question = digitQuizQuestions[digitQuizQuestionIndex];
  digitQuizQuestionAnswered = false;
  document.querySelector("#digit-quiz-round-counter").textContent =
    `${digitQuizQuestionIndex + 1} / ${digitQuizQuestions.length}`;
  document.querySelector("#digit-quiz-prompt").textContent = String(question.value);
  const feedback = document.querySelector("#digit-quiz-feedback");
  feedback.className = "quiz-feedback";
  feedback.textContent = "Choisis le chiffre khmer correspondant.";
  document.querySelector("#digit-quiz-next").disabled = true;
  renderDigitQuizOptions();

  if (!digitQuizSeenDigits.has(question.value)) {
    digitQuizSeenDigits.add(question.value);
    saveDigitQuizState();
    updateDigitQuizProgress();
  }
}

function startDigitQuiz(mode = "unseen") {
  if (mode === "replay") {
    digitQuizQuestions = digitQuizPrevious
      .map((value) => khmerDigits.find((digit) => digit.value === value))
      .filter(Boolean);
  } else if (mode === "random") {
    digitQuizQuestions = shuffleConsonants(khmerDigits);
  } else {
    digitQuizQuestions = shuffleConsonants(getNextDigits());
  }

  digitQuizQuestionIndex = 0;
  digitQuizCorrectAnswers = 0;
  if (digitQuizQuestions.length === 0) {
    document.querySelector("#digit-quiz-session").hidden = true;
    document.querySelector("#digit-quiz-results").hidden = false;
    document.querySelector("#digit-quiz-results-heading").textContent = "Tous les chiffres ont déjà été trouvés aujourd’hui.";
    document.querySelector("#digit-quiz-result-score").textContent = `0 / ${khmerDigits.length}`;
    updateDigitQuizContinuationOptions();
    return;
  }

  document.querySelector("#digit-quiz-session").hidden = false;
  document.querySelector("#digit-quiz-results").hidden = true;
  showDigitQuizQuestion();
}

function resetDigitQuizProgress() {
  if (!window.confirm("Réinitialiser la progression et l’historique du quiz des chiffres ?")) return;
  digitQuizFoundDigits.clear();
  digitQuizSeenDigits.clear();
  digitQuizMissedDigits.clear();
  digitQuizPrevious = [];
  updateDigitQuizProgress();
  try {
    Object.values(digitQuizStorageKeys).forEach((key) => progressStorage.removeItem(key));
    digitQuizStorageNotice.hidden = true;
  } catch {
    showStorageNotice("La progression du quiz a été réinitialisée pour cette session, mais les données locales n’ont pas pu être effacées.", digitQuizStorageNotice);
  }
  clearQuizCompletionDate("fiche-chiffres-5");
  updateOverviewModuleStats();
}

document.querySelector("#digit-quiz-answer-grid").addEventListener("click", (event) => {
  const selectedOption = event.target.closest(".digit-quiz-option");
  if (!selectedOption || digitQuizQuestionAnswered) return;
  digitQuizQuestionAnswered = true;
  const question = digitQuizQuestions[digitQuizQuestionIndex];
  const isCorrect = Number(selectedOption.dataset.value) === question.value;
  document.querySelectorAll("#digit-quiz-answer-grid .digit-quiz-option").forEach((option) => {
    option.disabled = true;
    option.classList.remove("is-correct", "is-wrong");
    if (Number(option.dataset.value) === question.value) option.classList.add("is-correct");
  });
  selectedOption.setAttribute("aria-pressed", "true");
  const feedback = document.querySelector("#digit-quiz-feedback");
  if (isCorrect) {
    digitQuizCorrectAnswers += 1;
    feedback.className = "quiz-feedback is-correct";
    feedback.textContent = "Bien joué !";
    const wasFound = digitQuizFoundDigits.has(question.value);
    const wasMissed = digitQuizMissedDigits.delete(question.value);
    if (!wasFound) {
      digitQuizFoundDigits.add(question.value);
      updateDigitQuizProgress();
    }
    if (!wasFound || wasMissed) saveDigitQuizState();
    if (!wasFound && digitQuizFoundDigits.size === khmerDigits.length) {
      recordQuizCompletion("fiche-chiffres-5");
    }
  } else {
    selectedOption.classList.add("is-wrong");
    feedback.className = "quiz-feedback is-wrong";
    feedback.textContent = `Raté. Le bon chiffre khmer était ${question.digit}.`;
    if (!digitQuizMissedDigits.has(question.value)) {
      digitQuizMissedDigits.add(question.value);
      saveDigitQuizState();
    }
  }
  document.querySelector("#digit-quiz-next").disabled = false;
});

document.querySelector("#digit-quiz-next").addEventListener("click", () => {
  if (document.querySelector("#digit-quiz-session").hidden || !digitQuizQuestionAnswered) return;
  if (digitQuizQuestionIndex < digitQuizQuestions.length - 1) {
    digitQuizQuestionIndex += 1;
    showDigitQuizQuestion();
    return;
  }
  digitQuizPrevious = digitQuizQuestions.map(({ value }) => value);
  saveDigitQuizState();
  document.querySelector("#digit-quiz-session").hidden = true;
  document.querySelector("#digit-quiz-results").hidden = false;
  document.querySelector("#digit-quiz-results-heading").textContent =
    `Fin de la série (${digitQuizQuestions.length} questions).`;
  document.querySelector("#digit-quiz-result-score").textContent =
    `${digitQuizCorrectAnswers} / ${digitQuizQuestions.length}`;
  recordCompletedQuizRound("fiche-chiffres-5", digitQuizCorrectAnswers, digitQuizQuestions.length);
  updateDigitQuizContinuationOptions();
});
document.querySelector("#digit-quiz-reset").addEventListener("click", resetDigitQuizProgress);
document.querySelector("#digit-quiz-new-unseen").addEventListener("click", () => startDigitQuiz("unseen"));
document.querySelector("#digit-quiz-new-random").addEventListener("click", () => startDigitQuiz("random"));
document.querySelector("#digit-quiz-replay").addEventListener("click", () => startDigitQuiz("replay"));
updateDigitQuizProgress();
updateDigitQuizContinuationOptions();

const digitDrawingStorageKeys = {
  found: "khmer-digit-drawing-found-v1",
  seen: "khmer-digit-drawing-seen-v1",
  missed: "khmer-digit-drawing-missed-v1",
  previous: "khmer-digit-drawing-previous-quiz-v1",
};
const digitDrawingFoundDigits = new Set(loadDigitList(digitDrawingStorageKeys.found, "progression des tracés"));
const digitDrawingSeenDigits = new Set(loadDigitList(digitDrawingStorageKeys.seen, "historique des tracés"));
const digitDrawingMissedDigits = new Set(loadDigitList(
  digitDrawingStorageKeys.missed,
  "tracés à revoir",
  [...digitDrawingSeenDigits].filter((value) => !digitDrawingFoundDigits.has(value)),
));
let digitDrawingPrevious = loadDigitList(digitDrawingStorageKeys.previous, "série précédente des tracés");
let digitDrawingQuestions = [];
let digitDrawingQuestionIndex = 0;
let digitDrawingCorrectAnswers = 0;
let digitDrawingQuestionAnswered = false;
let digitDrawingPointerActive = false;
let digitDrawingHasStroke = false;
let digitDrawingRevealed = false;
let digitDrawingAdvanceTimeout = null;
let digitDrawingAdvancePending = false;
let digitDrawingPointerId = null;
let digitDrawingCurrentStroke = null;
const digitDrawingStrokes = [];
const digitDrawingUndoneStrokes = [];
const digitDrawingCanvas = document.querySelector("#digit-drawing-canvas");
const digitDrawingContext = digitDrawingCanvas.getContext("2d");
if (!digitDrawingContext) throw new Error("La zone de dessin des chiffres n’a pas pu être initialisée.");
digitDrawingContext.lineWidth = 14;
digitDrawingContext.lineCap = "round";
digitDrawingContext.lineJoin = "round";
digitDrawingContext.strokeStyle = "#dce8d4";

function updateDigitDrawingHistoryButtons() {
  const locked = digitDrawingPointerActive || digitDrawingRevealed || digitDrawingQuestionAnswered;
  document.querySelector("#digit-drawing-undo").disabled = locked || digitDrawingStrokes.length === 0;
  document.querySelector("#digit-drawing-redo").disabled = locked || digitDrawingUndoneStrokes.length === 0;
}

function updateDigitDrawingProgress() {
  const foundCount = digitDrawingFoundDigits.size;
  const percentage = Math.round((foundCount / khmerDigits.length) * 100);
  document.querySelector("#digit-drawing-found-count").textContent = `${foundCount} / ${khmerDigits.length}`;
  document.querySelector("#digit-drawing-found-percent").textContent = `${percentage}%`;
  document.querySelector("#digit-drawing-list-found-count").textContent = `${foundCount} / ${khmerDigits.length}`;
  document.querySelector("#digit-drawing-list-found-percent").textContent = `${percentage}%`;
  document.querySelector("#digit-drawing-progress-bar").style.width = `${percentage}%`;
  document.querySelector("#digit-drawing-progress-track").setAttribute("aria-valuenow", String(foundCount));
  document.querySelector("#digit-drawing-reset").disabled = foundCount === 0 && digitDrawingSeenDigits.size === 0;
}

function saveDigitDrawingState() {
  try {
    progressStorage.setItem(digitDrawingStorageKeys.found, JSON.stringify([...digitDrawingFoundDigits]));
    progressStorage.setItem(digitDrawingStorageKeys.seen, JSON.stringify([...digitDrawingSeenDigits]));
    progressStorage.setItem(digitDrawingStorageKeys.missed, JSON.stringify([...digitDrawingMissedDigits]));
    progressStorage.setItem(digitDrawingStorageKeys.previous, JSON.stringify(digitDrawingPrevious));
  } catch {
    showStorageNotice("La progression des tracés n’a pas pu être sauvegardée sur cet appareil.", digitDrawingStorageNotice);
  }
  updateOverviewModuleStats();
}

function getNextDigitDrawings() {
  return khmerDigits.filter(({ value }) =>
    !digitDrawingSeenDigits.has(value) || digitDrawingMissedDigits.has(value)
  );
}

function updateDigitDrawingContinuationOptions() {
  const remaining = getNextDigitDrawings().length;
  document.querySelector("#digit-drawing-new-unseen").textContent = `Nouveaux chiffres (${remaining} restants)`;
  document.querySelector("#digit-drawing-new-unseen").disabled = remaining === 0;
  document.querySelector("#digit-drawing-replay").disabled = digitDrawingPrevious.length === 0;
  document.querySelector("#digit-drawing-continuation-prompt").textContent = remaining === 0
    ? "Tous les chiffres ont déjà été proposés. Tu peux générer une série aléatoire ou rejouer la précédente."
    : "Que veux-tu faire ensuite ?";
}

function clearDigitDrawingCanvas() {
  const capturedPointerId = digitDrawingPointerId;
  digitDrawingPointerActive = false;
  digitDrawingPointerId = null;
  digitDrawingCurrentStroke = null;
  if (capturedPointerId !== null && digitDrawingCanvas.hasPointerCapture(capturedPointerId)) {
    digitDrawingCanvas.releasePointerCapture(capturedPointerId);
  }
  digitDrawingContext.clearRect(0, 0, digitDrawingCanvas.width, digitDrawingCanvas.height);
  digitDrawingContext.beginPath();
  digitDrawingStrokes.length = 0;
  digitDrawingUndoneStrokes.length = 0;
  digitDrawingHasStroke = false;
  document.querySelector("#digit-drawing-clear").disabled = true;
  document.querySelector("#digit-drawing-reveal").disabled = true;
  updateDigitDrawingHistoryButtons();
  if (!digitDrawingQuestionAnswered) {
    const feedback = document.querySelector("#digit-drawing-feedback");
    feedback.className = "quiz-feedback drawing-feedback";
    feedback.textContent = "Trace le chiffre khmer correspondant au nombre affiché.";
  }
}

function showDigitDrawingQuestion() {
  const question = digitDrawingQuestions[digitDrawingQuestionIndex];
  if (digitDrawingAdvanceTimeout !== null) {
    window.clearTimeout(digitDrawingAdvanceTimeout);
    digitDrawingAdvanceTimeout = null;
  }
  digitDrawingQuestionAnswered = false;
  digitDrawingPointerActive = false;
  digitDrawingRevealed = false;
  document.querySelector("#digit-drawing-round-counter").textContent =
    `${digitDrawingQuestionIndex + 1} / ${digitDrawingQuestions.length}`;
  document.querySelector("#digit-drawing-prompt").textContent = String(question.value);
  const target = document.querySelector("#digit-drawing-target");
  target.textContent = question.digit;
  target.hidden = true;
  document.querySelector("#digit-drawing-assessment").hidden = true;
  document.querySelector("#digit-drawing-accept").disabled = false;
  document.querySelector("#digit-drawing-reject").disabled = false;
  document.querySelector("#digit-drawing-reveal").hidden = false;
  const feedback = document.querySelector("#digit-drawing-feedback");
  feedback.className = "quiz-feedback drawing-feedback";
  feedback.textContent = "Trace le chiffre khmer correspondant au nombre affiché.";
  clearDigitDrawingCanvas();

  if (!digitDrawingSeenDigits.has(question.value)) {
    digitDrawingSeenDigits.add(question.value);
    saveDigitDrawingState();
    updateDigitDrawingProgress();
  }
}

function startDigitDrawingQuiz(mode = "unseen") {
  if (mode === "replay") {
    digitDrawingQuestions = digitDrawingPrevious
      .map((value) => khmerDigits.find((digit) => digit.value === value))
      .filter(Boolean);
  } else if (mode === "random") {
    digitDrawingQuestions = shuffleConsonants(khmerDigits);
  } else {
    digitDrawingQuestions = shuffleConsonants(getNextDigitDrawings());
  }
  digitDrawingQuestionIndex = 0;
  digitDrawingCorrectAnswers = 0;
  if (digitDrawingQuestions.length === 0) {
    document.querySelector("#digit-drawing-session").hidden = true;
    document.querySelector("#digit-drawing-results").hidden = false;
    document.querySelector("#digit-drawing-results-heading").textContent =
      "Tous les chiffres ont déjà été trouvés aujourd’hui.";
    document.querySelector("#digit-drawing-result-score").textContent = `0 / ${khmerDigits.length}`;
    updateDigitDrawingContinuationOptions();
    return;
  }
  document.querySelector("#digit-drawing-session").hidden = false;
  document.querySelector("#digit-drawing-results").hidden = true;
  showDigitDrawingQuestion();
}

function resetDigitDrawingProgress() {
  if (!window.confirm("Réinitialiser la progression et l’historique du quiz de tracé des chiffres ?")) return;
  digitDrawingFoundDigits.clear();
  digitDrawingSeenDigits.clear();
  digitDrawingMissedDigits.clear();
  digitDrawingPrevious = [];
  updateDigitDrawingProgress();
  try {
    Object.values(digitDrawingStorageKeys).forEach((key) => progressStorage.removeItem(key));
    digitDrawingStorageNotice.hidden = true;
  } catch {
    showStorageNotice("La progression des tracés a été réinitialisée pour cette session, mais les données locales n’ont pas pu être effacées.", digitDrawingStorageNotice);
  }
  clearQuizCompletionDate("fiche-chiffres-6");
  updateOverviewModuleStats();
}

function getDigitDrawingPoint(event) {
  const bounds = digitDrawingCanvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * digitDrawingCanvas.width,
    y: ((event.clientY - bounds.top) / bounds.height) * digitDrawingCanvas.height,
  };
}

function revealDigitDrawingTarget() {
  if (!digitDrawingHasStroke || digitDrawingRevealed || digitDrawingQuestionAnswered) return;
  digitDrawingRevealed = true;
  digitDrawingPointerActive = false;
  digitDrawingPointerId = null;
  digitDrawingCurrentStroke = null;
  document.querySelector("#digit-drawing-target").hidden = false;
  document.querySelector("#digit-drawing-clear").disabled = true;
  document.querySelector("#digit-drawing-reveal").disabled = true;
  document.querySelector("#digit-drawing-reveal").hidden = true;
  document.querySelector("#digit-drawing-assessment").hidden = false;
  updateDigitDrawingHistoryButtons();
  const feedback = document.querySelector("#digit-drawing-feedback");
  feedback.className = "quiz-feedback drawing-feedback";
  feedback.textContent = "Ton tracé correspond-il au chiffre affiché ?";
}

function advanceDigitDrawingQuiz() {
  if (document.querySelector("#digit-drawing-session").hidden || !digitDrawingQuestionAnswered) return;
  if (digitDrawingQuestionIndex < digitDrawingQuestions.length - 1) {
    digitDrawingQuestionIndex += 1;
    showDigitDrawingQuestion();
    return;
  }
  digitDrawingPrevious = digitDrawingQuestions.map(({ value }) => value);
  saveDigitDrawingState();
  document.querySelector("#digit-drawing-session").hidden = true;
  document.querySelector("#digit-drawing-results").hidden = false;
  document.querySelector("#digit-drawing-results-heading").textContent =
    `Fin de la série (${digitDrawingQuestions.length} tracés).`;
  document.querySelector("#digit-drawing-result-score").textContent =
    `${digitDrawingCorrectAnswers} / ${digitDrawingQuestions.length}`;
  recordCompletedQuizRound("fiche-chiffres-6", digitDrawingCorrectAnswers, digitDrawingQuestions.length);
  updateDigitDrawingContinuationOptions();
}

function validateDigitDrawing(matchesTarget) {
  if (!digitDrawingRevealed || digitDrawingQuestionAnswered) return;
  digitDrawingQuestionAnswered = true;
  digitDrawingPointerActive = false;
  const question = digitDrawingQuestions[digitDrawingQuestionIndex];
  const feedback = document.querySelector("#digit-drawing-feedback");
  if (matchesTarget) {
    digitDrawingCorrectAnswers += 1;
    feedback.className = "quiz-feedback drawing-feedback is-correct";
    feedback.textContent = "Bien joué ! Ton tracé a été validé.";
    const wasFound = digitDrawingFoundDigits.has(question.value);
    const wasMissed = digitDrawingMissedDigits.delete(question.value);
    if (!wasFound) {
      digitDrawingFoundDigits.add(question.value);
      updateDigitDrawingProgress();
    }
    if (!wasFound || wasMissed) saveDigitDrawingState();
    if (!wasFound && digitDrawingFoundDigits.size === khmerDigits.length) {
      recordQuizCompletion("fiche-chiffres-6");
    }
  } else {
    feedback.className = "quiz-feedback drawing-feedback is-wrong";
    feedback.textContent = "Tracé refusé : il sera proposé à nouveau.";
    if (!digitDrawingMissedDigits.has(question.value)) {
      digitDrawingMissedDigits.add(question.value);
      saveDigitDrawingState();
    }
  }
  document.querySelector("#digit-drawing-accept").disabled = true;
  document.querySelector("#digit-drawing-reject").disabled = true;
  digitDrawingAdvanceTimeout = window.setTimeout(() => {
    digitDrawingAdvanceTimeout = null;
    if (studyTimePausedForSync) digitDrawingAdvancePending = true;
    else advanceDigitDrawingQuiz();
  }, 700);
}

digitDrawingCanvas.addEventListener("pointerdown", (event) => {
  if (digitDrawingQuestionAnswered || digitDrawingRevealed || digitDrawingPointerActive) return;
  event.preventDefault();
  digitDrawingCanvas.setPointerCapture(event.pointerId);
  const point = getDigitDrawingPoint(event);
  digitDrawingContext.beginPath();
  digitDrawingContext.moveTo(point.x, point.y);
  digitDrawingPointerId = event.pointerId;
  digitDrawingCurrentStroke = [point.x, point.y];
  digitDrawingStrokes.push(digitDrawingCurrentStroke);
  digitDrawingUndoneStrokes.length = 0;
  digitDrawingPointerActive = true;
  digitDrawingHasStroke = true;
  document.querySelector("#digit-drawing-clear").disabled = false;
  document.querySelector("#digit-drawing-reveal").disabled = false;
  updateDigitDrawingHistoryButtons();
});
digitDrawingCanvas.addEventListener("pointermove", (event) => {
  if (!digitDrawingPointerActive || event.pointerId !== digitDrawingPointerId) return;
  const point = getDigitDrawingPoint(event);
  digitDrawingCurrentStroke.push(point.x, point.y);
  digitDrawingContext.lineTo(point.x, point.y);
  digitDrawingContext.stroke();
});
["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
  digitDrawingCanvas.addEventListener(eventName, (event) => {
    if (event.pointerId !== digitDrawingPointerId) return;
    digitDrawingPointerActive = false;
    digitDrawingPointerId = null;
    digitDrawingCurrentStroke = null;
    updateDigitDrawingHistoryButtons();
  });
});
document.querySelector("#digit-drawing-clear").addEventListener("click", clearDigitDrawingCanvas);
document.querySelector("#digit-drawing-undo").addEventListener("click", () => {
  if (digitDrawingPointerActive || digitDrawingRevealed || digitDrawingQuestionAnswered || digitDrawingStrokes.length === 0) return;
  digitDrawingUndoneStrokes.push(digitDrawingStrokes.pop());
  redrawCanvasStrokes(digitDrawingCanvas, digitDrawingContext, digitDrawingStrokes);
  digitDrawingHasStroke = digitDrawingStrokes.length > 0;
  document.querySelector("#digit-drawing-clear").disabled = !digitDrawingHasStroke;
  document.querySelector("#digit-drawing-reveal").disabled = !digitDrawingHasStroke;
  updateDigitDrawingHistoryButtons();
});
document.querySelector("#digit-drawing-redo").addEventListener("click", () => {
  if (digitDrawingPointerActive || digitDrawingRevealed || digitDrawingQuestionAnswered || digitDrawingUndoneStrokes.length === 0) return;
  digitDrawingStrokes.push(digitDrawingUndoneStrokes.pop());
  redrawCanvasStrokes(digitDrawingCanvas, digitDrawingContext, digitDrawingStrokes);
  digitDrawingHasStroke = digitDrawingStrokes.length > 0;
  document.querySelector("#digit-drawing-clear").disabled = !digitDrawingHasStroke;
  document.querySelector("#digit-drawing-reveal").disabled = !digitDrawingHasStroke;
  updateDigitDrawingHistoryButtons();
});
document.querySelector("#digit-drawing-reveal").addEventListener("click", revealDigitDrawingTarget);
document.querySelector("#digit-drawing-accept").addEventListener("click", () => validateDigitDrawing(true));
document.querySelector("#digit-drawing-reject").addEventListener("click", () => validateDigitDrawing(false));
document.querySelector("#digit-drawing-reset").addEventListener("click", resetDigitDrawingProgress);
document.querySelector("#digit-drawing-new-unseen").addEventListener("click", () => startDigitDrawingQuiz("unseen"));
document.querySelector("#digit-drawing-new-random").addEventListener("click", () => startDigitDrawingQuiz("random"));
document.querySelector("#digit-drawing-replay").addEventListener("click", () => startDigitDrawingQuiz("replay"));
updateDigitDrawingProgress();
updateDigitDrawingContinuationOptions();

const extraQuizItems = createExtraQuizItems();
const extraQuizControllers = initializeExtraQuizzes(extraQuizItems);

const vocabularyItems = (() => {
  const words = new Map();
  const addWord = (khmer, french, pronunciation) => {
    if (!khmer || !french || !pronunciation) throw new Error("Une entrée du quiz de vocabulaire est incomplète.");
    const word = words.get(khmer) || { khmer, translations: [], pronunciation };
    french.split(",").map((part) => part.trim()).filter(Boolean).forEach((part) => {
      if (!word.translations.some((existing) => existing.toLocaleLowerCase("fr") === part.toLocaleLowerCase("fr"))) {
        word.translations.push(part);
      }
    });
    words.set(khmer, word);
  };
  document.querySelectorAll("#page-fiche-vocabulaire-11 [aria-labelledby='geography-physical-heading'] .vocabulary-card").forEach((card) => {
    addWord(card.querySelector(".vocabulary-khmer").textContent.trim(),
      card.querySelector(".vocabulary-pronunciation + p").textContent.trim(), card.dataset.pronunciationApi);
  });
  document.querySelectorAll("#page-fiche-vocabulaire-11 .geography-table tbody tr").forEach((row) => {
    addWord(row.cells[0].textContent.trim(), row.cells[2].textContent.trim(), row.dataset.pronunciationApi);
  });
  document.querySelectorAll("#page-fiche-vocabulaire-10 .city-name-table tbody tr").forEach((row) => {
    addWord(row.cells[0].textContent.trim(), row.cells[1].childNodes[0].textContent.trim(), row.cells[2].textContent.trim());
  });
  const items = [...words.values()].map(({ khmer, translations, pronunciation }) =>
    ({ khmer, french: translations.join(" / "), pronunciation }));
  if (items.length < 10 || new Set(items.map(({ french }) => french)).size < 10) {
    throw new Error("Le quiz de vocabulaire nécessite au moins dix traductions distinctes.");
  }
  return items;
})();

function createVocabularyQuiz({ id, prefix, storageKey, items }) {
  const page = document.querySelector(`#page-${id}`);
  const get = (name) => page.querySelector(`#${prefix}-${name}`);
  const notice = get("notice");
  const answerGrid = get("answers");
  const nextButton = get("next");
  const session = get("session");
  const results = get("results");
  if (new Set(items.map((item) => item.khmer)).size < 10 ||
      new Set(items.map((item) => item.french)).size < 10) {
    throw new Error(`Le quiz ${id} nécessite au moins dix mots et traductions distincts.`);
  }
  const questionsByKey = new Map(items.flatMap((item) => ["khmer", "french"].map((direction) => {
    const key = `${direction}:${item.khmer}`;
    return [key, { key, item, direction }];
  })));
  const found = new Set();
  const seen = new Set();
  const missed = new Set();
  let previous = [];
  let questions = [];
  let index = 0;
  let score = 0;
  let answered = false;
  let storageReadable = true;

  function load() {
    let saved;
    try {
      const value = progressStorage.getItem(storageKey);
      saved = value === null ? { found: [], seen: [], missed: [], previous: [] } : JSON.parse(value);
      for (const key of ["found", "seen", "missed", "previous"]) {
        if (!Array.isArray(saved[key]) || saved[key].some((item) => typeof item !== "string") ||
            new Set(saved[key]).size !== saved[key].length ||
            (key === "previous" && saved[key].length !== 0 && saved[key].length !== 10)) {
          throw new TypeError("Données de quiz invalides.");
        }
      }
      if (["found", "seen", "missed", "previous"].some((key) => saved[key].some((id) => !questionsByKey.has(id)))) {
        showStorageNotice("Le vocabulaire a changé : les anciennes entrées absentes ne sont plus suivies.", notice);
      }
      found.clear();
      seen.clear();
      missed.clear();
      storageReadable = true;
      saved.found.filter((id) => questionsByKey.has(id)).forEach((id) => found.add(id));
      saved.seen.filter((id) => questionsByKey.has(id)).forEach((id) => seen.add(id));
      saved.missed.filter((id) => questionsByKey.has(id)).forEach((id) => missed.add(id));
      previous = saved.previous.every((id) => questionsByKey.has(id)) ? saved.previous : [];
    } catch (error) {
      storageReadable = false;
      showStorageNotice("La progression de ce quiz n’a pas pu être lue. Elle sera suivie pour cette session seulement.", notice);
      found.clear();
      seen.clear();
      missed.clear();
      previous = [];
    }
  }

  function persist() {
    if (!storageReadable) return;
    try {
      progressStorage.setItem(storageKey, JSON.stringify({
        found: [...found], seen: [...seen], missed: [...missed], previous,
      }));
    } catch (error) {
      showStorageNotice("La progression de ce quiz n’a pas pu être enregistrée sur cet appareil.", notice);
    }
  }

  function updateProgress() {
    const total = questionsByKey.size;
    const percent = Math.round(found.size / total * 100);
    get("count").textContent = `${found.size} / ${total}`;
    get("percent").textContent = `${percent}%`;
    document.querySelector(`#${prefix}-list-count`).textContent = `${found.size} / ${total}`;
    document.querySelector(`#${prefix}-list-percent`).textContent = `${percent}%`;
    get("bar").style.width = `${percent}%`;
    const track = get("track");
    track.setAttribute("aria-valuemax", String(total));
    track.setAttribute("aria-valuenow", String(found.size));
    document.querySelector(`#${prefix}-reset`).disabled = seen.size === 0 && found.size === 0;
    get("replay").disabled = previous.length !== 10;
  }

  function showQuestion() {
    const question = questions[index];
    const target = question.direction === "khmer" ? "khmer" : "french";
    const prompt = target === "khmer" ? "french" : "khmer";
    const choicesByText = new Map();
    const translations = question.item.french.toLocaleLowerCase("fr").split(/\s+\/\s+/);
    shuffleConsonants(items).forEach((item) => {
      const ambiguous = item.french.toLocaleLowerCase("fr").split(/\s+\/\s+/)
        .some((translation) => translations.includes(translation));
      if (!ambiguous && item[target] !== question.item[target] && !choicesByText.has(item[target])) {
        choicesByText.set(item[target], item);
      }
    });
    if (choicesByText.size < 9) throw new Error("Pas assez de réponses distinctes pour le quiz de vocabulaire.");
    const choices = shuffleConsonants([question.item, ...[...choicesByText.values()].slice(0, 9)]);
    get("round").textContent = `${index + 1} / 10`;
    get("label").textContent = target === "khmer"
      ? "QUEL EST LE MOT KHMER ?" : "QUELLE EST LA TRADUCTION FRANÇAISE ?";
    const promptElement = get("prompt");
    promptElement.textContent = question.item[prompt];
    promptElement.lang = prompt === "khmer" ? "km" : "fr";
    promptElement.classList.toggle("quiz-letter-prompt", prompt === "khmer");
    const feedback = get("feedback");
    feedback.className = "quiz-feedback";
    feedback.textContent = target === "khmer" ? "Choisis la réponse en khmer." : "Choisis la traduction française.";
    answerGrid.replaceChildren();
    choices.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "quiz-option digit-quiz-option vocabulary-quiz-option";
      button.textContent = item[target];
      button.lang = target === "khmer" ? "km" : "fr";
      button.dataset.answer = item[target];
      button.setAttribute("aria-pressed", "false");
      answerGrid.append(button);
    });
    answered = false;
    nextButton.disabled = true;
    if (!seen.has(question.key)) {
      seen.add(question.key);
      persist();
      updateProgress();
    }
  }

  function start(mode = "unseen") {
    if (mode === "replay") {
      if (previous.length !== 10) return;
      questions = previous.map((key) => questionsByKey.get(key));
    } else {
      const selectedMode = page.querySelector(`input[name='${prefix}-mode']:checked`).value;
      const directions = selectedMode === "mixed"
        ? shuffleConsonants(["khmer", "khmer", "khmer", "khmer", "khmer", "french", "french", "french", "french", "french"])
        : Array(10).fill(selectedMode);
      const usedWords = new Set();
      questions = directions.map((direction) => {
        const candidates = shuffleConsonants(items.filter((item) => !usedWords.has(item.khmer)))
          .map((item) => questionsByKey.get(`${direction}:${item.khmer}`));
        const question = mode === "random" ? candidates[0]
          : candidates.find(({ key }) => !seen.has(key) || missed.has(key)) || candidates[0];
        usedWords.add(question.item.khmer);
        return question;
      });
    }
    index = 0;
    score = 0;
    session.hidden = false;
    results.hidden = true;
    showQuestion();
  }

  answerGrid.addEventListener("click", (event) => {
    const selected = event.target.closest(".quiz-option");
    if (!selected || !answerGrid.contains(selected) || answered) return;
    const question = questions[index];
    const correctAnswer = question.item[question.direction];
    const correct = selected.dataset.answer === correctAnswer;
    answered = true;
    answerGrid.querySelectorAll(".quiz-option").forEach((button) => {
      button.disabled = true;
      if (button.dataset.answer === correctAnswer) button.classList.add("is-correct");
    });
    selected.setAttribute("aria-pressed", "true");
    const feedback = get("feedback");
    feedback.classList.add(correct ? "is-correct" : "is-wrong");
    if (correct) {
      score += 1;
      found.add(question.key);
      missed.delete(question.key);
      feedback.textContent = "Bien joué !";
    } else {
      selected.classList.add("is-wrong");
      missed.add(question.key);
      feedback.textContent = `Raté. La bonne réponse était ${correctAnswer}.`;
    }
    persist();
    updateProgress();
    updateOverviewModuleStats();
    if (correct && found.size === questionsByKey.size) recordQuizCompletion(id);
    nextButton.disabled = false;
  });

  nextButton.addEventListener("click", () => {
    if (!answered || session.hidden) return;
    if (index < 9) {
      index += 1;
      showQuestion();
    } else {
      previous = questions.map(({ key }) => key);
      persist();
      updateProgress();
      session.hidden = true;
      results.hidden = false;
      get("score").textContent = `${score} / 10`;
      recordCompletedQuizRound(id, score, 10);
    }
  });
  page.querySelectorAll(`input[name='${prefix}-mode']`).forEach((input) => {
    input.addEventListener("change", () => start());
  });
  get("unseen").addEventListener("click", () => start());
  get("random").addEventListener("click", () => start("random"));
  get("replay").addEventListener("click", () => start("replay"));
  document.querySelector(`#${prefix}-reset`).addEventListener("click", () => {
    if (!window.confirm("Réinitialiser la progression et l’historique de ce quiz ?")) return;
    clear();
    try {
      progressStorage.removeItem(storageKey);
      storageReadable = true;
      notice.hidden = true;
    } catch (error) {
      showStorageNotice("Le quiz a été réinitialisé pour cette session, mais ses données n’ont pas pu être effacées.", notice);
    }
    updateProgress();
    clearQuizCompletionDate(id);
    updateOverviewModuleStats();
    if (currentPageName === id) start();
  });

  function clear() {
    found.clear();
    seen.clear();
    missed.clear();
    previous = [];
    storageReadable = true;
  }
  load();
  updateProgress();
  return { id, storageKey, start, clear, reload: load, updateProgress, progress: () => found.size / questionsByKey.size };
}

const vocabularyQuizzes = [
  createVocabularyQuiz({ id: "fiche-vocabulaire-quiz", prefix: "vocabulary-quiz",
    storageKey: "khmer-vocabulaire-geographie-quiz-v1", items: vocabularyItems }),
  ...vocabularyQuizDefinitions.map((definition) => createVocabularyQuiz({
    ...definition,
    items: [...document.querySelectorAll(`#page-${definition.source} .vocabulary-card`)].map((card) => {
      const french = card.querySelector(".module-kicker").textContent.trim().toLocaleLowerCase("fr");
      return {
        khmer: card.querySelector(".vocabulary-khmer").textContent.trim(),
        french: french.charAt(0).toLocaleUpperCase("fr") + french.slice(1),
      };
    }),
  })),
];

const vocabularyDrawing = (() => {
  const page = document.querySelector("#page-fiche-vocabulaire-trace");
  const get = (name) => page.querySelector(`#vocabulary-drawing-${name}`);
  const canvas = get("canvas");
  const context = canvas.getContext("2d");
  const notice = get("notice");
  const storageKey = "khmer-vocabulaire-geographie-trace-v1";
  const itemsById = new Map(vocabularyItems.map((item) => [item.khmer, item]));
  const found = new Set();
  const seen = new Set();
  const missed = new Set();
  const strokes = [];
  const undone = [];
  let previous = [];
  let questions = [];
  let index = 0;
  let score = 0;
  let validated = false;
  let answered = false;
  let pointer = null;
  let currentStroke = null;
  let timer = null;
  let pendingAdvance = false;
  let storageReadable = true;

  function load() {
    try {
      const value = progressStorage.getItem(storageKey);
      const saved = value === null ? { found: [], seen: [], missed: [], previous: [] } : JSON.parse(value);
      for (const key of ["found", "seen", "missed", "previous"]) {
        if (!Array.isArray(saved[key]) || saved[key].some((id) => typeof id !== "string") ||
            new Set(saved[key]).size !== saved[key].length ||
            (key === "previous" && saved[key].length !== 0 && saved[key].length !== 10)) {
          throw new TypeError("Données de quiz invalides.");
        }
      }
      if (["found", "seen", "missed", "previous"].some((key) => saved[key].some((id) => !itemsById.has(id)))) {
        showStorageNotice("Le vocabulaire a changé : les anciennes entrées absentes ne sont plus suivies.", notice);
      }
      found.clear();
      seen.clear();
      missed.clear();
      storageReadable = true;
      saved.found.filter((id) => itemsById.has(id)).forEach((id) => found.add(id));
      saved.seen.filter((id) => itemsById.has(id)).forEach((id) => seen.add(id));
      saved.missed.filter((id) => itemsById.has(id)).forEach((id) => missed.add(id));
      previous = saved.previous.every((id) => itemsById.has(id)) ? saved.previous : [];
    } catch (error) {
      clear();
      storageReadable = false;
      showStorageNotice("La progression de ce quiz n’a pas pu être lue. Elle sera suivie pour cette session seulement.", notice);
    }
  }

  function persist() {
    if (!storageReadable) return;
    try {
      progressStorage.setItem(storageKey, JSON.stringify({ found: [...found], seen: [...seen], missed: [...missed], previous }));
    } catch (error) {
      showStorageNotice("La progression de ce quiz n’a pas pu être enregistrée sur cet appareil.", notice);
    }
  }

  function updateProgress() {
    const total = vocabularyItems.length;
    const percent = Math.round(found.size / total * 100);
    get("count").textContent = `${found.size} / ${total}`;
    get("percent").textContent = `${percent}%`;
    document.querySelector("#vocabulary-drawing-list-count").textContent = `${found.size} / ${total}`;
    document.querySelector("#vocabulary-drawing-list-percent").textContent = `${percent}%`;
    get("bar").style.width = `${percent}%`;
    get("track").setAttribute("aria-valuemax", String(total));
    get("track").setAttribute("aria-valuenow", String(found.size));
    document.querySelector("#vocabulary-drawing-reset").disabled = seen.size === 0 && found.size === 0;
    get("replay").disabled = previous.length !== 10;
  }

  function updateButtons() {
    const locked = validated || answered;
    get("undo").disabled = locked || pointer !== null || strokes.length === 0;
    get("redo").disabled = locked || pointer !== null || undone.length === 0;
    get("clear").disabled = locked || strokes.length === 0;
    get("validate").disabled = locked || strokes.length === 0;
  }

  function clearCanvas() {
    const captured = pointer;
    pointer = null;
    currentStroke = null;
    if (captured !== null && canvas.hasPointerCapture(captured)) canvas.releasePointerCapture(captured);
    strokes.length = 0;
    undone.length = 0;
    context.clearRect(0, 0, canvas.width, canvas.height);
    updateButtons();
  }

  function showQuestion() {
    const item = questions[index];
    validated = false;
    answered = false;
    get("round").textContent = `${index + 1} / 10`;
    get("prompt").textContent = item.french;
    get("target").textContent = item.khmer;
    get("target").hidden = true;
    get("pronunciation").textContent = item.pronunciation;
    get("pronunciation").hidden = true;
    get("pronunciation-toggle").textContent = "Afficher prononciation API";
    get("pronunciation-toggle").setAttribute("aria-expanded", "false");
    get("answer-actions").hidden = true;
    get("accept").disabled = false;
    get("reject").disabled = false;
    get("feedback").className = "quiz-feedback drawing-feedback";
    get("feedback").textContent = "Trace le mot à partir de sa traduction, puis valide ton dessin.";
    clearCanvas();
    seen.add(item.khmer);
    persist();
    updateProgress();
  }

  function start(mode = "unseen") {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    pendingAdvance = false;
    if (mode === "replay") {
      if (previous.length !== 10) return;
      questions = previous.map((id) => itemsById.get(id));
    } else {
      const shuffled = shuffleConsonants(vocabularyItems);
      questions = mode === "random" ? shuffled.slice(0, 10) :
        [...shuffled.filter((item) => !seen.has(item.khmer) || missed.has(item.khmer)),
          ...shuffled.filter((item) => seen.has(item.khmer) && !missed.has(item.khmer))].slice(0, 10);
    }
    index = 0;
    score = 0;
    get("session").hidden = false;
    get("results").hidden = true;
    showQuestion();
  }

  function advance() {
    if (!answered || get("session").hidden) return;
    if (index < 9) {
      index += 1;
      showQuestion();
    } else {
      previous = questions.map((item) => item.khmer);
      persist();
      updateProgress();
      get("session").hidden = true;
      get("results").hidden = false;
      get("score").textContent = `${score} / 10`;
      recordCompletedQuizRound("fiche-vocabulaire-trace", score, 10);
    }
  }

  function answer(correct) {
    if (!validated || answered) return;
    answered = true;
    const id = questions[index].khmer;
    if (correct) {
      score += 1;
      found.add(id);
      missed.delete(id);
      if (found.size === vocabularyItems.length) recordQuizCompletion("fiche-vocabulaire-trace");
    } else {
      missed.add(id);
    }
    get("feedback").className = `quiz-feedback drawing-feedback ${correct ? "is-correct" : "is-wrong"}`;
    get("feedback").textContent = correct ? "Bien joué ! Ta validation a été prise en compte." : "Tracé refusé : il sera proposé à nouveau.";
    get("accept").disabled = true;
    get("reject").disabled = true;
    persist();
    updateProgress();
    updateOverviewModuleStats();
    timer = window.setTimeout(() => {
      timer = null;
      if (studyTimePausedForSync) pendingAdvance = true;
      else advance();
    }, 700);
  }

  function point(event) {
    const bounds = canvas.getBoundingClientRect();
    return { x: (event.clientX - bounds.left) / bounds.width * canvas.width,
      y: (event.clientY - bounds.top) / bounds.height * canvas.height };
  }

  context.lineWidth = 14;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#dce8d4";
  canvas.addEventListener("pointerdown", (event) => {
    if (validated || answered || pointer !== null) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    const p = point(event);
    pointer = event.pointerId;
    currentStroke = [p.x, p.y];
    strokes.push(currentStroke);
    undone.length = 0;
    context.beginPath();
    context.moveTo(p.x, p.y);
    updateButtons();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerId !== pointer) return;
    const p = point(event);
    currentStroke.push(p.x, p.y);
    context.lineTo(p.x, p.y);
    context.stroke();
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((eventName) => {
    canvas.addEventListener(eventName, (event) => {
      if (event.pointerId !== pointer) return;
      pointer = null;
      currentStroke = null;
      updateButtons();
    });
  });
  get("undo").addEventListener("click", () => {
    if (pointer !== null || validated || answered || !strokes.length) return;
    undone.push(strokes.pop());
    redrawCanvasStrokes(canvas, context, strokes);
    updateButtons();
  });
  get("redo").addEventListener("click", () => {
    if (pointer !== null || validated || answered || !undone.length) return;
    strokes.push(undone.pop());
    redrawCanvasStrokes(canvas, context, strokes);
    updateButtons();
  });
  get("clear").addEventListener("click", clearCanvas);
  get("pronunciation-toggle").addEventListener("click", () => {
    const show = get("pronunciation").hidden;
    get("pronunciation").hidden = !show;
    get("pronunciation-toggle").textContent = show ? "Masquer prononciation API" : "Afficher prononciation API";
    get("pronunciation-toggle").setAttribute("aria-expanded", String(show));
  });
  get("validate").addEventListener("click", () => {
    if (!strokes.length || validated || answered) return;
    validated = true;
    get("target").hidden = false;
    get("answer-actions").hidden = false;
    get("feedback").textContent = "Ton tracé correspond-il au mot affiché ?";
    updateButtons();
  });
  get("accept").addEventListener("click", () => answer(true));
  get("reject").addEventListener("click", () => answer(false));
  get("unseen").addEventListener("click", () => start());
  get("random").addEventListener("click", () => start("random"));
  get("replay").addEventListener("click", () => start("replay"));
  document.querySelector("#vocabulary-drawing-reset").addEventListener("click", () => {
    if (!window.confirm("Réinitialiser la progression et l’historique de ce quiz ?")) return;
    clear();
    try {
      progressStorage.removeItem(storageKey);
      storageReadable = true;
      notice.hidden = true;
    } catch (error) {
      showStorageNotice("Le quiz a été réinitialisé pour cette session, mais ses données n’ont pas pu être effacées.", notice);
    }
    updateProgress();
    clearQuizCompletionDate("fiche-vocabulaire-trace");
    updateOverviewModuleStats();
    if (currentPageName === "fiche-vocabulaire-trace") start();
  });

  function clear() {
    if (timer !== null) window.clearTimeout(timer);
    timer = null;
    pendingAdvance = false;
    found.clear();
    seen.clear();
    missed.clear();
    previous = [];
    storageReadable = true;
  }
  function resume() {
    if (pendingAdvance) {
      pendingAdvance = false;
      advance();
    }
  }
  load();
  updateProgress();
  return { storageKey, start, clear, reload: load, updateProgress, resume, progress: () => found.size / vocabularyItems.length };
})();

const studyTimeStorageKey = "khmer-study-time-v1";
const completionTrackingStorageKey = "khmer-quiz-completion-tracking-v1";
const studyFiches = [
  { id: "fiche-alphabet-1", number: "01", title: "Découvrir l’écriture khmère", type: "theory", rubric: "alphabet" },
  { id: "fiche-alphabet-2", number: "02", title: "Les consonnes khmères", type: "theory", rubric: "alphabet" },
  { id: "fiche-alphabet-3", number: "03", title: "Devine la lettre", type: "quiz", rubric: "alphabet", tracksMastery: true },
  { id: "fiche-alphabet-4", number: "04", title: "Devine le son", type: "quiz", rubric: "alphabet", tracksMastery: true },
  { id: "fiche-alphabet-5", number: "05", title: "Tracer les consonnes", type: "quiz", rubric: "alphabet", tracksMastery: true },
  { id: "fiche-alphabet-6", number: "06", title: "Les voyelles khmères", type: "theory", rubric: "alphabet" },
  ...extraQuizDefinitions.filter(({ kind }) => kind === "vowel").map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "alphabet", tracksMastery: true })),
  { id: "fiche-alphabet-7", number: "10", title: "Les voyelles complètes / indépendantes", type: "theory", rubric: "alphabet" },
  ...extraQuizDefinitions.filter(({ kind }) => kind === "independent").map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "alphabet", tracksMastery: true })),
  { id: "fiche-alphabet-8", number: "14", title: "Quiz personnalisé", type: "quiz", rubric: "alphabet" },
  { id: "fiche-signe-1", number: "01", title: "Les signes diacritiques de ponctuation", type: "theory", rubric: "signe" },
  ...extraQuizDefinitions.filter(({ kind }) => kind === "punctuation").map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "signe", tracksMastery: true })),
  { id: "fiche-signe-2", number: "04", title: "Les signes diacritiques d’accentuation", type: "theory", rubric: "signe" },
  ...extraQuizDefinitions.filter(({ kind }) => kind === "accentuation").map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "signe", tracksMastery: true })),
  { id: "fiche-signe-3", number: "07", title: "Ä’sada", type: "theory", rubric: "signe" },
  { id: "fiche-signe-4", number: "08", title: "Sagna thiëung kaêk", type: "theory", rubric: "signe" },
  { id: "fiche-signe-5", number: "09", title: "Trreye sap", type: "theory", rubric: "signe" },
  { id: "fiche-signe-6", number: "10", title: "Rro’bate", type: "theory", rubric: "signe" },
  { id: "fiche-signe-7", number: "11", title: "Rrèr mouk", type: "theory", rubric: "signe" },
  { id: "fiche-signe-8", number: "12", title: "Saing’yo", type: "theory", rubric: "signe" },
  { id: "fiche-signe-9", number: "13", title: "Thmègne Kandol", type: "theory", rubric: "signe" },
  { id: "fiche-signe-10", number: "14", title: "Bantà", type: "theory", rubric: "signe" },
  { id: "fiche-signe-11", number: "15", title: "Pä’dè’sète", type: "theory", rubric: "signe" },
  { id: "fiche-signe-12", number: "16", title: "Tiot pi", type: "theory", rubric: "signe" },
  { id: "fiche-chiffres-1", number: "01", title: "Les chiffres et nombres khmers", type: "theory", rubric: "chiffres" },
  { id: "fiche-chiffres-2", number: "02", title: "Les chiffres", type: "theory", rubric: "chiffres" },
  { id: "fiche-chiffres-5", number: "03", title: "Devine le chiffre", type: "quiz", rubric: "chiffres", tracksMastery: true },
  { id: "fiche-chiffres-6", number: "04", title: "Trace le chiffre", type: "quiz", rubric: "chiffres", tracksMastery: true },
  { id: "fiche-chiffres-3", number: "05", title: "Les dizaines", type: "theory", rubric: "chiffres" },
  ...extraQuizDefinitions.filter(({ kind, large }) => kind === "number" && !large).map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "chiffres", tracksMastery: true })),
  { id: "fiche-chiffres-4", number: "08", title: "Les grands nombres", type: "theory", rubric: "chiffres" },
  ...extraQuizDefinitions.filter(({ kind, large }) => kind === "number" && large).map(({ id, number, title }) =>
    ({ id, number, title, type: "quiz", rubric: "chiffres", tracksMastery: true })),
  { id: "fiche-vocabulaire-1", number: "01", title: "Les indispensables", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-quiz-essentiels", number: "02", title: "Les indispensables", type: "quiz", rubric: "vocabulaire", tracksMastery: true },
  { id: "fiche-vocabulaire-9", number: "03", title: "Les mots de l’alphabet", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-quiz-alphabet", number: "04", title: "Les mots de l’alphabet", type: "quiz", rubric: "vocabulaire", tracksMastery: true },
  { id: "fiche-vocabulaire-11", number: "05", title: "Géographie", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-10", number: "06", title: "Pays et villes", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-quiz", number: "07", title: "Géographie, pays et villes", type: "quiz", rubric: "vocabulaire", tracksMastery: true },
  { id: "fiche-vocabulaire-trace", number: "08", title: "Tracer les mots", type: "quiz", rubric: "vocabulaire", tracksMastery: true },
  { id: "fiche-vocabulaire-2", number: "09", title: "Tuk-tuk et déplacements", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-3", number: "10", title: "Négocier un prix", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-4", number: "11", title: "Au restaurant", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-5", number: "12", title: "Au marché", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-6", number: "13", title: "À l’hôtel", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-7", number: "14", title: "Chez le médecin et à la pharmacie", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-vocabulaire-8", number: "15", title: "Urgences", type: "theory", rubric: "vocabulaire" },
  { id: "fiche-phrases-1", number: "01", title: "Se présenter et parler de son origine", type: "theory", rubric: "phrases" },
];
const studyFicheIds = new Set(studyFiches.map(({ id }) => id));
const studyRubrics = [
  { id: "alphabet", title: "Alphabet" },
  { id: "signe", title: "Signe" },
  { id: "chiffres", title: "Chiffres" },
  { id: "vocabulaire", title: "Vocabulaire" },
  { id: "phrases", title: "Phrases" },
];
const quizRubrics = studyRubrics.filter(({ id }) => id === "alphabet" || id === "chiffres");

function createFichePaginationLink(fiche, direction) {
  const isPrevious = direction === "previous";
  const directionText = isPrevious ? "Précédente" : "Suivante";
  const link = document.createElement("a");
  link.className = `fiche-pagination-link fiche-pagination-${direction}`;
  link.href = `#${fiche.id}`;
  link.rel = isPrevious ? "prev" : "next";
  link.setAttribute("aria-label", `Fiche ${directionText.toLowerCase()} : fiche ${fiche.number} — ${fiche.title}`);
  link.title = `Fiche ${fiche.number} — ${fiche.title}`;
  const label = document.createElement("span");
  label.className = "fiche-pagination-direction";
  label.textContent = `Fiche ${directionText.toLowerCase()}`;

  const arrow = document.createElement("span");
  arrow.className = "fiche-pagination-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = isPrevious ? "←" : "→";
  link.append(...(isPrevious ? [arrow, label] : [label, arrow]));
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showPage(fiche.id);
    window.history.replaceState(null, "", `#${fiche.id}`);
  });
  return link;
}

function createFichePagination(fiches, currentIndex, position) {
  const navigation = document.createElement("nav");
  navigation.className = `fiche-pagination fiche-pagination-${position}`;
  navigation.setAttribute("aria-label", "Navigation entre les fiches de la rubrique");

  if (currentIndex > 0) navigation.append(createFichePaginationLink(fiches[currentIndex - 1], "previous"));
  if (currentIndex < fiches.length - 1) navigation.append(createFichePaginationLink(fiches[currentIndex + 1], "next"));
  return navigation;
}

studyRubrics.forEach(({ id }) => {
  const fiches = studyFiches.filter((fiche) => fiche.rubric === id);
  fiches.forEach((fiche, index) => {
    const page = document.querySelector(`[data-view="${fiche.id}"]`);
    if (!page) throw new Error(`La fiche ${fiche.id} est introuvable pour la navigation.`);

    page.prepend(createFichePagination(fiches, index, "top"));
    const footerBackLink = page.querySelector(".back-link:not(.top-back-link)[data-page]");
    if (footerBackLink) {
      footerBackLink.before(createFichePagination(fiches, index, "bottom"));
    } else {
      page.append(createFichePagination(fiches, index, "bottom"));
    }
  });
});

function updateOverviewModuleStats() {
  const quizProgressByFiche = getTrackedQuizProgress();

  studyRubrics.forEach(({ id }) => {
    const fiches = studyFiches.filter(({ rubric }) => rubric === id);
    const quizFiches = fiches.filter(({ type, tracksMastery }) => type === "quiz" && tracksMastery);
    const progress = quizFiches.length === 0
      ? 0
      : quizFiches.reduce((sum, { id: ficheId }) => sum + (quizProgressByFiche.get(ficheId) || 0), 0) / quizFiches.length;
    const countElement = document.querySelector(`#${id}-module-count`);
    const progressElement = document.querySelector(`#${id}-module-quiz-progress`);
    countElement.textContent = `${fiches.length} ${fiches.length === 1 ? "fiche" : "fiches"}`;
    if (progressElement) progressElement.textContent = `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(progress * 100)} %`;
  });
  renderQuizCompletionStats();
}
const studyTimeNotice = document.querySelector("#study-time-notice");
const studyTimeScale = document.querySelector("#study-time-scale");
const studyTimeChart = document.querySelector("#study-time-chart");
const studyTimeTooltip = document.querySelector("#study-time-tooltip");
let currentPageName = null;
let activeStudyFiche = null;
let activeStudyStartedAt = null;

function showStudyTimeNotice(message) {
  studyTimeNotice.textContent = message;
  studyTimeNotice.hidden = false;
}

function createEmptyStudyTimeData() {
  return { days: {} };
}

function loadStudyTimeData() {
  let serialized;
  try {
    serialized = progressStorage.getItem(studyTimeStorageKey);
  } catch {
    showStudyTimeNotice("Le stockage local est inaccessible. Les durées ne pourront pas être conservées sur cet appareil.");
    return createEmptyStudyTimeData();
  }

  if (serialized === null) return createEmptyStudyTimeData();

  let savedData;
  try {
    savedData = JSON.parse(serialized);
  } catch {
    showStudyTimeNotice("Les données de temps enregistrées sont illisibles. Une nouvelle mesure commencera pour cette session.");
    return createEmptyStudyTimeData();
  }

  if (!savedData || typeof savedData !== "object" || !savedData.days || typeof savedData.days !== "object") {
    showStudyTimeNotice("Les données de temps enregistrées sont invalides. Une nouvelle mesure commencera pour cette session.");
    return createEmptyStudyTimeData();
  }

  const days = {};
  for (const [date, records] of Object.entries(savedData.days)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !records || typeof records !== "object") {
      showStudyTimeNotice("Les données de temps enregistrées sont invalides. Une nouvelle mesure commencera pour cette session.");
      return createEmptyStudyTimeData();
    }
    for (const [ficheId, duration] of Object.entries(records)) {
      if (!studyFicheIds.has(ficheId) || !Number.isFinite(duration) || duration < 0) {
        showStudyTimeNotice("Les données de temps enregistrées sont invalides. Une nouvelle mesure commencera pour cette session.");
        return createEmptyStudyTimeData();
      }
    }
    days[date] = records;
  }
  return { days };
}

let studyTimeData = loadStudyTimeData();

function saveStudyTimeData() {
  try {
    progressStorage.setItem(studyTimeStorageKey, JSON.stringify(studyTimeData));
  } catch {
    showStudyTimeNotice("Le navigateur n’a pas pu enregistrer les durées. Elles resteront disponibles jusqu’à la fermeture de cette page.");
  }
}

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const frenchDateFormatter = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Europe/Paris",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function getFrenchDateKey(date) {
  const parts = frenchDateFormatter.formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function isValidDateKey(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function createEmptyQuizCompletionHistory() {
  return {
    quizCompletionDates: {},
    completedDatesByRubric: { alphabet: [], chiffres: [] },
    streakDates: [],
    dailyResetOn: null,
    digitPerfectRounds: { date: null, count: 0 },
    dailyQuizRounds: { date: null, alphabet: 0, chiffres: 0 },
  };
}

function loadQuizCompletionHistory() {
  let serialized;
  try {
    serialized = progressStorage.getItem(completionTrackingStorageKey);
  } catch {
    showStudyTimeNotice("Le stockage local est inaccessible. Les séries ne pourront pas être conservées sur cet appareil.");
    return createEmptyQuizCompletionHistory();
  }
  if (serialized === null) return createEmptyQuizCompletionHistory();

  try {
    const saved = JSON.parse(serialized);
    if (!saved || typeof saved !== "object" || Array.isArray(saved) ||
        !saved.quizCompletionDates || typeof saved.quizCompletionDates !== "object" ||
        Array.isArray(saved.quizCompletionDates) ||
        !saved.completedDatesByRubric || typeof saved.completedDatesByRubric !== "object" ||
        !Array.isArray(saved.streakDates) ||
        (saved.dailyResetOn !== undefined && saved.dailyResetOn !== null && !isValidDateKey(saved.dailyResetOn)) ||
        (saved.digitPerfectRounds !== undefined &&
          (!saved.digitPerfectRounds || typeof saved.digitPerfectRounds !== "object" ||
            (saved.digitPerfectRounds.date !== null && !isValidDateKey(saved.digitPerfectRounds.date)) ||
            !Number.isInteger(saved.digitPerfectRounds.count) || saved.digitPerfectRounds.count < 0 ||
            saved.digitPerfectRounds.count > 5)) ||
        (saved.dailyQuizRounds !== undefined &&
          (!saved.dailyQuizRounds || typeof saved.dailyQuizRounds !== "object" ||
            (saved.dailyQuizRounds.date !== null && !isValidDateKey(saved.dailyQuizRounds.date)) ||
            !Number.isInteger(saved.dailyQuizRounds.alphabet) || saved.dailyQuizRounds.alphabet < 0 ||
            saved.dailyQuizRounds.alphabet > 5 || !Number.isInteger(saved.dailyQuizRounds.chiffres) ||
            saved.dailyQuizRounds.chiffres < 0 || saved.dailyQuizRounds.chiffres > 5))) {
      throw new TypeError("Format de suivi des séries invalide.");
    }

    const quizCompletionDates = {};
    Object.entries(saved.quizCompletionDates).forEach(([quizId, date]) => {
      if (!/^[a-z0-9-]+$/.test(quizId) || !isValidDateKey(date)) {
        throw new TypeError("Date de complétion invalide.");
      }
      quizCompletionDates[quizId] = date;
    });
    const completedDatesByRubric = {};
    quizRubrics.forEach(({ id }) => {
      const dates = saved.completedDatesByRubric[id] || [];
      if (!Array.isArray(dates) || dates.some((date) => !isValidDateKey(date))) {
        throw new TypeError("Historique de complétion invalide.");
      }
      completedDatesByRubric[id] = [...new Set(dates)];
    });
    if (saved.streakDates.some((date) => !isValidDateKey(date))) {
      throw new TypeError("Historique des séries invalide.");
    }

    const digitPerfectRounds = saved.digitPerfectRounds || { date: null, count: 0 };
    return {
      quizCompletionDates,
      completedDatesByRubric,
      streakDates: [...new Set(saved.streakDates)],
      dailyResetOn: saved.dailyResetOn || null,
      digitPerfectRounds,
      dailyQuizRounds: saved.dailyQuizRounds || {
        date: digitPerfectRounds.date,
        alphabet: 0,
        chiffres: digitPerfectRounds.count,
      },
    };
  } catch {
    showStudyTimeNotice("Les données de séries enregistrées sont invalides. Un nouvel historique commencera pour cette session.");
    return createEmptyQuizCompletionHistory();
  }
}

let quizCompletionHistory = loadQuizCompletionHistory();

function getTrackedQuizProgress() {
  return new Map([
    ["fiche-alphabet-3", foundConsonants.size / allConsonants.length],
    ["fiche-alphabet-4", reverseQuizFoundConsonants.size / allConsonants.length],
    ["fiche-alphabet-5", drawingQuizFoundConsonants.size / allConsonants.length],
    ["fiche-chiffres-5", digitQuizFoundDigits.size / khmerDigits.length],
    ["fiche-chiffres-6", digitDrawingFoundDigits.size / khmerDigits.length],
    ...vocabularyQuizzes.map((controller) => [controller.id, controller.progress()]),
    ["fiche-vocabulaire-trace", vocabularyDrawing.progress()],
    ...extraQuizControllers.map((controller) => [controller.id, controller.progress()]),
  ]);
}

function saveQuizCompletionHistory() {
  try {
    progressStorage.setItem(completionTrackingStorageKey, JSON.stringify(quizCompletionHistory));
    return true;
  } catch {
    showStudyTimeNotice("Le navigateur n’a pas pu enregistrer les compteurs et les séries.");
    return false;
  }
}

function getLongestStreak(dates) {
  const orderedDays = [...new Set(dates)]
    .map((date) => Date.parse(`${date}T00:00:00.000Z`) / 86400000)
    .sort((first, second) => first - second);
  let longest = 0;
  let current = 0;
  let previous = null;
  orderedDays.forEach((day) => {
    current = previous !== null && day === previous + 1 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = day;
  });
  return longest;
}

function getCurrentStreak(dates, todayKey = getFrenchDateKey(new Date())) {
  const completedDays = new Set(dates);
  const startDate = new Date(`${todayKey}T00:00:00.000Z`);
  if (!completedDays.has(todayKey)) startDate.setUTCDate(startDate.getUTCDate() - 1);

  let streak = 0;
  while (completedDays.has(startDate.toISOString().slice(0, 10))) {
    streak += 1;
    startDate.setUTCDate(startDate.getUTCDate() - 1);
  }
  return streak;
}

function renderQuizCompletionStats() {
  const trackedQuizzesByRubric = new Map(quizRubrics.map(({ id }) => [
    id,
    studyFiches.filter((fiche) => fiche.rubric === id && fiche.type === "quiz" && fiche.tracksMastery),
  ]));

  quizRubrics.forEach(({ id }) => {
    const quizCount = trackedQuizzesByRubric.get(id).length;
    document.querySelector(`#${id}-completion-count`).textContent =
      String(quizCompletionHistory.completedDatesByRubric[id].length);
    if (id === "chiffres") {
      document.querySelector("#chiffres-completion-caption").textContent = quizCount === 0
        ? "Aucun quiz dans cette rubrique pour l’instant"
        : "Jours où tous les quiz suivis ont atteint 100 %";
    }
  });

  const currentStreak = getCurrentStreak(quizCompletionHistory.streakDates);
  const streakCount = document.querySelector("#quiz-streak-current");
  streakCount.textContent = `${currentStreak} ${currentStreak === 1 ? "jour" : "jours"}`;
  const hasQuizInEachRubric = quizRubrics.every(({ id }) => trackedQuizzesByRubric.get(id).length > 0);
  document.querySelector("#quiz-streak-caption").textContent = hasQuizInEachRubric
    ? "5 quiz Alphabet et 5 quiz Chiffres à au moins 70 %"
    : "La série commencera quand chaque rubrique aura au moins un quiz";
  const today = getFrenchDateKey(new Date());
  const rounds = quizCompletionHistory.dailyQuizRounds;
  const alphabetRounds = rounds.date === today ? rounds.alphabet : 0;
  const chiffresRounds = rounds.date === today ? rounds.chiffres : 0;
  const completedToday = alphabetRounds >= 5 && chiffresRounds >= 5 &&
    quizCompletionHistory.streakDates.includes(today);
  document.querySelectorAll(".progress-preview, .study-streak-stat").forEach((card) => {
    card.classList.toggle("streak-celebrated", completedToday);
  });
  document.querySelector("#alphabet-qualified-rounds").textContent = `Alphabet aujourd’hui : ${alphabetRounds} / 5`;
  document.querySelector("#chiffres-qualified-rounds").textContent = `Chiffres aujourd’hui : ${chiffresRounds} / 5`;
  document.querySelector("#overview-quiz-rounds").textContent =
    `Aujourd’hui : Alphabet ${alphabetRounds} / 5 · Chiffres ${chiffresRounds} / 5`;
  const longestStreak = getLongestStreak(quizCompletionHistory.streakDates);
  document.querySelector("#quiz-streak-record").textContent =
    `Record : ${longestStreak} ${longestStreak === 1 ? "jour" : "jours"}`;
  document.querySelector("#overview-quiz-streak").textContent =
    `${currentStreak} ${currentStreak === 1 ? "jour" : "jours"}`;
}

function recordQuizCompletion(quizId) {
  const quiz = studyFiches.find(({ id, tracksMastery }) => id === quizId && tracksMastery);
  if (!quiz) throw new Error(`Quiz suivi introuvable : ${quizId}`);

  const today = getFrenchDateKey(new Date());
  quizCompletionHistory.quizCompletionDates[quizId] = today;
  updateCompletionHistory(today);
}

function recordCompletedQuizRound(quizId, correctAnswers, totalQuestions) {
  const quiz = studyFiches.find(({ id, type, tracksMastery }) => id === quizId && type === "quiz" && tracksMastery);
  if (!quiz) throw new Error(`Quiz suivi introuvable : ${quizId}`);
  if (!Number.isInteger(correctAnswers) || !Number.isInteger(totalQuestions) ||
      correctAnswers < 0 || totalQuestions < 0 || correctAnswers > totalQuestions) {
    throw new TypeError("Score de quiz invalide.");
  }
  if (!quizRubrics.some(({ id }) => id === quiz.rubric)) return;
  if (totalQuestions === 0 || correctAnswers * 10 < totalQuestions * 7) return;
  const today = getFrenchDateKey(new Date());
  const roundDay = quizCompletionHistory.dailyResetOn;
  checkForFrenchMidnightQuizReset();
  if (roundDay !== today) return;
  const rounds = quizCompletionHistory.dailyQuizRounds;
  if (rounds.date !== today) {
    rounds.date = today;
    rounds.alphabet = 0;
    rounds.chiffres = 0;
  }
  rounds[quiz.rubric] = Math.min(5, rounds[quiz.rubric] + 1);
  updateCompletionHistory(today);
}

function updateCompletionHistory(today) {
  const progressByQuiz = getTrackedQuizProgress();
  const quizzesByRubric = new Map(quizRubrics.map(({ id }) => [
    id,
    studyFiches.filter((fiche) => fiche.rubric === id && fiche.type === "quiz" && fiche.tracksMastery),
  ]));
  const isRubricCompleteToday = (rubricId) => {
    const quizzes = quizzesByRubric.get(rubricId);
    return quizzes.length > 0 && quizzes.every(({ id }) =>
      (progressByQuiz.get(id) || 0) >= 1 && quizCompletionHistory.quizCompletionDates[id] === today
    );
  };

  quizRubrics.forEach(({ id }) => {
    if (!isRubricCompleteToday(id)) return;
    const completedDates = quizCompletionHistory.completedDatesByRubric[id];
    if (!completedDates.includes(today)) completedDates.push(today);
  });

  const rounds = quizCompletionHistory.dailyQuizRounds;
  if (rounds.date === today && rounds.alphabet >= 5 && rounds.chiffres >= 5 &&
      !quizCompletionHistory.streakDates.includes(today)) {
    quizCompletionHistory.streakDates.push(today);
  }
  saveQuizCompletionHistory();
  renderQuizCompletionStats();
}

function clearQuizCompletionDate(quizId) {
  delete quizCompletionHistory.quizCompletionDates[quizId];
  saveQuizCompletionHistory();
  renderQuizCompletionStats();
}

function getExtraQuizControllersForRubric(rubric) {
  return extraQuizControllers.filter(({ id }) =>
    studyFiches.some((fiche) => fiche.id === id && fiche.rubric === rubric)
  );
}

function clearTrackedQuizProgressInMemory(rubric = null) {
  const controllers = rubric ? getExtraQuizControllersForRubric(rubric) : extraQuizControllers;
  controllers.forEach((controller) => controller.clear());
  if (!rubric || rubric === "vocabulaire") {
    vocabularyQuizzes.forEach((controller) => controller.clear());
    vocabularyDrawing.clear();
  }
  if (!rubric || rubric === "alphabet") {
    if (drawingQuizAdvanceTimeout !== null) window.clearTimeout(drawingQuizAdvanceTimeout);
    drawingQuizAdvanceTimeout = null;
    drawingQuizAdvancePending = false;
    foundConsonants.clear();
    seenConsonants.clear();
    missedConsonants.clear();
    previousQuiz = [];
    reverseQuizFoundConsonants.clear();
    reverseQuizSeenConsonants.clear();
    reverseQuizMissedConsonants.clear();
    reverseQuizPrevious = [];
    drawingQuizFoundConsonants.clear();
    drawingQuizSeenConsonants.clear();
    drawingQuizMissedConsonants.clear();
    drawingQuizPrevious = [];
  }
  if (!rubric || rubric === "chiffres") {
    if (digitDrawingAdvanceTimeout !== null) window.clearTimeout(digitDrawingAdvanceTimeout);
    digitDrawingAdvanceTimeout = null;
    digitDrawingAdvancePending = false;
    digitQuizFoundDigits.clear();
    digitQuizSeenDigits.clear();
    digitQuizMissedDigits.clear();
    digitQuizPrevious = [];
    digitDrawingFoundDigits.clear();
    digitDrawingSeenDigits.clear();
    digitDrawingMissedDigits.clear();
    digitDrawingPrevious = [];
  }
}

function updateTrackedQuizProgressViews() {
  extraQuizControllers.forEach((controller) => controller.updateProgress());
  vocabularyQuizzes.forEach((controller) => controller.updateProgress());
  vocabularyDrawing.updateProgress();
  updateExerciseProgress();
  updateContinuationOptions();
  updateReverseQuizProgress();
  updateReverseQuizContinuationOptions();
  updateDrawingQuizProgress();
  updateDrawingQuizContinuationOptions();
  updateDigitQuizProgress();
  updateDigitQuizContinuationOptions();
  updateDigitDrawingProgress();
  updateDigitDrawingContinuationOptions();
  updateOverviewModuleStats();
}

function reloadProgressFromOtherTab() {
  const replaceSet = (set, values) => {
    set.clear();
    values.forEach((value) => set.add(value));
  };
  const consonantGroups = [
    [foundConsonants, seenConsonants, missedConsonants, progressStorageKey, seenStorageKey, missedStorageKey],
    [reverseQuizFoundConsonants, reverseQuizSeenConsonants, reverseQuizMissedConsonants,
      reverseQuizProgressStorageKey, reverseQuizSeenStorageKey, reverseQuizMissedStorageKey],
    [drawingQuizFoundConsonants, drawingQuizSeenConsonants, drawingQuizMissedConsonants,
      drawingQuizProgressStorageKey, drawingQuizSeenStorageKey, drawingQuizMissedStorageKey],
  ];
  consonantGroups.forEach(([found, seen, missed, foundKey, seenKey, missedKey]) => {
    replaceSet(found, loadConsonantList(foundKey, "progression"));
    replaceSet(seen, loadConsonantList(seenKey, "historique"));
    replaceSet(missed, loadConsonantList(missedKey, "éléments à revoir", allConsonants.length,
      [...seen].filter((letter) => !found.has(letter))));
  });
  previousQuiz = loadConsonantList(previousQuizStorageKey, "série précédente", 10);
  reverseQuizPrevious = loadConsonantList(reverseQuizPreviousStorageKey, "série précédente", 10);
  drawingQuizPrevious = loadConsonantList(drawingQuizPreviousStorageKey, "série précédente", 10);
  [
    [digitQuizFoundDigits, digitQuizSeenDigits, digitQuizMissedDigits, digitQuizStorageKeys],
    [digitDrawingFoundDigits, digitDrawingSeenDigits, digitDrawingMissedDigits, digitDrawingStorageKeys],
  ].forEach(([found, seen, missed, keys]) => {
    replaceSet(found, loadDigitList(keys.found, "progression"));
    replaceSet(seen, loadDigitList(keys.seen, "historique"));
    replaceSet(missed, loadDigitList(keys.missed, "éléments à revoir",
      [...seen].filter((digit) => !found.has(digit))));
  });
  digitQuizPrevious = loadDigitList(digitQuizStorageKeys.previous, "série précédente");
  digitDrawingPrevious = loadDigitList(digitDrawingStorageKeys.previous, "série précédente");
  extraQuizControllers.forEach((controller) => controller.reload());
  vocabularyQuizzes.forEach((controller) => controller.reload());
  vocabularyDrawing.reload();
  studyTimeData = loadStudyTimeData();
  quizCompletionHistory = loadQuizCompletionHistory();
  updateTrackedQuizProgressViews();
  vocabularyQuizzes.find((controller) => controller.id === currentPageName)?.start();
  if (currentPageName === "fiche-vocabulaire-trace") vocabularyDrawing.start();
  if (currentPageName === "progression") renderStudyTimeProgress();
  if (currentPageName === "progression-details") renderStudyTimeDetails(getStudyTimeTotals().totals);
}

window.addEventListener("khmer-tab-refresh", reloadProgressFromOtherTab);

const trackedQuizStorageKeysByRubric = {
  alphabet: [
    progressStorageKey, seenStorageKey, missedStorageKey, previousQuizStorageKey,
    reverseQuizProgressStorageKey, reverseQuizSeenStorageKey, reverseQuizMissedStorageKey, reverseQuizPreviousStorageKey,
    drawingQuizProgressStorageKey, drawingQuizSeenStorageKey, drawingQuizMissedStorageKey, drawingQuizPreviousStorageKey,
    ...getExtraQuizControllersForRubric("alphabet").map(({ storageKey }) => storageKey),
  ],
  chiffres: [
    ...Object.values(digitQuizStorageKeys),
    ...Object.values(digitDrawingStorageKeys),
    ...getExtraQuizControllersForRubric("chiffres").map(({ storageKey }) => storageKey),
  ],
  vocabulaire: [...vocabularyQuizzes.map((controller) => controller.storageKey), vocabularyDrawing.storageKey],
};
const trackedQuizStorageKeys = Object.values(trackedQuizStorageKeysByRubric).flat();

document.querySelectorAll("[data-reset-rubric]").forEach((button) => {
  button.addEventListener("click", () => {
    const rubric = button.dataset.resetRubric;
    const title = studyRubrics.find(({ id }) => id === rubric).title;
    if (!window.confirm(`Réinitialiser tous les quiz ${title} ? Les séries et le temps d’étude seront conservés.`)) return;

    clearTrackedQuizProgressInMemory(rubric);
    let storageFailed = false;
    trackedQuizStorageKeysByRubric[rubric].forEach((key) => {
      try {
        progressStorage.removeItem(key);
      } catch {
        storageFailed = true;
      }
    });
    studyFiches
      .filter((fiche) => fiche.rubric === rubric && fiche.type === "quiz" && fiche.tracksMastery)
      .forEach(({ id }) => delete quizCompletionHistory.quizCompletionDates[id]);
    if (!saveQuizCompletionHistory()) storageFailed = true;
    updateTrackedQuizProgressViews();
    const notice = document.querySelector(`#${rubric}-reset-notice`);
    showStorageNotice(storageFailed
      ? "Les quiz ont été réinitialisés pour cette session, mais certaines données n’ont pas pu être effacées ou enregistrées sur cet appareil."
      : `Les quiz ${title} ont été réinitialisés. Les séries et le temps d’étude sont conservés.`, notice);
  });
});

function resetTrackedQuizProgressForNewDay(today, { persist = true } = {}) {
  clearTrackedQuizProgressInMemory();
  if (persist) {
    let storageFailed = false;
    trackedQuizStorageKeys.forEach((key) => {
      try {
        progressStorage.removeItem(key);
      } catch {
        storageFailed = true;
      }
    });
    if (storageFailed) {
      showStudyTimeNotice("Les quiz ont été réinitialisés pour cette session, mais certaines données n’ont pas pu être effacées de cet appareil.");
    }
    studyFiches
      .filter(({ type, tracksMastery }) => type === "quiz" && tracksMastery)
      .forEach(({ id }) => delete quizCompletionHistory.quizCompletionDates[id]);
    quizCompletionHistory.dailyResetOn = today;
    saveQuizCompletionHistory();
  }

  updateTrackedQuizProgressViews();
  if (currentPageName === "fiche-alphabet-3") startQuiz();
  else if (currentPageName === "fiche-alphabet-4") startReverseQuiz();
  else if (currentPageName === "fiche-alphabet-5") startDrawingQuiz();
  else if (currentPageName === "fiche-chiffres-5") startDigitQuiz();
  else if (currentPageName === "fiche-chiffres-6") startDigitDrawingQuiz();
  else if (vocabularyQuizzes.some((controller) => controller.id === currentPageName)) {
    vocabularyQuizzes.find((controller) => controller.id === currentPageName).start();
  }
  else if (currentPageName === "fiche-vocabulaire-trace") vocabularyDrawing.start();
  else extraQuizControllers.find(({ id }) => id === currentPageName)?.start();
}

function checkForFrenchMidnightQuizReset() {
  const today = getFrenchDateKey(new Date());
  if (quizCompletionHistory.dailyResetOn === null) {
    let hasSavedQuizState = false;
    let storageReadFailed = false;
    trackedQuizStorageKeys.forEach((key) => {
      try {
        if (progressStorage.getItem(key) !== null) hasSavedQuizState = true;
      } catch {
        storageReadFailed = true;
      }
    });
    if (storageReadFailed) {
      showStudyTimeNotice("Le stockage local est inaccessible. La remise à zéro quotidienne sera vérifiée à nouveau plus tard.");
    } else if (hasSavedQuizState) {
      resetTrackedQuizProgressForNewDay(today);
    } else {
      quizCompletionHistory.dailyResetOn = today;
      saveQuizCompletionHistory();
    }
  } else if (today > quizCompletionHistory.dailyResetOn) {
    resetTrackedQuizProgressForNewDay(today);
  }
}

function getNextFrenchMidnightTimestamp(now = Date.now()) {
  const today = getFrenchDateKey(new Date(now));
  const tomorrow = new Date(`${today}T00:00:00.000Z`);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowKey = tomorrow.toISOString().slice(0, 10);
  let lowerBound = now;
  let upperBound = now + 48 * 60 * 60 * 1000;
  while (getFrenchDateKey(new Date(upperBound)) < tomorrowKey) {
    upperBound += 24 * 60 * 60 * 1000;
  }
  while (upperBound - lowerBound > 1) {
    const midpoint = Math.floor((lowerBound + upperBound) / 2);
    if (getFrenchDateKey(new Date(midpoint)) < tomorrowKey) lowerBound = midpoint;
    else upperBound = midpoint;
  }
  return upperBound;
}

let frenchMidnightTimer = null;

function scheduleFrenchMidnightQuizReset() {
  if (frenchMidnightTimer !== null) window.clearTimeout(frenchMidnightTimer);
  const delay = Math.max(50, getNextFrenchMidnightTimestamp() - Date.now() + 50);
  frenchMidnightTimer = window.setTimeout(() => {
    if (!studyTimePausedForSync) checkForFrenchMidnightQuizReset();
    scheduleFrenchMidnightQuizReset();
  }, delay);
}

window.addEventListener("storage", (event) => {
  if (event.key !== completionTrackingStorageKey || !event.newValue) return;
  const previousResetDate = quizCompletionHistory.dailyResetOn;
  quizCompletionHistory = loadQuizCompletionHistory();
  const today = getFrenchDateKey(new Date());
  if (quizCompletionHistory.dailyResetOn === today && previousResetDate !== today) {
    resetTrackedQuizProgressForNewDay(today, { persist: false });
  } else {
    renderQuizCompletionStats();
  }
});

function recordActiveStudyTime(now = Date.now()) {
  if (!activeStudyFiche || activeStudyStartedAt === null) return;
  if (now <= activeStudyStartedAt) {
    activeStudyStartedAt = now;
    return;
  }

  let cursor = activeStudyStartedAt;
  while (cursor < now) {
    const currentDay = new Date(cursor);
    const nextDay = new Date(currentDay);
    nextDay.setHours(24, 0, 0, 0);
    const segmentEnd = Math.min(now, nextDay.getTime());
    const date = localDateKey(currentDay);
    const dayRecords = studyTimeData.days[date] || (studyTimeData.days[date] = {});
    dayRecords[activeStudyFiche] = (dayRecords[activeStudyFiche] || 0) + segmentEnd - cursor;
    cursor = segmentEnd;
  }

  activeStudyStartedAt = now;
  saveStudyTimeData();
  if (currentPageName === "progression") renderStudyTimeProgress();
}

function stopActiveStudyTime() {
  recordActiveStudyTime();
  activeStudyFiche = null;
  activeStudyStartedAt = null;
}

let studyTimePausedForSync = false;
window.addEventListener("khmer-sync-pause", () => {
  studyTimePausedForSync = true;
  stopActiveStudyTime();
});
window.addEventListener("khmer-sync-resume", () => {
  studyTimePausedForSync = false;
  checkForFrenchMidnightQuizReset();
  scheduleFrenchMidnightQuizReset();
  window.dispatchEvent(new Event("khmer-tab-resumed"));
  if (drawingQuizAdvancePending) {
    drawingQuizAdvancePending = false;
    advanceDrawingQuiz();
  }
  if (digitDrawingAdvancePending) {
    digitDrawingAdvancePending = false;
    advanceDigitDrawingQuiz();
  }
  vocabularyDrawing.resume();
  startActiveStudyTime(currentPageName);
});

function startActiveStudyTime(pageName) {
  if (
    studyTimePausedForSync
    || !studyFicheIds.has(pageName)
    || document.visibilityState === "hidden"
    || !document.hasFocus()
  ) return;
  if (activeStudyFiche === pageName && activeStudyStartedAt !== null) return;
  activeStudyFiche = pageName;
  activeStudyStartedAt = Date.now();
}

function formatStudyDuration(milliseconds) {
  if (milliseconds > 0 && milliseconds < 60000) return `${Math.ceil(milliseconds / 1000)} s`;
  const totalMinutes = Math.floor(milliseconds / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours} h ${minutes} min`;
}

function formatStudyFicheDuration(milliseconds) {
  if (milliseconds < 3600000) {
    if (milliseconds < 60000) return `${Math.ceil(milliseconds / 1000)} s`;
    return `${Math.floor(milliseconds / 60000)} min`;
  }
  return formatStudyDuration(milliseconds);
}

function formatSummaryStudyDuration(milliseconds) {
  const totalMinutes = Math.floor(milliseconds / 60000);
  const totalHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (totalHours < 24) return `${totalHours} h ${minutes} min`;
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return `${days} j ${hours} h ${minutes} min`;
}

function getStudyTimeTotals() {
  const totals = Object.fromEntries(studyFiches.map(({ id }) => [id, 0]));
  for (const records of Object.values(studyTimeData.days)) {
    for (const [ficheId, duration] of Object.entries(records)) {
      if (Object.hasOwn(totals, ficheId)) totals[ficheId] += duration;
    }
  }
  const total = Object.values(totals).reduce((sum, duration) => sum + duration, 0);
  const theoryTotal = studyFiches
    .filter(({ type }) => type === "theory")
    .reduce((sum, { id }) => sum + totals[id], 0);
  const quizTotal = studyFiches
    .filter(({ type }) => type === "quiz")
    .reduce((sum, { id }) => sum + totals[id], 0);
  return { totals, total, theoryTotal, quizTotal };
}

function dateFromKey(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function periodKeyFromDate(date, scale) {
  if (scale === "day") return localDateKey(date);
  if (scale === "week") {
    const monday = new Date(date);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return localDateKey(monday);
  }
  if (scale === "month") return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  if (scale === "quarter") return `${date.getFullYear()}-Q${Math.floor(date.getMonth() / 3) + 1}`;
  if (scale === "halfyear") return `${date.getFullYear()}-H${Math.floor(date.getMonth() / 6) + 1}`;
  return String(date.getFullYear());
}

function createStudyTimePeriods(scale) {
  const counts = { day: 14, week: 12, month: 12, quarter: 8, halfyear: 8, year: 5 };
  const count = counts[scale] || counts.day;
  const today = new Date();
  let firstPeriod;

  if (scale === "day") {
    firstPeriod = new Date(today.getFullYear(), today.getMonth(), today.getDate() - count + 1);
  } else if (scale === "week") {
    firstPeriod = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7) - 7 * (count - 1));
  } else if (scale === "month") {
    firstPeriod = new Date(today.getFullYear(), today.getMonth() - count + 1, 1);
  } else if (scale === "quarter") {
    firstPeriod = new Date(today.getFullYear(), Math.floor(today.getMonth() / 3) * 3 - 3 * (count - 1), 1);
  } else if (scale === "halfyear") {
    firstPeriod = new Date(today.getFullYear(), Math.floor(today.getMonth() / 6) * 6 - 6 * (count - 1), 1);
  } else {
    firstPeriod = new Date(today.getFullYear() - count + 1, 0, 1);
  }

  const periods = [];
  for (let index = 0; index < count; index += 1) {
    let start = new Date(firstPeriod);
    if (scale === "day") start.setDate(start.getDate() + index);
    else if (scale === "week") start.setDate(start.getDate() + 7 * index);
    else if (scale === "month") start.setMonth(start.getMonth() + index);
    else if (scale === "quarter") start.setMonth(start.getMonth() + 3 * index);
    else if (scale === "halfyear") start.setMonth(start.getMonth() + 6 * index);
    else start.setFullYear(start.getFullYear() + index);
    periods.push({
      key: periodKeyFromDate(start, scale),
      start,
      duration: 0,
      ficheDurations: Object.fromEntries(studyFiches.map(({ id }) => [id, 0])),
    });
  }

  for (const [dateKey, records] of Object.entries(studyTimeData.days)) {
    const date = dateFromKey(dateKey);
    const period = periods.find(({ key }) => key === periodKeyFromDate(date, scale));
    if (period) {
      period.duration += Object.values(records).reduce((sum, duration) => sum + duration, 0);
      for (const [ficheId, duration] of Object.entries(records)) {
        period.ficheDurations[ficheId] += duration;
      }
    }
  }
  return periods;
}

function formatStudyTimeAxisDate(date, scale) {
  if (scale === "day" || scale === "week") {
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(date).replace(".", "");
  }
  if (scale === "month") return new Intl.DateTimeFormat("fr-FR", { month: "short" }).format(date).replace(".", "");
  if (scale === "quarter") return `T${Math.floor(date.getMonth() / 3) + 1} ${String(date.getFullYear()).slice(-2)}`;
  if (scale === "halfyear") return `${Math.floor(date.getMonth() / 6) + 1}${date.getMonth() < 6 ? "er" : "e"} sem. ${String(date.getFullYear()).slice(-2)}`;
  return String(date.getFullYear());
}

function formatStudyTimeTick(milliseconds) {
  if (milliseconds === 0) return "0";
  if (milliseconds < 60000) return `${milliseconds / 1000} s`;
  const minutes = Math.round(milliseconds / 60000);
  if (minutes < 60) return `${minutes} min`;
  if (minutes % 60 === 0) return `${minutes / 60} h`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60}`;
}

function getStudyTimeStep(maxDuration) {
  if (maxDuration === 0) return 15 * 60000;
  const rawStep = maxDuration / 4;
  const steps = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 10800, 21600, 43200, 86400]
    .map((seconds) => seconds * 1000);
  const step = steps.find((value) => value >= rawStep);
  if (step) return step;
  const days = rawStep / 86400000;
  const magnitude = Math.pow(10, Math.floor(Math.log10(days)));
  const normalized = days / magnitude;
  return (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude * 86400000;
}

function appendStudyTimeSvgElement(name, attributes = {}, text = "") {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  if (text) element.textContent = text;
  studyTimeChart.append(element);
  return element;
}

let studyTimeHoveredPoint = null;
let studyTimeFocusedPoint = null;
let studyTimePinnedPoint = null;
let studyTimeVisiblePoint = null;
let studyTimeTooltipHovered = false;
let studyTimeTooltipTimer = null;

function showStudyTimeTooltip(point) {
  if (studyTimeVisiblePoint) studyTimeVisiblePoint.removeAttribute("aria-describedby");
  studyTimeVisiblePoint = point;
  if (!point) {
    studyTimeTooltip.hidden = true;
    return;
  }
  studyTimeTooltip.textContent = point.dataset.tooltip;
  studyTimeTooltip.hidden = false;
  point.setAttribute("aria-describedby", "study-time-tooltip");
  const panel = studyTimeTooltip.parentElement;
  const panelRect = panel.getBoundingClientRect();
  const pointRect = point.getBoundingClientRect();
  const left = pointRect.left + pointRect.width / 2 - panelRect.left - studyTimeTooltip.offsetWidth / 2;
  const top = pointRect.top - panelRect.top - studyTimeTooltip.offsetHeight - 4;
  studyTimeTooltip.style.left = `${Math.max(8, Math.min(left, panel.clientWidth - studyTimeTooltip.offsetWidth - 8))}px`;
  studyTimeTooltip.style.top = `${top >= 0 ? top : pointRect.bottom - panelRect.top + 4}px`;
}

function updateStudyTimeTooltip() {
  if (studyTimeTooltipHovered) return;
  showStudyTimeTooltip(studyTimeHoveredPoint || studyTimeFocusedPoint || studyTimePinnedPoint);
}

function toggleStudyTimeTooltip(point) {
  if (studyTimePinnedPoint) studyTimePinnedPoint.setAttribute("aria-pressed", "false");
  studyTimePinnedPoint = studyTimePinnedPoint === point ? null : point;
  if (studyTimePinnedPoint) studyTimePinnedPoint.setAttribute("aria-pressed", "true");
  updateStudyTimeTooltip();
}

function renderStudyTimeChart() {
  const scale = studyTimeScale.value;
  const periods = createStudyTimePeriods(scale);
  const plot = { left: 58, top: 18, right: 782, bottom: 250 };
  const maxDuration = Math.max(...periods.map(({ duration }) => duration));
  const step = getStudyTimeStep(maxDuration);
  const maxAxis = step * 4;
  const pointX = (index) => plot.left + index * (plot.right - plot.left) / (periods.length - 1);
  const pointY = (duration) => plot.bottom - duration / maxAxis * (plot.bottom - plot.top);

  window.clearTimeout(studyTimeTooltipTimer);
  studyTimeHoveredPoint = null;
  studyTimeFocusedPoint = null;
  studyTimePinnedPoint = null;
  studyTimeTooltipHovered = false;
  showStudyTimeTooltip(null);
  studyTimeChart.replaceChildren();
  appendStudyTimeSvgElement("title", {}, "Temps passé sur les fiches");
  appendStudyTimeSvgElement("desc", {}, `Durée d’apprentissage regroupée ${studyTimeScale.options[studyTimeScale.selectedIndex].text.toLowerCase()}.`);

  for (let tick = 0; tick <= 4; tick += 1) {
    const value = step * tick;
    const y = pointY(value);
    appendStudyTimeSvgElement("line", {
      x1: plot.left,
      y1: y,
      x2: plot.right,
      y2: y,
      class: "study-time-grid-line",
    });
    appendStudyTimeSvgElement("text", {
      x: plot.left - 9,
      y: y + 3,
      class: "study-time-axis-label study-time-y-label",
    }, formatStudyTimeTick(value));
  }

  appendStudyTimeSvgElement("line", {
    x1: plot.left,
    y1: plot.bottom,
    x2: plot.right,
    y2: plot.bottom,
    class: "study-time-axis-line",
  });

  const labelStride = periods.length > 8 ? 2 : 1;
  periods.forEach((period, index) => {
    const x = pointX(index);
    if (index % labelStride === 0 || index === periods.length - 1) {
      appendStudyTimeSvgElement("text", {
        x,
        y: plot.bottom + 25,
        class: "study-time-axis-label study-time-x-label",
      }, formatStudyTimeAxisDate(period.start, scale));
    }
  });

  const linePath = periods.map((period, index) => `${index === 0 ? "M" : "L"} ${pointX(index)} ${pointY(period.duration)}`).join(" ");
  appendStudyTimeSvgElement("path", { d: linePath, class: "study-time-line" });

  periods.forEach((period, index) => {
    const point = appendStudyTimeSvgElement("g", {
      class: "study-time-point-control",
      tabindex: "0",
      role: "button",
      "aria-pressed": "false",
    });
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    marker.setAttribute("cx", pointX(index));
    marker.setAttribute("cy", pointY(period.duration));
    marker.setAttribute("r", "4");
    marker.setAttribute("class", "study-time-point");
    const hitArea = marker.cloneNode();
    hitArea.setAttribute("class", "study-time-point-hit");
    point.append(marker, hitArea);
    const ficheDetails = studyFiches
      .map((fiche, order) => ({ fiche, order, duration: period.ficheDurations[fiche.id] }))
      .filter(({ duration }) => duration > 0)
      .sort((first, second) => second.duration - first.duration || first.order - second.order)
      .map(({ fiche, duration }) => {
        const rubricTitle = studyRubrics.find(({ id }) => id === fiche.rubric).title;
        return `${rubricTitle} / Fiche ${fiche.number} - ${fiche.title} : ${formatStudyFicheDuration(duration)}`;
      });
    const summary = `${formatStudyTimeAxisDate(period.start, scale)} — Temps global : ${formatStudyDuration(period.duration)}`;
    point.dataset.tooltip = [
      summary,
      ...ficheDetails,
    ].join("\n");
    point.setAttribute("aria-label", summary);
    point.addEventListener("mouseenter", () => {
      window.clearTimeout(studyTimeTooltipTimer);
      studyTimeHoveredPoint = point;
      updateStudyTimeTooltip();
    });
    point.addEventListener("mouseleave", () => {
      studyTimeHoveredPoint = null;
      studyTimeTooltipTimer = window.setTimeout(updateStudyTimeTooltip, 150);
    });
    point.addEventListener("focus", () => {
      studyTimeFocusedPoint = point;
      updateStudyTimeTooltip();
    });
    point.addEventListener("blur", () => {
      studyTimeFocusedPoint = null;
      updateStudyTimeTooltip();
    });
    point.addEventListener("click", () => toggleStudyTimeTooltip(point));
    point.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleStudyTimeTooltip(point);
      }
    });
  });

  document.querySelector("#study-time-chart-empty").hidden = getStudyTimeTotals().total > 0;
}

studyTimeTooltip.addEventListener("mouseenter", () => {
  window.clearTimeout(studyTimeTooltipTimer);
  studyTimeTooltipHovered = true;
});
studyTimeTooltip.addEventListener("mouseleave", () => {
  studyTimeTooltipHovered = false;
  updateStudyTimeTooltip();
});
document.addEventListener("pointerdown", (event) => {
  if (!studyTimePinnedPoint || !(event.target instanceof Element) || studyTimeTooltip.contains(event.target) ||
      event.target.closest(".study-time-point-control")) return;
  studyTimePinnedPoint.setAttribute("aria-pressed", "false");
  studyTimePinnedPoint = null;
  updateStudyTimeTooltip();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || studyTimeTooltip.hidden) return;
  if (studyTimePinnedPoint) studyTimePinnedPoint.setAttribute("aria-pressed", "false");
  studyTimePinnedPoint = null;
  studyTimeHoveredPoint = null;
  studyTimeFocusedPoint = null;
  studyTimeTooltipHovered = false;
  showStudyTimeTooltip(null);
});
window.addEventListener("resize", () => {
  if (studyTimeVisiblePoint) showStudyTimeTooltip(studyTimeVisiblePoint);
});

function createStudyTimeLessonRow(fiche, duration) {
  const row = document.createElement("article");
  row.className = "study-time-lesson";
  const copy = document.createElement("div");
  copy.className = "study-time-lesson-copy";
  const name = document.createElement("h3");
  const rubricTitle = studyRubrics.find(({ id }) => id === fiche.rubric).title;
  name.textContent = `${rubricTitle} / Fiche ${fiche.number} - ${fiche.title}`;
  const category = document.createElement("span");
  category.textContent = fiche.type === "theory" ? "Théorie" : "Quiz / test";
  const time = document.createElement("strong");
  time.className = "study-time-lesson-value";
  time.textContent = formatSummaryStudyDuration(duration);
  copy.append(name, category);
  row.append(copy, time);
  return row;
}

function renderStudyTimeDetails(totals) {
  const details = document.querySelector("#study-time-all-lessons");
  details.replaceChildren();
  studyRubrics.forEach(({ id, title }) => {
    const section = document.createElement("section");
    section.className = "study-time-rubric";
    const heading = document.createElement("h2");
    heading.textContent = title;
    section.append(heading);

    const fiches = studyFiches.filter((fiche) => fiche.rubric === id);
    if (fiches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "study-time-rubric-empty";
      empty.textContent = "Aucune fiche n’est encore disponible dans cette rubrique.";
      section.append(empty);
    } else {
      const list = document.createElement("div");
      list.className = "study-time-details-list";
      fiches.forEach((fiche) => list.append(createStudyTimeLessonRow(fiche, totals[fiche.id])));
      section.append(list);
    }
    details.append(section);
  });
}

function renderStudyTimeProgress() {
  const { totals, total, theoryTotal, quizTotal } = getStudyTimeTotals();
  document.querySelector("#study-time-total").textContent = formatSummaryStudyDuration(total);
  document.querySelector("#study-time-theory-total").textContent = formatSummaryStudyDuration(theoryTotal);
  document.querySelector("#study-time-quiz-total").textContent = formatSummaryStudyDuration(quizTotal);

  const lessonList = document.querySelector("#study-time-lesson-list");
  lessonList.replaceChildren();
  studyFiches
    .map((fiche, order) => ({ fiche, order, duration: totals[fiche.id] }))
    .sort((first, second) => second.duration - first.duration || first.order - second.order)
    .slice(0, 5)
    .forEach(({ fiche, duration }) => lessonList.append(createStudyTimeLessonRow(fiche, duration)));
  renderStudyTimeChart();
}

studyTimeScale.addEventListener("change", renderStudyTimeChart);
window.addEventListener("blur", stopActiveStudyTime);
window.addEventListener("focus", () => {
  if (studyTimePausedForSync) return;
  checkForFrenchMidnightQuizReset();
  scheduleFrenchMidnightQuizReset();
  startActiveStudyTime(currentPageName);
});
window.addEventListener("pagehide", () => {
  stopActiveStudyTime();
  window.dispatchEvent(new Event("khmer-sync-flush"));
});
window.addEventListener("pageshow", () => {
  if (studyTimePausedForSync) return;
  checkForFrenchMidnightQuizReset();
  scheduleFrenchMidnightQuizReset();
  startActiveStudyTime(currentPageName);
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    stopActiveStudyTime();
    window.dispatchEvent(new Event("khmer-sync-flush"));
  }
  else {
    if (studyTimePausedForSync) return;
    checkForFrenchMidnightQuizReset();
    scheduleFrenchMidnightQuizReset();
    startActiveStudyTime(currentPageName);
  }
});
window.setInterval(() => {
  if (activeStudyFiche) recordActiveStudyTime();
}, 15000);

const progressDataStorageKeys = [
  progressStorageKey,
  seenStorageKey,
  missedStorageKey,
  previousQuizStorageKey,
  reverseQuizProgressStorageKey,
  reverseQuizSeenStorageKey,
  reverseQuizMissedStorageKey,
  reverseQuizPreviousStorageKey,
  drawingQuizProgressStorageKey,
  drawingQuizSeenStorageKey,
  drawingQuizMissedStorageKey,
  drawingQuizPreviousStorageKey,
  ...Object.values(digitQuizStorageKeys),
  ...Object.values(digitDrawingStorageKeys),
  ...extraQuizControllers.map(({ storageKey }) => storageKey),
  ...vocabularyQuizzes.map((controller) => controller.storageKey),
  vocabularyDrawing.storageKey,
  studyTimeStorageKey,
  completionTrackingStorageKey
];

function exportProgressData() {
  stopActiveStudyTime();
  const data = {};
  progressDataStorageKeys.forEach((key) => {
    const value = progressStorage.getItem(key);
    if (value !== null) data[key] = value;
  });

  const backup = {
    app: "Khmer Real",
    version: 1,
    exportedAt: new Date().toISOString(),
    data
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `khmer-real-progress-${localDateKey(new Date())}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showStudyTimeNotice("Sauvegarde téléchargée. Conserve ce fichier JSON pour restaurer ta progression.");
  startActiveStudyTime(currentPageName);
}

function importProgressData(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const backup = JSON.parse(String(reader.result));
      if (!backup || backup.app !== "Khmer Real" || backup.version !== 1 ||
          !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
        throw new TypeError("Format de sauvegarde invalide.");
      }

      const unknownKeys = Object.keys(backup.data).filter((key) => !progressDataStorageKeys.includes(key));
      if (unknownKeys.length > 0) {
        throw new TypeError("La sauvegarde contient des données inconnues.");
      }

      Object.entries(backup.data).forEach(([key, value]) => {
        if (typeof value !== "string") throw new TypeError("Le contenu de la sauvegarde est invalide.");
        try {
          JSON.parse(value);
        } catch {
          throw new TypeError(`Les données de la sauvegarde sont invalides : ${key}.`);
        }
      });
      if (!window.confirm("Cette sauvegarde remplacera la progression actuelle sur cet appareil et, si tu es connecté, sa version synchronisée. Continuer ?")) return;

      stopActiveStudyTime();
      if (typeof progressStorage.replaceProgress === "function") {
        progressStorage.replaceProgress(backup.data);
      } else {
        progressDataStorageKeys.forEach((key) => progressStorage.removeItem(key));
        Object.entries(backup.data).forEach(([key, value]) => progressStorage.setItem(key, value));
      }
      showStudyTimeNotice("Sauvegarde restaurée. Recharge la page pour appliquer toutes les données.");
      window.setTimeout(() => window.location.reload(), 300);
    } catch (error) {
      showStudyTimeNotice(`Impossible de restaurer la sauvegarde : ${error.message || "fichier invalide"}`);
      startActiveStudyTime(currentPageName);
    } finally {
      document.getElementById("import-progress").value = "";
    }
  };
  reader.onerror = () => showStudyTimeNotice("Impossible de lire le fichier de sauvegarde.");
  reader.readAsText(file);
}

document.getElementById("export-progress").addEventListener("click", exportProgressData);
document.getElementById("import-progress-button").addEventListener("click", () => {
  document.getElementById("import-progress").click();
});
document.getElementById("import-progress").addEventListener("change", (event) => {
  importProgressData(event.target.files && event.target.files[0]);
});

function showPage(pageName) {
  if (!pageNames[pageName]) return;
  checkForFrenchMidnightQuizReset();
  const pageChanged = currentPageName !== pageName;
  if (pageChanged && currentPageName) stopKhmerSpeech();
  if (pageChanged) stopActiveStudyTime();
  currentPageName = pageName;

  pageViews.forEach((view) => {
    const isCurrent = view.dataset.view === pageName;
    view.hidden = !isCurrent;
    view.classList.toggle("is-visible", isCurrent);
  });

  document.querySelectorAll(".nav-link[data-page]").forEach((link) => {
    const isCurrent = link.dataset.page === pageName
      || (pageName.startsWith("fiche-alphabet-") && link.dataset.page === "alphabet")
      || (pageName.startsWith("fiche-signe-") && link.dataset.page === "signe")
      || (pageName.startsWith("fiche-chiffres-") && link.dataset.page === "chiffres")
      || (pageName.startsWith("fiche-vocabulaire-") && link.dataset.page === "vocabulaire")
      || (pageName.startsWith("fiche-phrases-") && link.dataset.page === "phrases")
      || (pageName.startsWith("progression") && link.dataset.page === "progression");
    link.classList.toggle("is-active", isCurrent);
    if (isCurrent) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  breadcrumbCurrent.textContent = pageNames[pageName];
  if (pageName === "fiche-alphabet-3") startQuiz("unseen");
  if (pageName === "fiche-alphabet-4") startReverseQuiz("unseen");
  if (pageName === "fiche-alphabet-5") startDrawingQuiz("unseen");
  if (pageName === "fiche-alphabet-8") resetCustomQuizSession();
  if (pageName === "fiche-chiffres-5") startDigitQuiz("unseen");
  if (pageName === "fiche-chiffres-6") startDigitDrawingQuiz("unseen");
  vocabularyQuizzes.find((controller) => controller.id === pageName)?.start();
  if (pageName === "fiche-vocabulaire-trace") vocabularyDrawing.start();
  const extraQuiz = extraQuizControllers.find(({ id }) => id === pageName);
  if (extraQuiz) extraQuiz.start("unseen");
  if (pageName === "progression") renderStudyTimeProgress();
  if (pageName === "progression-details") renderStudyTimeDetails(getStudyTimeTotals().totals);
  if (pageChanged || !activeStudyFiche) startActiveStudyTime(pageName);
}

navigationLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const pageName = link.dataset.page;
    showPage(pageName);
    window.history.replaceState(null, "", `#${pageName}`);
  });
});

const initialPage = window.location.hash.slice(1);
checkForFrenchMidnightQuizReset();
const todayForNumberQuizMigration = getFrenchDateKey(new Date());
if (quizCompletionHistory.dailyResetOn === todayForNumberQuizMigration) {
  extraQuizControllers
    .filter((controller) => controller.kind === "number" && controller.progress() === 1 &&
      quizCompletionHistory.quizCompletionDates[controller.id] !== todayForNumberQuizMigration)
    .forEach((controller) => recordQuizCompletion(controller.id));
}
scheduleFrenchMidnightQuizReset();
if (pageNames[initialPage]) showPage(initialPage);
updateOverviewModuleStats();
