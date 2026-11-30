/* La Maison de l'IA · scripts du site */
(() => {
  "use strict";

  /* ---------------------------------------------------------
     Configuration
     CONTACT_EMAIL : adresse qui reçoit les diagnostics.
     Tant qu'elle est vide, le bouton copie le résultat au lieu
     d'ouvrir la messagerie.
     --------------------------------------------------------- */
  const CONTACT_EMAIL = "jm.lavallard@gedu.demo.ordisys.fr";

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("menu");
  if (toggle && nav) {
    const label = toggle.querySelector(".sr-only");
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Fermer le menu" : "Ouvrir le menu";
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
    window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches) setOpen(false); });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Diagnostic ---------- */
  const QUESTIONS = [
    {
      id: "q1", text: "À quelle fréquence utilisez-vous un outil d'IA (ChatGPT, Copilot, Gemini, Claude…) ?",
      options: ["Jamais", "Je l'ai testé une ou deux fois", "Quelques fois par mois", "Chaque semaine, ou plus"]
    },
    {
      id: "q2", text: "Savez-vous rédiger une consigne (un « prompt ») qui donne un résultat utile du premier coup ?",
      options: ["Pas du tout", "Rarement, je tâtonne", "Souvent", "Oui, j'ai mes méthodes"]
    },
    {
      id: "q3", text: "Vérifiez-vous les réponses de l'IA avant de les utiliser ?",
      options: ["Je ne savais pas qu'il fallait", "Parfois", "Le plus souvent", "Toujours, avec une méthode"]
    },
    {
      id: "q4", text: "Connaissez-vous les règles à respecter sur les données (confidentialité, données personnelles) ?",
      options: ["Non", "Vaguement", "Les grandes lignes", "Oui, et je les applique"]
    },
    {
      id: "q5", text: "L'IA vous fait-elle déjà gagner du temps sur des tâches précises ?",
      options: ["Non", "Je ne sais pas encore où l'utiliser", "Sur une ou deux tâches", "Sur plusieurs tâches régulières"]
    },
    {
      id: "q6", text: "Dans votre équipe ou votre entourage, l'usage de l'IA est…",
      options: ["Inexistant ou mal vu", "Individuel et discret", "Encouragé mais sans cadre", "Organisé, avec des règles partagées"]
    }
  ];
  const MAX = QUESTIONS.length * 3;

  const LEVELS = [
    { max: 5, name: "Curieux", step: "Jouer",
      text: "Vous débutez, et c'est la meilleure position pour bien démarrer. Nous vous conseillons l'étape « Jouer » : un atelier découverte pour comprendre ce que l'IA sait faire, sans pression et sans jargon." },
    { max: 10, name: "Explorateur", step: "Apprendre",
      text: "Vous avez déjà testé l'IA, mais les résultats restent inégaux. L'étape « Apprendre » vous donnera des méthodes fiables : bien formuler, vérifier, protéger vos données." },
    { max: 14, name: "Praticien", step: "Progresser",
      text: "L'IA fait déjà partie de votre travail. L'étape « Progresser » vous aidera à l'appliquer à vos tâches clés et à mesurer le temps gagné." },
    { max: MAX, name: "Ambassadeur", step: "Se certifier",
      text: "Vous maîtrisez les usages et vous pouvez entraîner les autres. L'étape « Se certifier » valide vos compétences et vous prépare à diffuser les bonnes pratiques autour de vous." }
  ];

  const form = document.getElementById("diag-form");
  const container = document.getElementById("diag-questions");
  if (!form || !container) return;

  // Génère les questions
  QUESTIONS.forEach((q, i) => {
    const fs = document.createElement("fieldset");
    fs.className = "diag-group";
    const legend = document.createElement("legend");
    legend.innerHTML = `<span class="q-num">${i + 1}.</span>`;
    legend.append(document.createTextNode(q.text));
    fs.append(legend);

    const opts = document.createElement("div");
    opts.className = "options";
    q.options.forEach((label, value) => {
      const lab = document.createElement("label");
      lab.className = "option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = q.id;
      input.value = String(value);
      if (value === 0) input.required = true;
      lab.append(input, document.createTextNode(label));
      opts.append(lab);
    });
    fs.append(opts);

    const err = document.createElement("p");
    err.className = "field-error";
    err.dataset.errorFor = q.id;
    err.hidden = true;
    err.textContent = "Choisissez une réponse.";
    fs.append(err);
    container.append(fs);
  });

  const progress = document.getElementById("diag-progress");
  const answered = () => QUESTIONS.filter((q) => form.elements[q.id].value !== "").length;
  const updateProgress = () => {
    const n = answered();
    progress.textContent = `${n} sur ${QUESTIONS.length} réponse${n > 1 ? "s" : ""}`;
  };

  const showError = (name, show) => {
    const el = form.querySelector(`[data-error-for="${name}"]`);
    if (el) el.hidden = !show;
  };

  form.addEventListener("change", (e) => {
    if (e.target.name) showError(e.target.name, false);
    if (e.target.name === "email") e.target.removeAttribute("aria-invalid");
    updateProgress();
  });

  const result = document.getElementById("diag-result");
  const mailBtn = document.getElementById("result-mail");
  let summary = "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstInvalid = null;

    ["profil", ...QUESTIONS.map((q) => q.id)].forEach((name) => {
      const missing = form.elements[name].value === "";
      showError(name, missing);
      if (missing && !firstInvalid) firstInvalid = form.querySelector(`input[name="${name}"]`);
    });

    const email = form.elements.email;
    const emailValue = email.value.trim();
    const emailBad = emailValue !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailValue);
    showError("email", emailBad);
    email.setAttribute("aria-invalid", String(emailBad));
    if (emailBad && !firstInvalid) firstInvalid = email;

    const consent = form.elements.consent;
    const consentMissing = emailValue !== "" && !consent.checked;
    showError("consent", consentMissing);
    if (consentMissing && !firstInvalid) firstInvalid = consent;

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const score = QUESTIONS.reduce((sum, q) => sum + Number(form.elements[q.id].value), 0);
    const level = LEVELS.find((l) => score <= l.max);
    const pct = Math.round((score / MAX) * 100);

    document.getElementById("result-level").textContent = `Niveau ${level.name}`;
    document.getElementById("result-score").textContent = `Score : ${score} sur ${MAX} · étape conseillée : ${level.step}`;
    document.getElementById("result-text").textContent = level.text;

    const name = form.elements.nom.value.trim();
    summary = [
      "Diagnostic IA · La Maison de l'IA",
      "",
      `Nom : ${name || "non renseigné"}`,
      `E-mail : ${emailValue || "non renseigné"}`,
      `Profil : ${form.elements.profil.value}`,
      `Score : ${score}/${MAX} · Niveau ${level.name} · Étape conseillée : ${level.step}`,
      "",
      ...QUESTIONS.map((q, i) => `${i + 1}. ${q.text}\n   → ${q.options[Number(form.elements[q.id].value)]}`)
    ].join("\n");

    if (CONTACT_EMAIL) {
      mailBtn.textContent = "Envoyer mon diagnostic";
      mailBtn.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Diagnostic IA · ${level.name}`)}&body=${encodeURIComponent(summary)}`;
    } else {
      mailBtn.textContent = "Copier mon diagnostic";
      mailBtn.href = "#diag-result";
    }

    result.hidden = false;
    const bar = document.getElementById("result-bar");
    bar.style.width = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = `${pct}%`; }));
    result.focus({ preventScroll: true });
    result.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });

  mailBtn.addEventListener("click", async (e) => {
    if (CONTACT_EMAIL) return;
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(summary);
      mailBtn.textContent = "Diagnostic copié";
    } catch {
      mailBtn.textContent = "Copie impossible sur ce navigateur";
    }
  });

  document.getElementById("diag-reset").addEventListener("click", () => {
    form.reset();
    form.querySelectorAll(".field-error").forEach((el) => { el.hidden = true; });
    result.hidden = true;
    updateProgress();
    form.querySelector("input").focus();
  });

  updateProgress();
})();
