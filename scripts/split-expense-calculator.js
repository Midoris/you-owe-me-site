(function () {
  "use strict";

  const EPSILON = 0.005;
  const MAX_PEOPLE = 12;
  const MAX_EXPENSES = 30;
  const MAX_AMOUNT_MINOR = 100000000; // 1,000,000.00 per expense; at most 30 expenses.
  const locale = document.documentElement?.lang || "en";
  const isArabic = locale === "ar";
  const isFrench = locale === "fr";
  const exampleReplacementConfirmation = new Map([
    ["en", "Load the example? This replaces the people, expenses and currency you entered."],
    ["ar", "سيستبدل المثال بيانات التقسيم الحالية. هل تريد المتابعة؟"],
    ["fr", "Charger l’exemple remplacera les données de votre calcul en cours. Voulez-vous continuer ?"],
    ["pt-BR", "Usar o exemplo vai substituir os dados da sua divisão atual. Quer continuar?"],
  ]).get(locale);
  const isJapanese = locale === "ja";
  const isPortuguese = locale === "pt-BR";
  // Only this reviewed Portuguese calculator opts into the English UI safeguards.
  const isPortugueseOpening = isPortuguese && document.querySelector("#calculator")?.hasAttribute("data-pt-split-opening");
  const guardedInterface = locale === "en" || isPortugueseOpening;
  const isItalian = locale === "it";
  const isPolish = locale === "pl";
  const defaultCurrency = isJapanese ? "円" : isPortuguese ? "R$" : isItalian ? "€" : isPolish ? "zł" : "$";
  const localizedNumberInput = isArabic ? window.UomiArabicNumberInput : isFrench ? window.UomiFrenchNumberInput : isPortuguese ? window.UomiPortugueseNumberInput : isItalian ? window.UomiItalianNumberInput : isPolish ? window.UomiPolishNumberInput : null;
  const localizedStrings = window.UomiSplitExpenseLocales?.[locale];
  // This reviewed English page owns its two result messages; all other pages
  // retain the existing controller copy and locale behavior.
  const englishResultCopyRoot = locale === "en"
    ? document.querySelector('#calculator[data-split-result-copy="top10-20261226"]') : null;
  const englishResultCopyTitle = englishResultCopyRoot?.querySelector("[data-result-app-title]");
  const englishResultCopyMessage = englishResultCopyRoot?.querySelector("[data-result-app-message]");
  const englishResultCopy = englishResultCopyTitle?.textContent.trim()
    && englishResultCopyMessage?.textContent.trim()
    && englishResultCopyTitle.getAttribute("data-split-settled-title")?.trim()
    && englishResultCopyMessage.getAttribute("data-split-settled-message")?.trim()
    ? Object.freeze({
      owed: Object.freeze({ title: englishResultCopyTitle.textContent.trim(), message: englishResultCopyMessage.textContent.trim() }),
      settled: Object.freeze({ title: englishResultCopyTitle.getAttribute("data-split-settled-title"), message: englishResultCopyMessage.getAttribute("data-split-settled-message") }),
    }) : null;
  const CANONICAL_CALCULATOR_URL = localizedStrings
    ? document.querySelector('link[rel="canonical"]').getAttribute("href")
    : "https://you-owe-me.com/tools/split-expense-calculator/";

  const englishCopy = {
    "People ({count}): edit names or remove people": "People ({count}): edit or remove",
    "Split between / included people": "Who shares this expense?",
    "Fair share:": "Share of expenses:",
    "Everyone is settled.": "No reimbursement is needed based on these expenses.",
    "{name} is settled": "{name}: no payment due",
    "Add at least two people to split an expense.": "Keep at least 2 people.",
    "This split is settled. If you share costs again, You Owe Me on iPhone keeps new expenses and repayments in one balance for each person.": "Use You Owe Me for your next shared costs and repayments.",
  };
  function englishOr(message, existingKey) {
    if (isPortugueseOpening && message === "Only complete expenses are included. Complete or remove the other rows before copying or sharing.") {
      return "Complete ou remova as despesas incompletas antes de copiar, compartilhar ou continuar no iPhone.";
    }
    return locale === "en" ? message : translate(existingKey);
  }
  function translate(message, values = {}) {
    const template = localizedStrings?.[message] || (locale === "en" && englishCopy[message]) || message;
    return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
  }
  // Markup isolates rendered tokens; only user-facing plain-text summaries and
  // aria labels need Unicode isolates. Never write them to state/native drafts.
  const ltrKeys = new Set(["amount", "url", "number", "count"]);
  function translatePlain(message, values = {}) {
    if (isPolish && values.amount != null) return translate(message, { ...values, amount: String(values.amount).replace(/[\u00a0\u202f]/g, " ") });
    if (!isArabic && !isFrench) return translate(message, values);
    const isolated = Object.fromEntries(Object.entries(values).map(([key, value]) =>
      [key, `${ltrKeys.has(key) ? "\u2066" : "\u2068"}${value}\u2069`]));
    return translate(message, isolated);
  }
  function setTranslatedContent(parent, message, values = {}) {
    if ((isPortuguese || isItalian || isPolish) && values.amount != null) {
      clearNode(parent);
      const template = localizedStrings?.[message] || message;
      for (const token of template.split(/(\{\w+\})/g)) {
        const key = token.match(/^\{(\w+)\}$/)?.[1];
        if (key === "amount") {
          const amount = document.createElement("span");
          amount.className = "money-token";
          amount.style.whiteSpace = "nowrap";
          amount.textContent = values.amount;
          parent.appendChild(amount);
        } else appendText(parent, key ? values[key] ?? "" : token);
      }
      return;
    }
    if (!isArabic) { parent.textContent = translate(message, values); return; }
    clearNode(parent);
    const template = localizedStrings?.[message] || message;
    const tokens = template.split(/(\{\w+\}|You Owe Me|iPhone|Live Link|Balance Sync)/g);
    for (const token of tokens) {
      const match = token.match(/^\{(\w+)\}$/);
      if (match || ["You Owe Me", "iPhone", "Live Link", "Balance Sync"].includes(token)) {
        const isolate = document.createElement("bdi");
        isolate.setAttribute("dir", !match || ltrKeys.has(match[1]) ? "ltr" : "auto");
        isolate.textContent = match ? values[match[1]] ?? "" : token;
        parent.appendChild(isolate);
      } else appendText(parent, token);
    }
  }
  function transferState(source = state) {
    if (!isArabic && !isFrench && !isPortuguese && !isItalian && !isPolish) return source;
    return { ...source, expenses: source.expenses.map(expense => ({ ...expense,
      amount: localizedNumberInput?.normalizeAmount(expense.amount) ?? "NaN",
    })) };
  }
  // The return snapshot can be reopened in another page language. Restore
  // money from the accepted native draft, never reinterpret another locale's
  // decimal separators. Keep same-language raw fields when they still match.
  function restoreReturnState(snapshot) {
    const previous = snapshot?.state;
    const attempt = snapshot?.transferAttempt;
    if (!previous || typeof previous.currency !== "string" ||
        !Array.isArray(previous.people) || !Array.isArray(previous.expenses) ||
        !Number.isInteger(previous.nextPersonNumber) || previous.nextPersonNumber < 1 ||
        !Number.isInteger(previous.nextExpenseNumber) || previous.nextExpenseNumber < 1 ||
        !previous.people.every(person => typeof person.id === "string" && typeof person.name === "string") ||
        !previous.expenses.every(expense => typeof expense.id === "string" && typeof expense.description === "string" &&
          (typeof expense.amount === "string" || typeof expense.amount === "number") &&
          typeof expense.paidBy === "string" && Array.isArray(expense.includedPeople)) ||
        typeof attempt?.fingerprint !== "string") return null;
    let candidate = previous;
    const rawDraft = window.UomiToolTransfer.prepare(transferState(previous));
    if (!rawDraft || (snapshot.locale && snapshot.locale !== locale) || JSON.stringify(rawDraft) !== attempt.fingerprint ||
        previous.expenses.some(expense => parseAmountMinor(expense.amount) === null)) {
      const accepted = JSON.parse(attempt.fingerprint);
      const people = new Map(accepted.participants.map(person => [person.id, person]));
      const costs = new Map(accepted.costs.map(cost => [cost.id, cost]));
      candidate = { ...previous,
        people: previous.people.map(person => ({ ...person, name: person.name.trim() || people.get(person.id).name })),
        expenses: previous.expenses.map(expense => {
          const cost = costs.get(expense.id);
          if (!Number.isSafeInteger(cost.amount) || cost.amount < 1 || cost.amount > 100000000) throw new Error("Invalid return amount");
          return { ...expense, amount: (cost.amount / 100).toFixed(2), description: expense.description.trim() || cost.label };
        }),
      };
    }
    const restoredDraft = window.UomiToolTransfer.prepare(transferState(candidate));
    if (!restoredDraft || JSON.stringify(restoredDraft) !== attempt.fingerprint) return null;
    return {
      state: { currency: candidate.currency, people: candidate.people, expenses: candidate.expenses,
        nextPersonNumber: candidate.nextPersonNumber, nextExpenseNumber: candidate.nextExpenseNumber, message: "" },
      transferAttempt: /^[a-f0-9]{64}$/.test(attempt.reference)
        ? { fingerprint: attempt.fingerprint, reference: attempt.reference } : null,
    };
  }
  const SPLIT_CALCULATOR_EVENT = "youoweme:split-calculator-event";

  const state = {
    currency: defaultCurrency,
    people: [],
    expenses: [],
    nextPersonNumber: 1,
    nextExpenseNumber: 1,
    message: ""
  };

  const els = {};
  let hasExplicitInteraction = false;
  let resultReadyEmitted = false;
  let meaningfulEdit = false;
  let englishOrigin = "blank";
  let hasEditedStructure = false;
  let transferExposureEmitted = false;
  let transferAttempt = null;
  let transferBusy = false;
  let englishDisplayNames = [];
  let englishMatchingNames = false;
  let englishActionRevision = 0;
  let portugueseCopyBusy = false;
  let portugueseShareBusy = false;

  function makeId(prefix) {
    const random = Math.random().toString(36).slice(2, 8);
    return `${prefix}-${Date.now().toString(36)}-${random}`;
  }

  function createPerson(name) {
    return {
      id: makeId("p"),
      name: name || translate("Person {number}", { number: state.nextPersonNumber++ })
    };
  }

  function createExpense(description, amount, paidBy, includedPeople) {
    return {
      id: makeId("e"),
      description: description || "",
      amount: amount || "",
      paidBy,
      includedPeople: includedPeople ? includedPeople.slice() : state.people.map((person) => person.id)
    };
  }

  function rawPersonName(person, index) {
    const name = (person && person.name ? person.name : "").trim();
    return name || translate("Person {number}", { number: index + 1 });
  }

  // Normalize once per people change/render, not for every expense label.
  // Typed state and native transfer drafts never receive derived labels.
  function refreshEnglishDisplayNames() {
    if (!guardedInterface) return;
    const names = state.people.map(rawPersonName);
    const keyForName = name => name.normalize("NFC").replace(/\s+/gu, " ").toLocaleLowerCase(isPortugueseOpening ? "pt-BR" : "en");
    const keys = names.map(keyForName);
    const counts = new Map();
    keys.forEach(key => counts.set(key, (counts.get(key) || 0) + 1));
    englishMatchingNames = counts.size !== keys.length;
    englishDisplayNames = names.map((name, index) => counts.get(keys[index]) > 1 ? `${name} (${index + 1})` : name);
    // A literal name such as "Alex (1)" can collide with a generated suffix.
    // Numbering all names then guarantees distinct final displayed labels.
    if (new Set(englishDisplayNames.map(keyForName)).size !== names.length) {
      englishDisplayNames = names.map((name, index) => `${name} (${index + 1})`);
    }
  }

  function getPersonName(person, index) {
    return guardedInterface ? englishDisplayNames[index] ?? rawPersonName(person, index) : rawPersonName(person, index);
  }

  function refreshEnglishPeopleLabels() {
    if (!guardedInterface) return;
    els.peopleMessage.textContent = state.message || (englishMatchingNames ? (isPortugueseOpening ? "Nomes iguais recebem o número da pessoa na lista." : "Matching names are numbered.") : "");
    els.peopleList.querySelectorAll(".person-row").forEach((row, index) => {
      row.querySelector("button").setAttribute("aria-label", translatePlain("Remove {name}", { name: getPersonName(state.people[index], index) }));
    });
  }

  function clearEnglishActionStatus() {
    if (!guardedInterface) return;
    englishActionRevision += 1;
    setActionStatus("");
  }

  function setCurrentActionStatus(text, revision) {
    if (!guardedInterface || revision === englishActionRevision) setActionStatus(text);
  }

  function getPersonNameById(id) {
    const index = state.people.findIndex((person) => person.id === id);
    if (index === -1) return translate("Someone");
    return getPersonName(state.people[index], index);
  }

  function sanitizeCurrency(value) {
    const trimmed = String(value || "").trim().slice(0, 6);
    return trimmed || defaultCurrency;
  }

  function parseAmount(value) {
    if (typeof value === "number" && !isFrench && !isPortuguese && !isItalian && !isPolish) return value;
    const normalized = isArabic || isFrench || isPortuguese || isItalian || isPolish
      ? localizedNumberInput?.normalizeAmount(value) ?? ""
      : String(value || "").trim().replace(/,/g, "");
    const amount = Number(normalized);
    return Number.isFinite(amount) ? amount : 0;
  }

  function parseAmountMinor(value) {
    const localized = isArabic || isFrench || isPortuguese || isItalian || isPolish;
    const raw = String(value ?? "").trim();
    if (!localized && raw.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(raw)) return null;
    const normalized = localized ? localizedNumberInput?.normalizeAmount(value) : raw.replace(/,/g, "");
    if (typeof normalized !== "string" || normalized.length > 20 || !/^(?:\d+|\d*\.\d{1,2})$/.test(normalized)) return null;
    const [whole = "", fraction = ""] = normalized.split(".");
    const minor = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    return Number.isSafeInteger(minor) && minor > 0 && minor <= MAX_AMOUNT_MINOR ? minor : null;
  }

  const amountErrors = {
    en: "Enter an amount above 0, up to 1,000,000, with no more than two decimal places.",
    es: "Introduce un importe mayor que cero y de hasta 1.000.000, con un máximo de dos decimales.",
    de: "Gib einen Betrag größer als null und höchstens 1.000.000 mit maximal zwei Dezimalstellen ein.",
    ar: "أدخل مبلغًا أكبر من صفر ولا يتجاوز 1,000,000، وبحد أقصى منزلتين عشريتين.",
    fr: "Saisissez un montant supérieur à zéro, de 1 000 000 maximum, avec au plus deux décimales.",
    ja: "0より大きく1,000,000以下の金額を、小数点以下2桁以内で入力してください。",
    "pt-BR": "Digite um valor maior que zero, de até 1.000.000, com no máximo duas casas decimais.",
    it: "Inserisci un importo maggiore di zero e non superiore a 1.000.000, con al massimo due decimali.",
    pl: "Wpisz kwotę większą od zera, nie większą niż 1 000 000, z maksymalnie dwoma miejscami po przecinku.",
  };
  function expenseIssue(expense, index) {
    const minor = parseAmountMinor(expense.amount);
    if (minor === null) {
      let message = amountErrors[locale] || amountErrors.en;
      if (locale !== "en" && parseAmount(expense.amount) <= 0) message = translate("Enter an amount greater than zero.");
      if (localizedNumberInput && String(expense.amount ?? "").trim()
          && localizedNumberInput.normalizeAmount(expense.amount) == null && localizedStrings?.["Invalid amount format"]) {
        message = localizedStrings["Invalid amount format"];
      }
      return {index, expense, field: "amount", message};
    }
    if (!state.people.some(person => person.id === expense.paidBy)) return {
      index, expense, field: "paid", message: translate("Choose who paid for this expense."),
    };
    if (!state.people.some(person => expense.includedPeople.includes(person.id))) return {
      index, expense, field: "included", message: translate("Select at least one person to share this expense."),
    };
    return null;
  }

  function roundMoney(value) {
    if (Math.abs(value) < EPSILON) return 0;
    return Math.round(value * 100) / 100;
  }

  function formatNumber(value) {
    const rounded = roundMoney(value);
    if (localizedStrings) return new Intl.NumberFormat(isArabic ? "ar-u-nu-latn" : isItalian ? "it-IT" : isPolish ? "pl-PL" : locale, { maximumFractionDigits: 2, ...((isItalian || isPolish) ? { useGrouping: "always" } : {}), ...((isPortuguese || isItalian || isPolish) ? { minimumFractionDigits: 2 } : {}) }).format(rounded);
    if (Number.isInteger(rounded)) return String(rounded);
    return rounded.toFixed(2).replace(/\.?0+$/, "");
  }

  function formatMoney(value) {
    const symbol = sanitizeCurrency(state.currency);
    if (isJapanese) {
      if (symbol === "円") return `${formatNumber(value)}円`;
      if (["¥", "￥", "$", "€", "£"].includes(symbol)) return `${symbol}${formatNumber(value)}`;
      return `${formatNumber(value)} ${symbol}`;
    }
    if ((isItalian && symbol === "€") || (isPolish && symbol === "zł")) return `${formatNumber(value)} ${symbol}`;
    if (isFrench) return `${formatNumber(value)}\u00a0${symbol}`;
    if (locale === "de" || isArabic) return `${formatNumber(value)} ${symbol}`;
    const space = symbol.length > 1 ? " " : "";
    return `${symbol}${space}${formatNumber(value)}`;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function appendText(parent, text) {
    parent.appendChild(document.createTextNode(text));
  }

  function makeField(labelText, input) {
    const wrap = document.createElement("div");
    wrap.className = "field";
    const label = document.createElement("label");
    label.htmlFor = input.id;
    label.textContent = labelText;
    wrap.append(label, input);
    return wrap;
  }

  function makeInput(id, value, type) {
    const input = document.createElement("input");
    input.id = id;
    input.className = "calculator-input";
    input.type = type || "text";
    input.value = value;
    input.autocomplete = "off";
    if (isArabic) input.setAttribute("dir", "auto");
    return input;
  }

  function render() {
    normalizeState();
    refreshEnglishDisplayNames();
    renderPeople();
    renderExpenses();
    renderResults(calculate());
  }

  function normalizeState() {
    const validIds = new Set(state.people.map((person) => person.id));
    state.expenses.forEach((expense) => {
      if (!validIds.has(expense.paidBy)) {
        expense.paidBy = "";
      }
      expense.includedPeople = expense.includedPeople.filter((id) => validIds.has(id));
    });
  }

  function renderPeople() {
    els.peopleSummary.textContent = translate("People ({count}): edit names or remove people", { count: state.people.length });
    clearNode(els.peopleList);
    els.peopleMessage.textContent = state.message || "";

    state.people.forEach((person, index) => {
      const row = document.createElement("div");
      row.className = "person-row";

      const input = makeInput(`person-${person.id}`, person.name, "text");
      input.maxLength = 40;
      input.addEventListener("input", () => {
        person.name = input.value;
        state.message = "";
        normalizeState();
        refreshEnglishDisplayNames();
        refreshEnglishPeopleLabels();
        renderExpenses();
        renderResults(calculate());
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-action";
      remove.setAttribute("aria-label", translatePlain("Remove {name}", { name: getPersonName(person, index) }));
      remove.textContent = translate("Remove");
      remove.addEventListener("click", () => removePerson(person.id));

      row.append(makeField(translate("Person {number}", { number: index + 1 }), input), remove);
      els.peopleList.appendChild(row);
    });
    refreshEnglishPeopleLabels();
  }

  function renderExpenses() {
    clearNode(els.expensesList);

    state.expenses.forEach((expense, expenseIndex) => {
      const card = document.createElement("article");
      card.className = "expense-card";

      const header = document.createElement("div");
      header.className = "expense-card-header";
      const title = document.createElement("h4");
      title.className = "expense-card-title";
      title.textContent = translate("Expense {number}", { number: expenseIndex + 1 });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove-action";
      remove.setAttribute("aria-label", translatePlain("Remove expense {expense}", { expense: expense.description || expenseIndex + 1 }));
      remove.textContent = translate("Remove");
      remove.addEventListener("click", () => removeExpense(expense.id));
      header.append(title, remove);

      const fields = document.createElement("div");
      fields.className = "expense-fields";

      const description = makeInput(`description-${expense.id}`, expense.description, "text");
      description.placeholder = translate("Dinner, groceries, rent, taxi...");
      description.maxLength = 70;
      description.addEventListener("input", () => {
        expense.description = description.value;
        renderResults(calculate());
      });

      const amount = makeInput(`amount-${expense.id}`, expense.amount, isArabic || isFrench || isPortuguese || isItalian || isPolish ? "text" : "number");
      amount.min = "0";
      amount.step = "0.01";
      amount.inputMode = "decimal";
      amount.setAttribute("aria-describedby", `${isFrench ? "fr-number-help " : isPortuguese ? "pt-number-help " : isItalian ? "it-number-help " : isPolish ? "pl-number-help " : ""}expense-validation-${expense.id}`);
      if (isArabic) amount.setAttribute("dir", "ltr");
      amount.addEventListener("input", () => {
        expense.amount = amount.value;
        renderResults(calculate());
        renderExpenseValidation(expense, card);
      });

      const select = document.createElement("select");
      select.id = `paid-${expense.id}`;
      select.className = "calculator-select";
      select.setAttribute("aria-describedby", `expense-validation-${expense.id}`);
      if (isArabic) select.setAttribute("dir", "auto");
      if (!state.people.some(person => person.id === expense.paidBy)) {
        const placeholder = document.createElement("option");
        placeholder.value = ""; placeholder.textContent = translate("Choose who paid for this expense.");
        placeholder.selected = true; placeholder.disabled = true; select.appendChild(placeholder);
      }
      state.people.forEach((person, index) => {
        const option = document.createElement("option");
        option.value = person.id;
        if (isArabic) option.setAttribute("dir", "auto");
        option.textContent = getPersonName(person, index);
        option.selected = person.id === expense.paidBy;
        select.appendChild(option);
      });
      select.addEventListener("change", () => {
        expense.paidBy = select.value;
        renderResults(calculate());
      });

      fields.append(
        makeField(translate("Amount"), amount),
        makeField(translate("Paid by"), select)
      );

      const included = document.createElement("fieldset");
      included.className = "included-people";
      included.id = `included-${expense.id}`;
      included.tabIndex = -1;
      included.setAttribute("aria-describedby", `expense-validation-${expense.id}`);
      const legend = document.createElement("legend");
      legend.textContent = translate("Split between / included people");
      included.appendChild(legend);

      const checkboxGrid = document.createElement("div");
      checkboxGrid.className = "checkbox-grid";
      state.people.forEach((person, index) => {
        const checkboxId = `included-${expense.id}-${person.id}`;
        const label = document.createElement("label");
        label.className = "checkbox-pill";
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.id = checkboxId;
        checkbox.checked = expense.includedPeople.includes(person.id);
        checkbox.addEventListener("change", () => {
          if (checkbox.checked) {
            if (!expense.includedPeople.includes(person.id)) expense.includedPeople.push(person.id);
          } else {
            expense.includedPeople = expense.includedPeople.filter((id) => id !== person.id);
          }
          renderResults(calculate());
          renderExpenseValidation(expense, card);
        });
        const text = document.createElement("span");
        if (isArabic) {
          const name = document.createElement("bdi"); name.setAttribute("dir", "auto");
          name.textContent = getPersonName(person, index); text.appendChild(name);
        } else text.textContent = getPersonName(person, index);
        label.append(checkbox, text);
        checkboxGrid.appendChild(label);
      });
      included.appendChild(checkboxGrid);

      const splitType = document.createElement("div");
      splitType.className = "split-type";
      const splitLabel = document.createElement("span");
      splitLabel.className = "split-type-label";
      splitLabel.textContent = translate("Split type");
      const splitValue = document.createElement("span");
      splitValue.className = "split-type-value";
      splitValue.textContent = translate("Equal");
      splitType.append(splitLabel, splitValue);

      const validation = document.createElement("p");
      validation.className = "expense-validation";
      validation.id = `expense-validation-${expense.id}`;
      validation.setAttribute("aria-live", "polite");

      card.append(header, fields, included, makeField(translate("Description (optional)"), description), splitType, validation);
      els.expensesList.appendChild(card);
      renderExpenseValidation(expense, card);
    });
  }

  function renderExpenseValidation(expense, card, force = false) {
    const validation = card.querySelector(".expense-validation");
    if (!validation) return;
    const issue = expenseIssue(expense, state.expenses.indexOf(expense));
    const hasInput = String(expense.amount ?? "").trim().length > 0;
    const visibleIssue = issue && (force || hasInput) ? issue : null;
    validation.textContent = visibleIssue?.message || "";
    for (const field of ["amount", "paid", "included"]) {
      const node = card.querySelector(`[id="${field}-${expense.id}"]`);
      if (node) node.setAttribute("aria-invalid", visibleIssue?.field === field ? "true" : "false");
    }
  }

  function calculate() {
    refreshEnglishDisplayNames();
    const paid = new Map(state.people.map(person => [person.id, 0]));
    const share = new Map(state.people.map(person => [person.id, 0]));
    const issues = [];
    let totalMinor = 0, validCount = 0, roundedExpenses = 0;
    state.expenses.forEach((expense, index) => {
      const issue = expenseIssue(expense, index);
      if (issue) { issues.push(issue); return; }
      const amountMinor = parseAmountMinor(expense.amount);
      // Displayed people order is stable even after a checkbox is toggled off and back on.
      const included = state.people.filter(person => expense.includedPeople.includes(person.id));
      const base = Math.floor(amountMinor / included.length);
      const leftover = amountMinor % included.length;
      if (leftover) roundedExpenses += 1;
      paid.set(expense.paidBy, paid.get(expense.paidBy) + amountMinor);
      included.forEach((person, position) => share.set(person.id, share.get(person.id) + base + (position < leftover ? 1 : 0)));
      totalMinor += amountMinor; validCount += 1;
    });
    const minorNet = state.people.map((person, index) => ({
      id: person.id, name: getPersonName(person, index),
      paid: paid.get(person.id), share: share.get(person.id),
      net: paid.get(person.id) - share.get(person.id),
    }));
    return {
      total: totalMinor / 100, validCount, peopleCount: state.people.length,
      net: minorNet.map(row => ({...row, paid: row.paid / 100, share: row.share / 100, net: row.net / 100})),
      transfers: settle(minorNet), issues, roundedExpenses,
    };
  }

  // Receives integer-cent balances; each sent cent cancels one owed/receivable cent.
  function settle(netRows) {
    const creditors = netRows.filter(row => row.net > 0).map(row => ({...row, amount: row.net})).sort((a, b) => b.amount - a.amount);
    const debtors = netRows.filter(row => row.net < 0).map(row => ({...row, amount: -row.net})).sort((a, b) => b.amount - a.amount);
    const transfers = [];
    let creditorIndex = 0;
    debtors.forEach(debtor => {
      while (debtor.amount > 0 && creditorIndex < creditors.length) {
        const creditor = creditors[creditorIndex];
        const payment = Math.min(debtor.amount, creditor.amount);
        transfers.push({from: debtor.name, to: creditor.name, amount: payment / 100});
        debtor.amount -= payment; creditor.amount -= payment;
        if (creditor.amount === 0) creditorIndex += 1;
      }
    });
    return transfers;
  }

  function renderResults(result) {
    if (isPortugueseOpening && (result.issues.length || !result.validCount)) {
      [els.summary, els.paid, els.share, els.net].forEach(clearNode);
      renderSettlement(result);
      renderResultActions(result);
      return;
    }
    renderSummary(result);
    renderMoneyRows(els.paid, result.net.map((row) => [{ message: "{name} paid", values: { name: row.name } }, row.paid]));
    renderMoneyRows(els.share, result.net.map((row) => [{ message: "{name}'s share", values: { name: row.name } }, row.share]));
    renderNetRows(result);
    renderSettlement(result);
    renderResultActions(result);
  }

  function hasValidResult(result) {
    return result.validCount > 0 && result.peopleCount > 0 && (!isPortugueseOpening || result.issues.length === 0);
  }

  function renderResultActions(result) {
    if (guardedInterface) {
      els.exampleMarker.hidden = englishOrigin === "blank";
      els.exampleMarker.textContent = isPortugueseOpening
        ? (englishOrigin === "restored" ? "Cálculo restaurado. Confira os nomes, valores e participantes antes de compartilhar." : "Você começou pelo exemplo. Confira os nomes, valores e participantes antes de compartilhar.")
        : englishOrigin === "restored"
          ? "Restored calculation. Check names, amounts, payers and included people before sharing."
          : "Started from an example. Check names, amounts, payers and included people before sharing.";
    } else {
      els.exampleMarker.hidden = meaningfulEdit || !hasValidResult(result);
    }
    if (englishResultCopy) {
      const copy = result.transfers.length > 0 ? englishResultCopy.owed : englishResultCopy.settled;
      els.resultAppTitle.textContent = copy.title;
      els.resultAppMessage.textContent = copy.message;
    } else if (result.transfers.length > 0) {
      els.resultAppTitle.textContent = locale === "en" ? "Getting paid back in parts?" : translate(localizedStrings ? "Keep track until everyone has paid" : "Track repayments in You Owe Me");
      setTranslatedContent(els.resultAppMessage, locale === "en" ? "Enter what’s owed in You Owe Me. Record each payment to see what’s left. Only you need the app." : localizedStrings ? "Keep this balance in You Owe Me on iPhone. Record each full or partial repayment and see what each person still owes." : "Record each payment and see what each person still owes.");
    } else {
      els.resultAppTitle.textContent = translate("Keep future shared costs in one place");
      setTranslatedContent(els.resultAppMessage, "This split is settled. If you share costs again, You Owe Me on iPhone keeps new expenses and repayments in one balance for each person.");
    }
    if (isPortugueseOpening) {
      els.resultAppTitle.textContent = result.transfers.length ? "Vão pagar aos poucos?" : "Tudo certo nesta divisão";
      els.resultAppMessage.textContent = result.transfers.length
        ? "Anote no You Owe Me quanto falta receber ou pagar. A cada devolução, registre o valor e confira o saldo."
        : "Na próxima, use o You Owe Me para acompanhar gastos e devoluções por pessoa.";
    }
    const shouldShow = hasExplicitInteraction && hasValidResult(result);
    if (isPortugueseOpening) {
      const breakdown = document.querySelector(".split-result-breakdown");
      if (breakdown) breakdown.hidden = !hasValidResult(result);
      els.copySummary.disabled = !shouldShow || portugueseCopyBusy;
      if (els.shareSummary) els.shareSummary.disabled = !shouldShow || portugueseShareBusy;
    }
    els.resultActions.hidden = !shouldShow;
    if (shouldShow) emitResultReadyOnce();
    renderTransferOffer(shouldShow && result.issues.length === 0);
  }

  function isDesktopIphoneHandoffEligible() {
    const userAgent = navigator.userAgent || "";
    const platform = navigator.platform || "";
    return !/iPhone|iPad|iPod|Android|Mobile/i.test(userAgent)
      && !(platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1)
      && /Windows NT|Macintosh|X11|CrOS|Linux x86_64/i.test(userAgent)
      && window.matchMedia("(min-width: 768px)").matches
      && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  function preparedTransfer() {
    const api = window.UomiToolTransfer;
    if (!api) return {draft: null, mismatch: false};
    const result = calculate();
    if (result.issues.length || (guardedInterface && englishMatchingNames)) return {draft: null, mismatch: false};
    const organizer = state.expenses[0]?.paidBy;
    const nativeShape = state.people.length >= 2 && state.people.length <= 4
      && state.expenses.length >= 1 && state.expenses.length <= 6
      && state.expenses.every(expense => expense.paidBy === organizer);
    // tool-transfer.js assigns every non-organizer the per-expense half-up share;
    // its residual belongs to the organizer. Never transfer a different obligation.
    const mismatch = nativeShape && state.people.some(person => {
      if (person.id === organizer) return false;
      const nativeMinor = state.expenses.reduce((sum, expense) => sum + (expense.includedPeople.includes(person.id)
        ? Math.floor(parseAmountMinor(expense.amount) / expense.includedPeople.length + 0.5) : 0), 0);
      const webMinor = -Math.round(result.net.find(row => row.id === person.id).net * 100);
      return nativeMinor !== webMinor;
    });
    return {draft: mismatch ? null : api.prepare(transferState()), mismatch};
  }

  function renderTransferOffer(shouldShow) {
    const area = document.querySelector("[data-tool-transfer]");
    if (!area) return;
    const transfer = preparedTransfer();
    const supported = transfer.draft;
    const allowed = window.UomiToolTransfer && window.UomiToolTransfer.config.enabled;
    const iphone = /iPhone/.test(navigator.userAgent);
    area.hidden = !(allowed && iphone && meaningfulEdit && supported);
    const appCard = document.querySelector(".split-result-app-card");
    // The full app remains available for valid iOS and eligible desktop results,
    // including splits that can also continue through the optional App Clip.
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent || "")
      || (navigator.platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1);
    const portuguesePointerDesktop = isPortugueseOpening
      && !/iPhone|iPad|iPod|Android|Mobile/i.test(navigator.userAgent || "")
      && /Windows NT|Macintosh|X11|CrOS|Linux x86_64/i.test(navigator.userAgent || "")
      && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (appCard) {
      appCard.hidden = !(shouldShow && (ios || isDesktopIphoneHandoffEligible() || portuguesePointerDesktop));
      let limit = appCard.querySelector("[data-split-transfer-limit]");
      if (!limit) {
        limit = document.createElement("p"); limit.className = "privacy-note";
        limit.setAttribute("data-split-transfer-limit", ""); appCard.appendChild(limit);
      }
      limit.hidden = !(guardedInterface && iphone && meaningfulEdit && transfer.mismatch);
      limit.textContent = limit.hidden ? "" : isPortugueseOpening ? "O arredondamento desta divisão é diferente do App Clip. Copie o resumo ou comece um novo registro no app." : "This split’s rounding differs from the app transfer. Copy the summary or start a new record in the app.";
    }
    if (!area.hidden && !transferExposureEmitted) {
      transferExposureEmitted = true;
      dispatchCalculatorEvent("split_transfer_offer_viewed");
    }
  }

  function refreshResultContinuationForViewport() {
    const complete = !guardedInterface || calculate().issues.length === 0;
    renderTransferOffer(!els.resultActions.hidden && complete);
  }

  ["(min-width: 768px)", "(hover: hover) and (pointer: fine)"].forEach((query) => {
    const mediaQuery = window.matchMedia(query);
    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", refreshResultContinuationForViewport);
    } else if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(refreshResultContinuationForViewport);
    }
  });

  async function continueSplit() {
    if (transferBusy || !meaningfulEdit || !window.UomiToolTransfer.config.enabled) return;
    const draft = preparedTransfer().draft;
    if (!draft) return;
    const status = document.querySelector("[data-transfer-status]");
    const button = document.querySelector('[data-action="track-split"]');
    const fingerprint = JSON.stringify(draft);
    if (!transferAttempt || transferAttempt.fingerprint !== fingerprint) {
      const bytes = crypto.getRandomValues(new Uint8Array(26));
      transferAttempt = {fingerprint, reference: Date.now().toString(16).padStart(12, "0") + Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("")};
    }
    transferBusy = true; button.disabled = true; status.textContent = translate("Preparing your split…");
    dispatchCalculatorEvent("split_transfer_chosen");
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      let response;
      try {
        response = await fetch(window.UomiToolTransfer.config.endpoint, {method: "POST", headers: {"Content-Type": "application/json"}, credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer", signal: controller.signal, body: JSON.stringify({action: "create", reference: transferAttempt.reference, draft})});
      } finally { clearTimeout(timeout); }
      if (!response.ok) {
        if ([400, 410].includes(response.status)) transferAttempt = null;
        throw new Error("unavailable");
      }
      // A response for an earlier edit must not navigate away with a stale split.
      if (!meaningfulEdit || !transferAttempt || transferAttempt.fingerprint !== fingerprint ||
          JSON.stringify(preparedTransfer().draft) !== fingerprint) throw new Error("changed");
      // Preserve input only following explicit consent. Cleared when restored on Back.
      sessionStorage.setItem("uomi-exp003-return", JSON.stringify({locale: locale || "en", state, transferAttempt}));
      location.assign(window.UomiToolTransfer.config.continuation + "?ref=" + transferAttempt.reference + (localizedStrings ? "#" + (isPortuguese ? "pt" : locale) : ""));
    } catch (_) {
      status.textContent = translate("Couldn’t prepare the transfer. Your split is still here. Try again, or copy your result.");
    } finally { transferBusy = false; button.disabled = false; }
  }

  function renderSummary(result) {
    clearNode(els.summary);
    appendResultItem(els.summary, translate("Total expenses"), formatMoney(result.total));
    appendResultItem(els.summary, translate("People"), String(result.peopleCount));
    appendResultItem(els.summary, translate("Expenses included"), String(result.validCount));
  }

  function renderMoneyRows(container, rows) {
    clearNode(container);
    rows.forEach(([label, value]) => appendResultItem(container, label, formatMoney(value)));
  }

  function renderNetRows(result) {
    clearNode(els.net);
    result.net.forEach((row) => {
      let label = { message: "{name} is settled", values: { name: row.name } };
      let value = "";
      if (row.net > EPSILON) {
        label = { message: "{name} should receive", values: { name: row.name } };
        value = formatMoney(row.net);
      } else if (row.net < -EPSILON) {
        label = { message: "{name} owes", values: { name: row.name } };
        value = formatMoney(Math.abs(row.net));
      }
      appendResultItem(els.net, label, value);
    });
  }

  function renderSettlement(result) {
    clearNode(els.settlement);
    if (isPortugueseOpening && result.issues.length) {
      const dirty = state.expenses.some(expense => String(expense.amount ?? "").trim() || expense.description.trim());
      appendEmpty(els.settlement, dirty
        ? `Despesa ${result.issues[0].index + 1}: ${result.issues[0].message} Complete ou remova a linha para ver o resultado.`
        : "Adicione uma despesa para ver quem deve pagar a quem.");
      return;
    }
    if (isPortugueseOpening && result.roundedExpenses) {
      appendEmpty(els.settlement, "Os centavos que sobram são distribuídos na ordem dos participantes de cada despesa.");
    }
    if (result.issues.length && hasExplicitInteraction && result.validCount > 0) {
      appendEmpty(els.settlement, englishOr("Only complete expenses are included. Complete or remove the other rows before copying or sharing.", "Expenses included") + (locale === "en" ? "" : `: ${result.validCount}/${state.expenses.length}`));
    }
    if (result.validCount === 0) {
      appendEmpty(els.settlement, translate("Add an expense to see who owes whom."));
      return;
    }
    if (result.transfers.length === 0) {
      appendEmpty(els.settlement, translate("Everyone is settled."));
      return;
    }
    result.transfers.forEach((transfer) => {
      const item = document.createElement("div");
      item.className = "settlement-item";
      setTranslatedContent(item, "{from} owes {to} {amount}", { from: transfer.from, to: transfer.to, amount: formatMoney(transfer.amount) });
      els.settlement.appendChild(item);
    });
  }

  function appendResultItem(container, label, value) {
    const item = document.createElement("div");
    item.className = "result-item";
    const left = document.createElement("span");
    if (typeof label === "object") setTranslatedContent(left, label.message, label.values);
    else left.textContent = label;
    const right = document.createElement("strong");
    if (isArabic && value) {
      const amount = document.createElement("bdi"); amount.setAttribute("dir", "ltr");
      amount.textContent = value; right.appendChild(amount);
    } else right.textContent = value;
    item.append(left, right);
    container.appendChild(item);
  }

  function appendEmpty(container, text) {
    const item = document.createElement("p");
    item.className = "empty-result";
    item.textContent = text;
    container.appendChild(item);
  }

  function addPerson() {
    if (state.people.length >= MAX_PEOPLE) {
      state.message = translate("You can add up to 12 people.");
      render();
      return;
    }
    hasEditedStructure = true;
    clearEnglishActionStatus();
    const person = createPerson();
    state.people.push(person);
    state.expenses.forEach((expense) => {
      expense.includedPeople.push(person.id);
    });
    state.message = "";
    render();
    if (isPortugueseOpening) {
      const details = els.peopleList.closest("details");
      if (details) details.open = true;
      document.getElementById(`person-${person.id}`)?.focus();
    }
  }

  function removePerson(id) {
    if (state.expenses.some(expense => expense.paidBy === id)) {
      const payerMessages = {
        en: "Reassign or remove this person’s expenses before removing the person.",
        es: "Antes de quitar a esta persona, cambia quién pagó sus gastos o elimina esos gastos.",
        de: "Ändere zuerst bei den Ausgaben dieser Person, wer bezahlt hat, oder entferne diese Ausgaben.",
        fr: "Avant de supprimer cette personne, changez le payeur de ses dépenses ou supprimez ces dépenses.",
        ar: "قبل حذف هذا الشخص، غيّر من دفع مصاريفه أو احذف تلك المصاريف.",
        ja: "この人を削除する前に、この人が支払った支出の支払者を変更するか、その支出を削除してください。",
        "pt-BR": "Antes de remover esta pessoa, altere quem pagou as despesas dela ou remova essas despesas.",
        it: "Prima di rimuovere questa persona, cambia chi ha pagato le sue spese oppure elimina quelle spese.",
        pl: "Zanim usuniesz tę osobę, zmień płatnika jej wydatków lub usuń te wydatki.",
      };
      state.message = payerMessages[locale] || payerMessages.en;
      renderPeople(); return;
    }
    if (state.people.length <= 2) {
      state.message = translate("Add at least two people to split an expense.");
      renderPeople();
      return;
    }
    hasEditedStructure = true;
    clearEnglishActionStatus();
    state.people = state.people.filter((person) => person.id !== id);
    state.expenses.forEach((expense) => {
      expense.includedPeople = expense.includedPeople.filter((personId) => personId !== id);
    });
    state.message = "";
    render();
  }

  function addExpense() {
    if (state.expenses.length >= MAX_EXPENSES) {
      state.message = translate("You can add up to 30 expenses.");
      renderPeople();
      return;
    }
    clearEnglishActionStatus();
    hasEditedStructure = true;
    state.expenses.push(createExpense("", "", state.people[0] ? state.people[0].id : ""));
    render();
    if (isPortugueseOpening) document.getElementById(`amount-${state.expenses.at(-1).id}`)?.focus();
  }

  function removeExpense(id) {
    const expense = state.expenses.find(item => item.id === id);
    const hasContent = expense && (String(expense.amount ?? "").trim() || expense.description.trim());
    if (guardedInterface && hasContent && (meaningfulEdit || hasEditedStructure)
        && !window.confirm(isPortugueseOpening ? "Remover esta despesa? Não é possível desfazer." : "Remove this expense? This cannot be undone.")) return;
    hasEditedStructure = true;
    clearEnglishActionStatus();
    state.expenses = state.expenses.filter((expense) => expense.id !== id);
    if (state.expenses.length === 0) {
      state.expenses.push(createExpense("", "", state.people[0] ? state.people[0].id : ""));
    }
    render();
    if (isPortugueseOpening) document.getElementById(`amount-${state.expenses[0].id}`)?.focus();
  }

  function setInitialState() {
    state.currency = defaultCurrency;
    state.nextPersonNumber = 1;
    state.nextExpenseNumber = 1;
    state.people = [createPerson(translate("Person 1")), createPerson(translate("Person 2")), createPerson(translate("Person 3"))];
    state.nextPersonNumber = 4;
    state.expenses = [
      createExpense(guardedInterface ? "" : translate("Dinner"), guardedInterface ? "" : isJapanese ? "9000" : "90", state.people[0].id, state.people.map((person) => person.id))
    ];
    state.message = "";
  }

  function useExample({ explicit = true } = {}) {
    if (exampleReplacementConfirmation && (meaningfulEdit || hasEditedStructure) &&
        !window.confirm(exampleReplacementConfirmation)) return;
    clearEnglishActionStatus();
    hasEditedStructure = false;
    meaningfulEdit = false; transferAttempt = null;
    hasExplicitInteraction = explicit;
    if (guardedInterface) englishOrigin = "example";
    state.currency = defaultCurrency;
    state.nextPersonNumber = 1;
    state.people = (isJapanese ? ["悠太", "美咲", "葵"] : isPortuguese ? ["Lucas", "Marina", "Bruno"] : isItalian ? ["Luca", "Giulia", "Marco"] : isPolish ? ["Anna", "Jakub", "Julia"] : ["Alex", "Mia", "Sam"]).map(name => createPerson(name));
    const alex = state.people[0].id;
    const mia = state.people[1].id;
    const sam = state.people[2].id;
    state.expenses = [
      createExpense(translate("Groceries"), isJapanese ? "9000" : "90", alex, [alex, mia, sam]),
      createExpense(translate("Dinner"), isJapanese ? "6000" : "60", mia, [alex, mia, sam]),
      createExpense(translate("Taxi"), isJapanese ? "3000" : "30", sam, [alex, sam])
    ];
    state.message = "";
    els.currency.value = state.currency;
    render();
  }

  function clearAll() {
    if (guardedInterface && (meaningfulEdit || hasEditedStructure)
        && !window.confirm(isPortugueseOpening ? "Limpar tudo? Isso remove as pessoas, despesas e moeda que você informou." : "Clear all? This removes the people, expenses and currency you entered.")) return;
    clearEnglishActionStatus();
    hasEditedStructure = false;
    meaningfulEdit = false; transferAttempt = null;
    hasExplicitInteraction = false;
    if (guardedInterface) englishOrigin = "blank";
    setInitialState();
    state.expenses[0].description = "";
    state.expenses[0].amount = "";
    els.currency.value = state.currency;
    render();
    if (isPortugueseOpening) document.getElementById(`amount-${state.expenses[0].id}`)?.focus();
  }

  function buildSummaryText(result) {
    if (result.validCount === 0 || (isPortugueseOpening && result.issues.length)) return "";
    const lines = [];
    lines.push(translatePlain("Shared expense summary"), "");
    lines.push(translatePlain("Total shared expenses: {amount}", { amount: formatMoney(result.total) }), "");
    lines.push(translatePlain("Paid:"));
    result.net.forEach((row) => lines.push(translatePlain("{name} paid {amount}", { name: row.name, amount: formatMoney(row.paid) })));
    lines.push("", translatePlain("Fair share:"));
    result.net.forEach((row) => lines.push(translatePlain("{name}'s share: {amount}", { name: row.name, amount: formatMoney(row.share) })));
    if (guardedInterface && result.roundedExpenses) lines.push("", isPortugueseOpening ? "Os centavos que sobram são distribuídos na ordem dos participantes de cada despesa." : "Any leftover cents are added to shares in the order people are listed.");
    lines.push("", translatePlain("Settlement:"));
    if (result.transfers.length === 0) {
      lines.push(translatePlain("Everyone is settled."));
    } else {
      result.transfers.forEach((transfer) => {
        lines.push(translatePlain("{from} owes {to} {amount}", { from: transfer.from, to: transfer.to, amount: formatMoney(transfer.amount) }));
      });
    }
    lines.push("", translatePlain("Calculate your own split: {url}", { url: CANONICAL_CALCULATOR_URL }));
    // Keep each copied paragraph’s language direction in either paste context;
    // these isolates are presentation only and never enter raw/native state.
    return (isArabic || isFrench ? lines.map(line => line ? `${isArabic ? "\u2067" : "\u2066"}${line}\u2069` : line) : lines).join("\n");
  }

  function dispatchCalculatorEvent(eventName) {
    window.dispatchEvent(new CustomEvent(SPLIT_CALCULATOR_EVENT, {
      detail: { eventName }
    }));
  }

  function emitResultReadyOnce() {
    if (resultReadyEmitted) return;
    resultReadyEmitted = true;
    dispatchCalculatorEvent("split_result_ready");
  }

  async function copyTextToClipboard(text, revision = englishActionRevision) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      if (isPortugueseOpening && revision !== englishActionRevision) return false;
      return copyTextWithDocumentFallback(text, revision);
    }
  }

  function copyTextWithDocumentFallback(text, revision) {
    let textarea;
    const previousFocus = isPortugueseOpening ? document.activeElement : null;
    try {
      textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      return document.execCommand("copy");
    } catch (error) {
      return false;
    } finally {
      if (textarea && textarea.parentNode) textarea.parentNode.removeChild(textarea);
      if (isPortugueseOpening && revision === englishActionRevision) previousFocus?.focus({preventScroll: true});
    }
  }

  function getCurrentSummary() {
    const result = calculate();
    return hasValidResult(result) ? buildSummaryText(result) : "";
  }

  function completeResultForAction() {
    const result = calculate();
    if (!result.issues.length) return true;
    const issue = result.issues[0];
    const card = els.expensesList.querySelector(`[id="expense-validation-${issue.expense.id}"]`)?.closest(".expense-card");
    if (card) renderExpenseValidation(issue.expense, card, true);
    const field = document.getElementById(`${issue.field}-${issue.expense.id}`);
    setActionStatus(isPortugueseOpening ? `Despesa ${issue.index + 1}: ${issue.message}` : englishOr(`Expense ${issue.index + 1}: ${issue.message}`, "Choose who paid for this expense."));
    field?.focus();
    return false;
  }

  async function copySummary() {
    if (isPortugueseOpening && (els.copySummary.disabled || !completeResultForAction())) return;
    const text = getCurrentSummary();
    if (!text) {
      setActionStatus(translate("Add an expense before copying a summary."));
      return;
    }

    if (!completeResultForAction()) return;
    const revision = englishActionRevision;
    const previousFocus = isPortugueseOpening ? document.activeElement : null;
    els.copySummary.disabled = true;
    if (isPortugueseOpening) portugueseCopyBusy = true;
    try {
      const copied = await copyTextToClipboard(text, revision);
      if (isPortugueseOpening && revision !== englishActionRevision) return;
      if (!copied) {
        setCurrentActionStatus(translate("Couldn’t copy the result."), revision);
        return;
      }
      setCurrentActionStatus(translate("Copied summary and calculator link."), revision);
      dispatchCalculatorEvent("split_summary_copied");
    } finally {
      if (isPortugueseOpening) portugueseCopyBusy = false;
      els.copySummary.disabled = isPortugueseOpening ? !hasValidResult(calculate()) : false;
      restorePortugueseActionFocus(els.copySummary, previousFocus, revision);
    }
  }

  async function shareSummary() {
    if (!els.shareSummary || typeof navigator.share !== "function") return;
    if (isPortugueseOpening && (els.shareSummary.disabled || !completeResultForAction())) return;

    const text = getCurrentSummary();
    if (!text) {
      setActionStatus(translate("Add an expense before sharing a summary."));
      return;
    }

    if (!completeResultForAction()) return;
    const revision = englishActionRevision;
    const previousFocus = isPortugueseOpening ? document.activeElement : null;
    els.shareSummary.disabled = true;
    if (isPortugueseOpening) portugueseShareBusy = true;
    setActionStatus("");
    try {
      await navigator.share({
        title: translate("Shared expense summary"),
        text,
        url: CANONICAL_CALCULATOR_URL
      });
      if (isPortugueseOpening && revision !== englishActionRevision) return;
      setCurrentActionStatus(translate("Shared result."), revision);
      dispatchCalculatorEvent("split_summary_shared");
    } catch (error) {
      if (error && error.name === "AbortError") return;
      if (guardedInterface && revision !== englishActionRevision) return;

      const copied = await copyTextToClipboard(text, revision);
      if (isPortugueseOpening && revision !== englishActionRevision) return;
      if (copied) {
        setCurrentActionStatus(translate("Sharing wasn’t available, so the result was copied."), revision);
        dispatchCalculatorEvent("split_share_fallback_copied");
      } else {
        setCurrentActionStatus(translate("Couldn’t share or copy the result."), revision);
      }
    } finally {
      if (isPortugueseOpening) portugueseShareBusy = false;
      els.shareSummary.disabled = isPortugueseOpening ? !hasValidResult(calculate()) : false;
      restorePortugueseActionFocus(els.shareSummary, previousFocus, revision);
    }
  }

  function restorePortugueseActionFocus(control, previousFocus, revision) {
    if (!isPortugueseOpening || revision !== englishActionRevision || control.disabled || previousFocus !== control) return;
    // Disabling the active action can move focus to body. Restore only that
    // browser-generated loss, never another field or link chosen while waiting.
    if (!document.activeElement || document.activeElement === document.body || document.activeElement === control) {
      control.focus({preventScroll: true});
    }
  }

  function setActionStatus(text) {
    els.copyStatus.textContent = text;
    window.clearTimeout(setActionStatus.timer);
    if (!text) return;
    setActionStatus.timer = window.setTimeout(() => {
      if (els.copyStatus.textContent === text) els.copyStatus.textContent = "";
    }, 2600);
  }

  function bindEvents() {
    els.currency.addEventListener("input", () => {
      state.currency = sanitizeCurrency(els.currency.value);
      renderResults(calculate());
    });

    document.addEventListener("click", (event) => {
      const action = event.target && event.target.getAttribute("data-action");
      if (!action) return;
      if (action === "add-person") addPerson();
      if (action === "add-expense") addExpense();
      if (action === "use-example") useExample();
      if (action === "clear-all") clearAll();
      if (action === "copy-summary") copySummary();
      if (action === "share-summary") shareSummary();
      if (action === "track-split") continueSplit();
    });
  }

  function configureShareAction() {
    if (!els.shareSummary) return;
    els.shareSummary.hidden = typeof navigator.share !== "function";
  }

  function getRequiredElement(selector) {
    const element = document.querySelector(selector);
    if (!element) throw new Error(`Split expense calculator is missing ${selector}.`);
    return element;
  }

  function bindExplicitInteractionGate(root) {
    const markInteraction = function () {
      hasExplicitInteraction = true;
    };

    root.addEventListener("input", () => { clearEnglishActionStatus(); meaningfulEdit = true; markInteraction(); }, true);
    root.addEventListener("change", () => { clearEnglishActionStatus(); meaningfulEdit = true; markInteraction(); }, true);
    root.addEventListener("click", function (event) {
      const control = event.target && event.target.closest("button, input, select, textarea");
      // Only record example activation when it proceeds past confirmation.
      if (exampleReplacementConfirmation && control?.getAttribute("data-action") === "use-example") return;
      if (guardedInterface && control?.getAttribute("data-action") === "clear-all") return;
      if (control && root.contains(control)) markInteraction();
    }, true);
  }

  function init() {
    const root = document.querySelector(".split-calculator");
    if (!root) return;
    els.currency = getRequiredElement("#currency-symbol");
    els.peopleSummary = getRequiredElement("[data-people-summary]");
    els.exampleMarker = getRequiredElement("[data-example-marker]");
    els.peopleList = getRequiredElement("[data-people-list]");
    els.peopleMessage = getRequiredElement("#people-message");
    els.expensesList = getRequiredElement("[data-expenses-list]");
    els.summary = getRequiredElement("[data-summary]");
    els.paid = getRequiredElement("[data-paid]");
    els.share = getRequiredElement("[data-share]");
    els.net = getRequiredElement("[data-net]");
    els.settlement = getRequiredElement("[data-settlement]");
    els.copyStatus = getRequiredElement("[data-copy-status]");
    els.resultActions = getRequiredElement("[data-result-actions]");
    els.resultAppTitle = getRequiredElement("[data-result-app-title]");
    els.resultAppMessage = getRequiredElement("[data-result-app-message]");
    els.copySummary = getRequiredElement('[data-action="copy-summary"]');
    els.shareSummary = document.querySelector('[data-action="share-summary"]');

    setInitialState();
    if (isJapanese || (isPortuguese && !isPortugueseOpening) || isItalian || isPolish) {
      useExample({ explicit: !isPortuguese });
      hasExplicitInteraction = false;
    }
    try {
      const saved = sessionStorage.getItem("uomi-exp003-return");
      sessionStorage.removeItem("uomi-exp003-return");
      if (saved && saved.length < 16384) {
        const restored = restoreReturnState(JSON.parse(saved));
        if (restored) {
          Object.assign(state, restored.state); meaningfulEdit = true; hasExplicitInteraction = true;
          transferAttempt = restored.transferAttempt;
          if (guardedInterface) englishOrigin = "restored";
        }
      }
    } catch (_) { /* Unavailable session storage does not affect local calculation. */ }
    els.currency.value = state.currency;
    configureShareAction();
    bindExplicitInteractionGate(root);
    bindEvents();
    render();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
