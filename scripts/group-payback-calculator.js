(function (root, factory) {
  "use strict";

  var api = factory(root);

  if (typeof module === "object" && module.exports) {
    module.exports = api;
    return;
  }

  root.GroupPaybackCalculator = api;

  if (root.document) {
    api.init();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var maxCents = Number.MAX_SAFE_INTEGER;
  var moneyError = "Use zero or a positive amount with at most two decimal places, up to 90,071,992,547,409.91.";
  var els = {};
  var people = [];
  var personCounter = 0;
  var lastOutputs = {};
  var lastRowsById = {};
  var lastCalculation = null;
  var currentReminderPersonId = "";
  var baselineSnapshot = "";
  var calculationRevision = 0;
  var copyOperation = 0;
  var copyStates = new WeakMap();
  var feedbackOwners = new WeakMap();

  function ready(callback) {
    if (!root.document) return;
    if (root.document.readyState === "loading") {
      root.document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function byId(id) {
    return root.document.getElementById(id);
  }

  function cleanText(value, maxLength) {
    return String(value || "")
      .replace(/[<>]/g, "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function parseAmount(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    var text = String(value).trim();
    if (text.indexOf(",") >= 0 && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) return NaN;
    text = text.replace(/,/g, "");
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    var parts = text.split(".");
    var cents = BigInt(parts[0] || "0") * 100n + BigInt((parts[1] || "").padEnd(2, "0"));
    return cents <= BigInt(maxCents) ? Number(cents) : NaN;
  }

  function centsToInput(cents) {
    if (!Number.isSafeInteger(cents) || cents < 0) return "";
    var value = BigInt(cents);
    return (value / 100n).toString() + "." + (value % 100n).toString().padStart(2, "0");
  }

  function formatMoney(cents, currencySymbol) {
    if (!Number.isSafeInteger(cents) || cents < 0) return "";
    var value = BigInt(cents);
    return (cleanText(currencySymbol, 8) || "$") + (value / 100n).toLocaleString("en-US") + "." + (value % 100n).toString().padStart(2, "0");
  }

  function validCheckIn(value) {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parts = value.split("-").map(Number), date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return parts[0] >= 100 && parts[0] <= 9999 && date.getUTCFullYear() === parts[0] && date.getUTCMonth() === parts[1] - 1 && date.getUTCDate() === parts[2];
  }

  function plural(count, singular, pluralWord) {
    return count === 1 ? singular : (pluralWord || singular + "s");
  }

  function listNames(names) {
    var cleanNames = (names || []).filter(Boolean);

    if (cleanNames.length === 0) return "";
    if (cleanNames.length === 1) return cleanNames[0];
    if (cleanNames.length === 2) return cleanNames[0] + " and " + cleanNames[1];

    return cleanNames.slice(0, -1).join(", ") + ", and " + cleanNames[cleanNames.length - 1];
  }

  function createPerson(name, isPayer, customShareCents, paidBackCents, note) {
    personCounter += 1;

    return {
      id: "gpc-person-" + personCounter,
      name: name || "",
      isPayer: Boolean(isPayer),
      customShareCents: customShareCents || 0,
      customShareRaw: centsToInput(customShareCents || 0),
      customDraftEdited: false,
      paidBackCents: paidBackCents || 0,
      paidBackRaw: centsToInput(paidBackCents || 0),
      note: note || "",
    };
  }

  function getCheckedValue(name, fallback) {
    var checked = root.document.querySelector("input[name='" + name + "']:checked");
    return checked ? checked.value : fallback;
  }

  function isPayerIncluded() {
    return getCheckedValue("payerIncluded", "yes") === "yes";
  }

  function getSplitMode() {
    return getCheckedValue("splitMode", "equal");
  }

  function getCurrency() {
    return cleanText(els.currency && els.currency.value, 8) || "$";
  }

  function getReason() {
    return cleanText(els.reason && els.reason.value, 90) || "the shared cost";
  }

  function findPayerIndex(list) {
    var index = (list || []).findIndex(function (person) {
      return person.isPayer;
    });

    return index >= 0 ? index : 0;
  }

  function displayPersonName(person, index) {
    return cleanText(person && person.name, 50) || (index === 0 ? "You" : "Person " + (index + 1));
  }

  function isYouName(name) {
    return String(name).toLowerCase() === "you";
  }

  function getPayerName(list) {
    if (!list || list.length === 0) return cleanText(els.payerName && els.payerName.value, 50) || "You";

    var payerIndex = findPayerIndex(list);
    return displayPersonName(list[payerIndex], payerIndex);
  }

  function syncPeopleFromDom() {
    people = Array.prototype.map.call(root.document.querySelectorAll("[data-person-row]"), function (row, index) {
      var id = row.getAttribute("data-person-id");
      var existing = people.find(function (person) { return person.id === id; }) || {};
      var shareInput = row.querySelector("[data-person-share]");
      var paidInput = row.querySelector("[data-person-paid-back]");
      var shareRaw = getSplitMode() === "custom" && shareInput && !shareInput.disabled ? shareInput.value : existing.customShareRaw;
      var paidRaw = existing.isPayer ? "0.00" : paidInput.value;
      var share = parseAmount(shareRaw), paid = parseAmount(paidRaw);
      return {
        id: id || "gpc-person-" + index, name: cleanText(row.querySelector("[data-person-name]").value, 50), isPayer: Boolean(existing.isPayer),
        customShareRaw: shareRaw === undefined ? "" : shareRaw,
        customShareCents: share, customDraftEdited: Boolean(existing.customDraftEdited),
        paidBackRaw: paidRaw, paidBackCents: paid === null ? 0 : paid,
        shareInvalid: share === null || !Number.isSafeInteger(share), paidBackInvalid: paid !== null && !Number.isSafeInteger(paid),
        note: cleanText(row.querySelector("[data-person-note]").value, 90)
      };
    });
    people.forEach(function (person,index) {
      var row = root.document.querySelector("[data-person-id='" + person.id + "']");
      var remove = row && row.querySelector("[data-action='remove-person']");
      if (remove) remove.setAttribute("aria-label","Remove " + displayPersonName(person,index));
    });
    syncPayerNameFromPeople();
  }

  function syncPayerNameFromPeople() {
    if (!els.payerName || !people.length) return;

    var payerIndex = findPayerIndex(people);
    els.payerName.value = displayPersonName(people[payerIndex], payerIndex);
  }

  function syncPayerRowFromName() {
    if (!els.payerName || !people.length) return;

    var name = cleanText(els.payerName.value, 50);
    var payerIndex = findPayerIndex(people);
    var payerRow = root.document.querySelector("[data-person-id='" + people[payerIndex].id + "']");
    var nameInput = payerRow && payerRow.querySelector("[data-person-name]");

    people[payerIndex].name = name;
    if (nameInput && nameInput.value !== name) {
      nameInput.value = name;
    }
  }

  function renderPeopleRows() {
    if (!els.peopleList) return;

    var splitMode = getSplitMode();
    var payerIncluded = isPayerIncluded();

    els.peopleList.innerHTML = people.map(function (person, index) {
      var enteredName = cleanText(person.name, 50);
      var displayName = displayPersonName(person, index);
      var shareDisabled = splitMode === "equal" || (!payerIncluded && person.isPayer);
      var paidDisabled = person.isPayer;
      var shareValue = person.customShareRaw === undefined ? centsToInput(person.customShareCents) : person.customShareRaw;
      var paidBackValue = person.isPayer ? "0.00" : person.paidBackRaw;
      var shareHelp = splitMode === "equal" ? "Calculated automatically." : "Editable custom share.";
      var paidHelp = person.isPayer
        ? (payerIncluded ? "Covered by paying first." : "Paid on behalf of the group.")
        : "";

      return [
        "<div class=\"gpc-person-row\" data-person-row data-person-id=\"" + escapeAttr(person.id) + "\">",
          "<label class=\"gpc-payer-radio\" for=\"gpc-payer-" + escapeAttr(person.id) + "\">",
            "<input id=\"gpc-payer-" + escapeAttr(person.id) + "\" type=\"radio\" name=\"gpc-paid-first-person\" data-person-payer value=\"" + escapeAttr(person.id) + "\"" + (person.isPayer ? " checked" : "") + " />",
            "<span><strong>Paid first</strong><small>Mark the person who covered the cost.</small></span>",
          "</label>",
          "<div class=\"gpc-field\">",
            "<label for=\"gpc-name-" + escapeAttr(person.id) + "\">Name</label>",
            "<input id=\"gpc-name-" + escapeAttr(person.id) + "\" type=\"text\" maxlength=\"50\" value=\"" + escapeAttr(enteredName) + "\" autocomplete=\"off\" data-person-name />",
          "</div>",
          "<div class=\"gpc-field\">",
            "<label for=\"gpc-share-" + escapeAttr(person.id) + "\">Share amount</label>",
            "<input id=\"gpc-share-" + escapeAttr(person.id) + "\" type=\"text\" inputmode=\"decimal\" value=\"" + escapeAttr(shareValue) + "\" autocomplete=\"off\" aria-describedby=\"gpc-share-hint-" + escapeAttr(person.id) + "\" data-person-share" + (shareDisabled ? " disabled" : "") + " />",
            "<p class=\"gpc-field-hint\" id=\"gpc-share-hint-" + escapeAttr(person.id) + "\" data-share-hint>" + escapeHtml(shareHelp) + "</p>",
          "</div>",
          "<div class=\"gpc-field\">",
            "<label for=\"gpc-paid-" + escapeAttr(person.id) + "\">Amount already paid back</label>",
            "<input id=\"gpc-paid-" + escapeAttr(person.id) + "\" type=\"text\" inputmode=\"decimal\" value=\"" + escapeAttr(paidBackValue) + "\" autocomplete=\"off\" aria-describedby=\"gpc-paid-hint-" + escapeAttr(person.id) + "\" data-person-paid-back" + (paidDisabled ? " disabled" : "") + " />",
            "<p class=\"gpc-field-hint\" id=\"gpc-paid-hint-" + escapeAttr(person.id) + "\" data-paid-hint>" + escapeHtml(paidHelp) + "</p>",
          "</div>",
          "<div class=\"gpc-field\">",
            "<label for=\"gpc-note-" + escapeAttr(person.id) + "\">Optional note</label>",
            "<input id=\"gpc-note-" + escapeAttr(person.id) + "\" type=\"text\" maxlength=\"90\" value=\"" + escapeAttr(person.note || "") + "\" autocomplete=\"off\" data-person-note />",
            "<p class=\"gpc-field-hint\" data-row-hint role=\"status\" aria-live=\"polite\"></p>",
          "</div>",
          "<button type=\"button\" class=\"gpc-icon-button\" data-action=\"remove-person\" aria-label=\"Remove " + escapeAttr(displayName) + "\">Remove</button>",
        "</div>",
      ].join("");
    }).join("");
  }

  function loadExample(options) {
    if (els.currency) els.currency.value = "$";
    if (els.reason) els.reason.value = "Cabin booking deposit";
    if (els.total) els.total.value = "360";
    if (els.payerName) els.payerName.value = "You";
    if (els.checkInDate) els.checkInDate.value = "";

    setRadioValue("payerIncluded", "yes");
    setRadioValue("splitMode", "equal");

    people = [
      createPerson("You", true, 6000, 0),
      createPerson("Alex", false, 6000, 6000),
      createPerson("Maya", false, 6000, 6000),
      createPerson("Leo", false, 6000, 3000),
      createPerson("Sam", false, 6000, 0),
      createPerson("Nina", false, 6000, 0),
    ];

    renderPeopleRows();
    update();
    baselineSnapshot = snapshot();

    if (options && options.scroll && els.tool) {
      els.tool.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function startBlank() {
    if (els.currency) els.currency.value = "$";
    if (els.reason) els.reason.value = "";
    if (els.total) els.total.value = "";
    if (els.payerName) els.payerName.value = "You";
    if (els.checkInDate) els.checkInDate.value = "";

    setRadioValue("payerIncluded", "yes");
    setRadioValue("splitMode", "equal");

    people = [
      createPerson("You", true, 0, 0),
      createPerson("", false, 0, 0),
    ];

    renderPeopleRows();
    update();
    baselineSnapshot = snapshot();
  }

  function setRadioValue(name, value) {
    Array.prototype.forEach.call(root.document.querySelectorAll("input[name='" + name + "']"),function (input) { input.checked = input.value === value; });
  }

  function addPerson() {
    syncPeopleFromDom();
    people.push(createPerson("", false, 0, 0));
    renderPeopleRows();
    update();
  }

  function snapshot() {
    return JSON.stringify({ currency: els.currency.value, reason: els.reason.value, total: els.total.value,
      payerName: els.payerName.value, checkIn: els.checkInDate.value, payerIncluded: isPayerIncluded(), splitMode: getSplitMode(),
      people: people.map(function (person) { return [person.name, person.isPayer, person.customShareRaw, person.customDraftEdited, person.paidBackRaw, person.note]; }) });
  }

  function confirmReplacement() {
    syncPeopleFromDom();
    return snapshot() === baselineSnapshot || root.confirm("Replace the entries in this calculator? This cannot be undone.");
  }

  function actionMessage(message, button) {
    var row = button && button.closest("[data-person-row]");
    var feedback = row && row.querySelector("[data-row-hint]") || els.copyStatus;
    if (feedback) feedback.textContent = message;
    focusSafely(button);
  }

  function removePerson(button) {
    syncPeopleFromDom();
    var row = button.closest("[data-person-row]");
    var person = people.find(function (item) { return item.id === row.getAttribute("data-person-id"); });
    if (!person) return;
    if (person.isPayer) {
      actionMessage("The person who paid first cannot be removed from this cost. Choose the correct payer before removing this person.", button);
      return;
    }
    var meaningful = person.name || person.note || person.paidBackRaw.trim() && parseAmount(person.paidBackRaw) !== 0 || person.customDraftEdited;
    if (meaningful && !root.confirm("Remove this person's share and recorded paybacks? This cannot be undone.")) return;
    people = people.filter(function (item) { return item.id !== person.id; });
    renderPeopleRows(); update();
    focusSafely(root.document.querySelector("[data-action='add-person']"));
  }

  function calculateSharesForPeople(list, totalCents, splitMode, payerIncluded, currency, warnings) {
    var payerIndex = findPayerIndex(list);
    var eligibleIndexes = list.map(function (_, index) { return index; }).filter(function (index) {
      return payerIncluded || index !== payerIndex;
    });
    var shares = list.map(function () { return 0; });

    if (eligibleIndexes.length === 0) {
      warnings.push("Add at least one person besides the payer to track paybacks.");
      return shares;
    }

    if (splitMode === "equal") {
      if (!totalCents || totalCents <= 0) return shares;

      var base = Number(BigInt(totalCents) / BigInt(eligibleIndexes.length));
      var remainder = Number(BigInt(totalCents) % BigInt(eligibleIndexes.length));

      eligibleIndexes.forEach(function (personIndex, offset) {
        shares[personIndex] = base + (offset < remainder ? 1 : 0);
      });

      if (remainder > 0) {
        warnings.push("Small cent differences may appear so the shares add up to the exact total.");
      }

      return shares;
    }

    eligibleIndexes.forEach(function (personIndex) {
      shares[personIndex] = list[personIndex].customShareCents || 0;
    });

    if (totalCents && totalCents > 0) {
      var customTotal = shares.reduce(function (sum, cents) { return sum + cents; }, 0);
      var difference = totalCents - customTotal;

      if (difference > 0) {
        warnings.push("Custom shares are " + formatMoney(difference, currency) + " short of the total.");
      } else if (difference < 0) {
        warnings.push("Custom shares are " + formatMoney(Math.abs(difference), currency) + " over the total.");
      }
    }

    return shares;
  }

  function calculateShares(totalCents, splitMode, payerIncluded, warnings) {
    return calculateSharesForPeople(people, totalCents, splitMode, payerIncluded, getCurrency(), warnings);
  }

  function statusForRow(person, shareCents, paidBackCents, isPayer, payerIncluded, currency) {
    if (isPayer) {
      return {
        label: payerIncluded ? "Paid first" : "Paid first",
        detail: payerIncluded ? "Own share covered" : "Paid on behalf of the group",
        key: payerIncluded ? "covered" : "paid-first",
        stillOpenCents: 0,
        overpaidCents: 0,
      };
    }

    if (paidBackCents > shareCents) {
      return {
        label: "Overpaid",
        detail: formatMoney(paidBackCents - shareCents, currency) + " over share",
        key: "overpaid",
        stillOpenCents: 0,
        overpaidCents: paidBackCents - shareCents,
      };
    }

    if (shareCents === 0) {
      return {
        label: "No share",
        detail: "No amount included",
        key: "none",
        stillOpenCents: 0,
        overpaidCents: Math.max(0, paidBackCents),
      };
    }

    if (paidBackCents === shareCents) {
      return {
        label: "Paid",
        detail: "Share covered",
        key: "paid",
        stillOpenCents: 0,
        overpaidCents: 0,
      };
    }

    if (paidBackCents > 0) {
      return {
        label: "Partly paid",
        detail: "Partial payback recorded",
        key: "partial",
        stillOpenCents: shareCents - paidBackCents,
        overpaidCents: 0,
      };
    }

    return {
      label: "Still open",
      detail: "No payback recorded",
      key: "open",
      stillOpenCents: shareCents,
      overpaidCents: 0,
    };
  }

  function normalizeStatePeople(statePeople) {
    return (Array.isArray(statePeople) ? statePeople : []).map(function (person, index) {
      person = person || {};
      return { id: person.id || "gpc-state-person-" + index, name: cleanText(person.name, 50), isPayer: Boolean(person.isPayer),
        customShareCents: person.customShareCents === undefined ? 0 : person.customShareCents,
        paidBackCents: person.paidBackCents === undefined ? 0 : person.paidBackCents,
        shareInvalid: Boolean(person.shareInvalid), paidBackInvalid: Boolean(person.paidBackInvalid), note: cleanText(person.note, 90) };
    });
  }

  function calculateFromState(state) {
    state = state || {};
    var list = normalizeStatePeople(state.people), currency = cleanText(state.currency, 8) || "$";
    var errors = [], warnings = [], total = state.totalCents;
    var splitMode = state.splitMode || "equal", included = state.payerIncluded !== false;
    function error(message, field, personId) { errors.push({ message: message, field: field, personId: personId }); }
    function validCents(value) { return Number.isSafeInteger(value) && value >= 0; }
    if (state.totalInvalid || !validCents(total) || total === 0) error("Enter a total amount greater than zero. " + moneyError, "total");
    if (["equal", "custom"].indexOf(splitMode) < 0) error("Choose equal or custom shares.", "people");
    if (list.filter(function (person) { return person.isPayer; }).length !== 1) error("Choose exactly one person who paid first.", "people");
    if (list.length < 2) error("Add at least one person besides the payer to track paybacks.", "people");
    if (!validCheckIn(state.checkInDate || "")) error("Use a valid check-in date in YYYY-MM-DD format, from year 0100 through 9999.", "checkInDate");
    list.forEach(function (person, index) {
      if (splitMode === "custom" && (included || !person.isPayer) && (person.shareInvalid || !validCents(person.customShareCents))) error(displayPersonName(person, index) + ": enter a valid custom share. " + moneyError, "share", person.id);
      if (!person.isPayer && (person.paidBackInvalid || !validCents(person.paidBackCents))) error(displayPersonName(person, index) + ": enter a valid paid-back amount. " + moneyError, "paidBack", person.id);
    });
    var shares = [], rows = [], expected = 0, paid = 0, open = 0, excess = 0;
    if (!errors.length) {
      if (splitMode === "custom") {
        var customSum = list.reduce(function (sum, person) { return sum + (included || !person.isPayer ? BigInt(person.customShareCents) : 0n); }, 0n);
        if (customSum !== BigInt(total)) error("The custom shares must add up to the total exactly.", "people");
      }
      if (!errors.length) {
        shares = calculateSharesForPeople(list, total, splitMode, included, currency, warnings);
        rows = list.map(function (person, index) {
          var paidBack = person.isPayer ? 0 : person.paidBackCents;
          var status = statusForRow(person, shares[index], paidBack, person.isPayer, included, currency);
          if (status.overpaidCents > 0) warnings.push(displayPersonName(person, index) + (isYouName(displayPersonName(person,index)) ? " have paid " : " has paid ") + formatMoney(status.overpaidCents,currency) + " more than their share.");
          return { id: person.id, name: displayPersonName(person, index), isPayer: person.isPayer,
            shareCents: shares[index], paidBackCents: paidBack, stillOpenCents: status.stillOpenCents, overpaidCents: status.overpaidCents,
            status: status.label, statusDetail: status.detail, statusKey: status.key, note: person.note };
        });
        function sumField(field) {
          var value = rows.reduce(function (sum, row) { return sum + (row.isPayer ? 0n : BigInt(row[field])); }, 0n);
          if (value > BigInt(maxCents)) error("The combined amounts exceed the supported limit of 90,071,992,547,409.91. Check the entries before using this calculation.", "people");
          return value <= BigInt(maxCents) ? Number(value) : 0;
        }
        expected = sumField("shareCents"); paid = sumField("paidBackCents"); open = sumField("stillOpenCents"); excess = sumField("overpaidCents");
      }
    }
    if (errors.length) rows = [];
    var nonPayers = rows.filter(function (row) { return !row.isPayer; });
    var payer = rows.find(function (row) { return row.isPayer; });
    return { valid: !errors.length, errors: errors, hardMessages: errors.map(function (item) { return item.message; }), warnings: warnings,
      currency: currency, reason: cleanText(state.reason, 90) || "the shared cost", totalCents: total, splitMode: splitMode, payerIncluded: included,
      payerName: payer ? payer.name : cleanText(state.payerName, 50) || "You", payerOwnShareCents: payer && included ? payer.shareCents : 0,
      expectedBackCents: expected, paidBackCents: paid, stillOpenCents: open, overpaidCents: excess, rows: rows,
      paidRows: nonPayers.filter(function (row) { return row.statusKey === "paid"; }), partialRows: nonPayers.filter(function (row) { return row.statusKey === "partial"; }),
      openRows: nonPayers.filter(function (row) { return row.statusKey === "open"; }), peopleWithOpen: nonPayers.filter(function (row) { return row.stillOpenCents > 0; }),
      overpaidRows: nonPayers.filter(function (row) { return row.overpaidCents > 0; }), checkInDate: state.checkInDate || "" };
  }

  function calculate() {
    syncPeopleFromDom();

    var totalParsed = parseAmount(els.total && els.total.value);
    var totalInvalid = totalParsed === null || Number.isNaN(totalParsed) || totalParsed <= 0;

    return calculateFromState({
      currency: getCurrency(),
      reason: getReason(),
      splitMode: getSplitMode(),
      payerIncluded: isPayerIncluded(),
      totalCents: totalInvalid ? 0 : totalParsed,
      totalInvalid: totalInvalid,
      payerName: getPayerName(people),
      people: people,
      checkInDate: els.checkInDate.value,
    });
  }

  function updateCalculatedInputs(calc) {
    calc.rows.forEach(function (row) {
      var person = people.find(function (item) { return item.id === row.id; });
      if (calc.splitMode === "equal" && person && !person.customDraftEdited) {
        person.customShareCents = row.shareCents;
        person.customShareRaw = centsToInput(row.shareCents);
      }
      var personRow = root.document.querySelector("[data-person-id='" + row.id + "']");
      if (!personRow) return;

      var shareInput = personRow.querySelector("[data-person-share]");
      var paidInput = personRow.querySelector("[data-person-paid-back]");
      var shareHint = personRow.querySelector("[data-share-hint]");
      var paidHint = personRow.querySelector("[data-paid-hint]");
      var rowHint = personRow.querySelector("[data-row-hint]");
      var splitMode = calc.splitMode;

      if (shareInput) {
        var shareDisabled = splitMode === "equal" || (!calc.payerIncluded && row.isPayer);
        shareInput.disabled = shareDisabled;
        if (shareDisabled) shareInput.value = centsToInput(row.shareCents);
      }

      if (paidInput) {
        paidInput.disabled = row.isPayer;
        if (row.isPayer) paidInput.value = "0.00";
      }

      if (shareHint) {
        if (splitMode === "equal") {
          shareHint.textContent = "Calculated automatically.";
        } else if (!calc.payerIncluded && row.isPayer) {
          shareHint.textContent = "Not included in the split.";
        } else {
          shareHint.textContent = "Editable custom share.";
        }
      }

      if (paidHint) {
        paidHint.textContent = row.isPayer
          ? (calc.payerIncluded ? "Covered by paying first." : "Paid on behalf of the group.")
          : "";
      }

      if (rowHint) {
        rowHint.textContent = row.overpaidCents > 0
          ? "Overpaid by " + formatMoney(row.overpaidCents, calc.currency) + "."
          : "";
      }
    });
  }

  function actionForRow(row) {
    if (row.isPayer) return "";
    if (row.statusKey === "paid") return "Copy receipt note";
    if (row.statusKey === "partial") return "Copy partial update";
    if (row.statusKey === "open") return "Copy reminder";
    if (row.statusKey === "overpaid") return "Copy overpaid note";
    return "";
  }

  function renderStatusTable(calc) {
    if (!els.statusTable) return;
    if (calc.hardMessages.length) {
      els.statusTable.innerHTML = '<tr><td colspan="6">Check the highlighted fields before using the payback status.</td></tr>';
      return;
    }

    els.statusTable.innerHTML = calc.rows.map(function (row) {
      var actionLabel = actionForRow(row);
      var actionMarkup = actionLabel
        ? "<button type=\"button\" class=\"gpc-copy-button\" data-row-copy=\"" + escapeAttr(row.id) + "\">" + escapeHtml(actionLabel) + "</button>"
        : "<span>No action needed</span>";
      var personLabel = row.name + (row.isPayer ? " (paid first)" : "");

      return [
        "<tr>",
          "<td data-label=\"Person\"><strong>" + escapeHtml(personLabel) + "</strong></td>",
          "<td data-label=\"Share\">" + escapeHtml(formatMoney(row.shareCents, calc.currency)) + "</td>",
          "<td data-label=\"Paid back\">" + escapeHtml(row.isPayer ? row.statusDetail : formatMoney(row.paidBackCents, calc.currency)) + "</td>",
          "<td data-label=\"Still open\">" + escapeHtml(formatMoney(row.stillOpenCents, calc.currency)) + "</td>",
          "<td data-label=\"Status\"><span class=\"gpc-status-chip gpc-status-chip--" + escapeAttr(row.statusKey) + "\">" + escapeHtml(row.status) + "</span></td>",
          "<td data-label=\"Next action\">" + actionMarkup + "<p data-copy-feedback role=\"status\" aria-live=\"polite\"></p></td>",
        "</tr>",
      ].join("");
    }).join("");
  }

  function buildResultHeadline(calc) {
    if (calc.hardMessages.length) return calc.hardMessages[0];
    if (calc.overpaidRows.length) return "Check the overpaid amounts before closing this cost.";
    if (calc.peopleWithOpen.length === 0) return "Everyone is settled";

    return formatMoney(calc.stillOpenCents, calc.currency) + " still open from " + calc.peopleWithOpen.length + " " + plural(calc.peopleWithOpen.length, "person", "people") + ".";
  }

  function buildResultSupport(calc) {
    if (calc.hardMessages.length) return "Add a clear total and at least one person besides the payer.";
    if (calc.overpaidRows.length) return "Extra payments are shown separately; they do not reduce another person's open share.";
    if (calc.peopleWithOpen.length === 0) return "All non-payer shares are paid or closed.";

    var parts = [];
    if (calc.partialRows.length) {
      parts.push(listNames(calc.partialRows.map(function (row) { return row.name; })) + " " + (calc.partialRows.length === 1 ? "partly paid" : "partly paid"));
    }
    if (calc.openRows.length) {
      parts.push(listNames(calc.openRows.map(function (row) { return row.name; })) + " " + (calc.openRows.length === 1 && !isYouName(calc.openRows[0].name) ? "is still open" : "are still open"));
    }
    if (calc.overpaidRows.length) {
      parts.push(listNames(calc.overpaidRows.map(function (row) { return row.name; })) + " " + (calc.overpaidRows.length === 1 ? "overpaid" : "overpaid"));
    }

    return parts.length ? parts.join(". ") + "." : "";
  }

  function updateSummary(calc) {
    var valid = !calc.hardMessages.length;
    setText("[data-result-headline]", valid ? buildResultHeadline(calc) : "Check the highlighted fields before using this result.");
    setText("[data-result-support]", valid ? buildResultSupport(calc) : calc.hardMessages[0]);
    setText("[data-result-status]", !valid ? "Check fields" : calc.overpaidRows.length ? "Check overpayments" : calc.peopleWithOpen.length ? "Open paybacks" : "Settled");
    [["total",calc.totalCents],["payer-share",calc.payerOwnShareCents],["expected",calc.expectedBackCents],["paid-back",calc.paidBackCents],["open",calc.stillOpenCents]].forEach(function (item) {
      setText("[data-summary-" + item[0] + "]", valid ? formatMoney(item[1],calc.currency) : "Check fields");
    });
    [["paid",calc.paidRows],["partial",calc.partialRows],["open",calc.openRows]].forEach(function (item) {
      setText("[data-summary-" + item[0] + "-count]", valid ? item[1].length + " " + plural(item[1].length,"person","people") : "—");
    });
    if (els.totalError) els.totalError.textContent = (calc.errors.find(function (error) { return error.field === "total"; }) || {}).message || "";
    if (els.peopleError) els.peopleError.textContent = (calc.errors.find(function (error) { return error.field === "people"; }) || {}).message || "";
    if (els.warning) els.warning.textContent = calc.hardMessages.concat(calc.warnings).join(" ");
    [els.total,els.checkInDate].forEach(function (field) { field.setAttribute("aria-invalid","false"); });
    Array.prototype.forEach.call(root.document.querySelectorAll("[data-person-share], [data-person-paid-back]"),function (field) { field.setAttribute("aria-invalid","false"); });
    calc.errors.forEach(function (error) {
      var field = errorField(error);
      if (field) field.setAttribute("aria-invalid","true");
    });
    Array.prototype.forEach.call(root.document.querySelectorAll("[data-person-row]"),function (row) {
      var id = row.getAttribute("data-person-id");
      ["share","paidBack"].forEach(function (key) {
        var error = calc.errors.find(function (item) { return item.personId === id && item.field === key; });
        var hint = row.querySelector(key === "share" ? "[data-share-hint]" : "[data-paid-hint]");
        var person = people.find(function (item) { return item.id === id; });
        var baseHint = key === "share" ? (getSplitMode() === "equal" ? "Calculated automatically." : !isPayerIncluded() && person.isPayer ? "Not included in the split." : "Editable custom share.")
          : person.isPayer ? (isPayerIncluded() ? "Covered by paying first." : "Paid on behalf of the group.") : "";
        if (hint) hint.textContent = error ? error.message : baseHint;
      });
      if (!valid) row.querySelector("[data-row-hint]").textContent = "";
    });
    if (els.warning) {
      if (!els.warning.id) els.warning.id = "gpc-validation-warning";
      els.checkInDate.setAttribute("aria-describedby",els.warning.id);
    }
  }

  function errorField(error) {
    if (error.field === "total") return els.total;
    if (error.field === "checkInDate") return els.checkInDate;
    if (error.personId) {
      var row = root.document.querySelector("[data-person-id='" + error.personId + "']");
      return row && row.querySelector(error.field === "share" ? "[data-person-share]" : "[data-person-paid-back]");
    }
    if (error.field === "people" && getSplitMode() === "custom") {
      return Array.prototype.find.call(root.document.querySelectorAll("[data-person-share]"),function (field) { return !field.disabled; });
    }
    return root.document.querySelector("[data-action='add-person']");
  }

  function focusFirstError(calc) {
    if (calc.errors[0]) focusSafely(errorField(calc.errors[0]));
  }

  function setText(selector, value) {
    var node = root.document.querySelector(selector);
    if (node) node.textContent = value;
  }

  function groupRowsByOpenAmount(rows) {
    var groups = {};

    rows.forEach(function (row) {
      var key = String(row.stillOpenCents);
      if (!groups[key]) groups[key] = [];
      groups[key].push(row);
    });

    return Object.keys(groups).map(function (key) {
      return {
        cents: Number(key),
        rows: groups[key],
      };
    }).sort(function (a, b) {
      return b.cents - a.cents;
    });
  }

  function describeOpenRows(rows, currency) {
    if (!rows.length) return "";

    return groupRowsByOpenAmount(rows).map(function (group) {
      var names = group.rows.map(function (row) { return row.name; });
      var amount = formatMoney(group.cents, currency);

      if (names.length === 1) return names[0] + (isYouName(names[0]) ? " have " : " has ") + amount + " still open";
      return listNames(names) + " each have " + amount + " still open";
    }).join(". ");
  }

  function sharePhrase(calc) {
    var nonPayerRows = calc.rows.filter(function (row) { return !row.isPayer && row.shareCents > 0; });
    var firstShare = nonPayerRows.length ? nonPayerRows[0].shareCents : 0;
    var allSame = nonPayerRows.length > 0 && nonPayerRows.every(function (row) {
      return row.shareCents === firstShare;
    });

    if (calc.splitMode === "equal") {
      if (allSame) return "each share was " + formatMoney(firstShare, calc.currency);
      return "shares were split equally, with small cent differences to keep the total exact";
    }

    return "shares were entered individually";
  }

  function buildGroupUpdate(calc) {
    if (calc.hardMessages.length) return unavailableCopy;

    var paidNames = listNames(calc.paidRows.map(function (row) { return row.name; }));
    var openRows = calc.peopleWithOpen;
    var openSentences = [];
    var sentences = [
      "Group payback update for " + calc.reason + ": the total was " + formatMoney(calc.totalCents, calc.currency) + " and " + sharePhrase(calc) + ".",
    ];

    if (paidNames) {
      sentences.push(paidNames + (calc.paidRows.length === 1 && !isYouName(paidNames) ? " is paid." : " are paid."));
    }

    if (openRows.length) {
      if (calc.partialRows.length) {
        openSentences.push(describeOpenRows(calc.partialRows, calc.currency));
      }
      if (calc.openRows.length) {
        openSentences.push(describeOpenRows(calc.openRows, calc.currency));
      }
      sentences.push(openSentences.filter(Boolean).join(". ") + ".");
      sentences.push("Total still open: " + formatMoney(calc.stillOpenCents, calc.currency) + ".");
    } else if (!calc.overpaidRows.length) {
      sentences.push("Everyone is settled.");
    }

    if (calc.overpaidRows.length) {
      calc.overpaidRows.forEach(function (row) { sentences.push(row.name + " paid " + formatMoney(row.overpaidCents, calc.currency) + " more than their share; check this extra payment."); });
    }

    return sentences.join(" ");
  }

  function buildIndividualReminder(row, calc) {
    if (calc.hardMessages.length) return unavailableCopy;
    if (!row && calc.overpaidRows.length) return "No individual reminder is available. Check the extra payment first.";
    if (!row) return "Everyone is settled right now, so there is no individual reminder to send.";

    if (row.paidBackCents > 0) {
      return "Hey " + row.name + ", thanks for sending " + formatMoney(row.paidBackCents, calc.currency) + " for " + calc.reason + ". I marked that down, so " + formatMoney(row.stillOpenCents, calc.currency) + " is still open from your " + formatMoney(row.shareCents, calc.currency) + " share. Just sending the update so we both have the same number.";
    }

    return "Hey " + row.name + ", quick reminder for " + calc.reason + ": your share is " + formatMoney(row.shareCents, calc.currency) + ". Whenever you get a chance, you can send it over. I'm just keeping the list clear so I don't lose track.";
  }

  function buildPartialAcknowledgment(calc) {
    if (calc.hardMessages.length) return unavailableCopy;
    var row = calc.partialRows[0] || null;
    if (!row) return "When someone sends part of their share, this will create a short acknowledgment with the amount paid back and what remains open.";

    return "Thanks for sending " + formatMoney(row.paidBackCents, calc.currency) + ". I marked it for " + calc.reason + ", so " + formatMoney(row.stillOpenCents, calc.currency) + " is still open from your " + formatMoney(row.shareCents, calc.currency) + " share.";
  }

  function buildClosingMessage(calc) {
    if (calc.hardMessages.length) return unavailableCopy;
    if (calc.peopleWithOpen.length || calc.overpaidRows.length) return "This record is not ready to close: some shares are still open or payments exceed a share.";
    return "Thanks, everyone. Based on the amounts entered, there are no open shares for " + calc.reason + ".";
  }

  function buildRecordNote(calc) {
    if (calc.hardMessages.length) return unavailableCopy;

    var lines = [
      "Group Payback: " + calc.reason + ".",
      "Total: " + formatMoney(calc.totalCents, calc.currency) + ".",
      "Paid first by " + calc.payerName + ".",
      "Share: " + sharePhrase(calc) + ".",
      "Paid back so far: " + formatMoney(calc.paidBackCents, calc.currency) + ".",
      "Still open: " + formatMoney(calc.stillOpenCents, calc.currency) + ".",
    ];

    if (calc.peopleWithOpen.length) {
      calc.peopleWithOpen.forEach(function (row) {
        lines.push(row.name + (isYouName(row.name) ? " still owe " : " still owes ") + formatMoney(row.stillOpenCents, calc.currency) + ".");
      });
    } else if (!calc.overpaidRows.length) {
      lines.push("All shares are settled.");
    }
    calc.overpaidRows.forEach(function (row) { lines.push(row.name + " paid " + formatMoney(row.overpaidCents, calc.currency) + " more than their share. Check this extra payment separately."); });

    if (calc.checkInDate) {
      lines.push("Check-in date: " + calc.checkInDate + ".");
    }

    return lines.join("\n");
  }

  function buildRowCopy(row, calc) {
    if (calc.hardMessages.length || !row) return "";

    if (row.statusKey === "paid") {
      return "Thanks " + row.name + " - I marked your " + formatMoney(row.paidBackCents, calc.currency) + " payback for " + calc.reason + ". Your share is paid.";
    }

    if (row.statusKey === "partial") {
      return buildIndividualReminder(row, calc);
    }

    if (row.statusKey === "open") {
      return buildIndividualReminder(row, calc);
    }

    if (row.statusKey === "overpaid") {
      return row.name + (isYouName(row.name) ? " have paid " : " has paid ") + formatMoney(row.overpaidCents, calc.currency) + " more than their " + formatMoney(row.shareCents, calc.currency) + " share for " + calc.reason + ". Let's check the record so the list stays clear.";
    }

    return "";
  }

  function updateReminderSelect(calc) {
    if (!els.reminderSelect) return;

    var rows = calc.peopleWithOpen;
    var previous = currentReminderPersonId || els.reminderSelect.value;

    els.reminderSelect.innerHTML = rows.length
      ? rows.map(function (row) {
        return "<option value=\"" + escapeAttr(row.id) + "\">" + escapeHtml(row.name) + "</option>";
      }).join("")
      : "<option value=\"\">Everyone settled</option>";

    if (rows.some(function (row) { return row.id === previous; })) {
      els.reminderSelect.value = previous;
    } else if (rows.length) {
      els.reminderSelect.value = rows[0].id;
    }

    currentReminderPersonId = els.reminderSelect.value;
  }

  function updateOutputs(calc) {
    updateReminderSelect(calc);

    var selectedRow = calc.peopleWithOpen.find(function (row) {
      return row.id === currentReminderPersonId;
    }) || calc.peopleWithOpen[0] || null;
    var settled = calc.peopleWithOpen.length === 0 && calc.overpaidRows.length === 0 && calc.hardMessages.length === 0;

    lastOutputs = {
      groupUpdate: buildGroupUpdate(calc),
      individualReminder: buildIndividualReminder(selectedRow, calc),
      partialAcknowledgment: buildPartialAcknowledgment(calc),
      closingMessage: buildClosingMessage(calc),
      recordNote: buildRecordNote(calc),
    };

    Object.keys(lastOutputs).forEach(function (key) {
      var target = root.document.querySelector("[data-output='" + key + "']");
      if (target) target.textContent = lastOutputs[key];
      var button = root.document.querySelector("[data-copy-output='" + key + "']");
      if (button) {
        var enabled = !calc.hardMessages.length && (key !== "closingMessage" || settled) && (key !== "individualReminder" || Boolean(selectedRow)) && (key !== "partialAcknowledgment" || calc.partialRows.length > 0);
        button.disabled = !enabled;
        button.setAttribute("aria-disabled", enabled ? "false" : "true");
      }
    });

    var closingLabel = root.document.querySelector("[data-closing-label]");
    if (closingLabel) closingLabel.textContent = settled ? "ready" : "for later";
  }

  function update() {
    calculationRevision += 1;
    Array.prototype.forEach.call(root.document.querySelectorAll("[data-copy-output], [data-row-copy]"),resetCopyState);
    var calc = calculate();
    lastCalculation = calc;
    lastRowsById = {};
    calc.rows.forEach(function (row) {
      lastRowsById[row.id] = row;
    });

    updateCalculatedInputs(calc);
    updateSummary(calc);
    renderStatusTable(calc);
    updateOutputs(calc);
    return calc;
  }

  var unavailableCopy = "Check the highlighted fields before copying a payback update.";

  function focusSafely(element) {
    if (!element || !element.isConnected || typeof element.focus !== "function") return;
    try { element.focus({ preventScroll: true }); } catch (error) { element.focus(); }
  }

  function legacyCopy(text, button, current) {
    if (!current()) return Promise.resolve(false);
    var previous = root.document.activeElement;
    var textarea = root.document.createElement("textarea");
    textarea.value = text; textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed"; textarea.style.top = "-9999px";
    root.document.body.appendChild(textarea);
    try {
      textarea.focus(); textarea.select();
      if (!root.document.execCommand("copy")) throw new Error("Copy was unavailable");
      return Promise.resolve(true);
    } catch (error) { return Promise.reject(error); }
    finally {
      var ownsFocus = root.document.activeElement === textarea;
      root.document.body.removeChild(textarea);
      if (ownsFocus) focusSafely(previous && previous.isConnected && typeof previous.focus === "function" ? previous : button);
    }
  }

  function copyText(text, button, current) {
    if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === "function") {
      return Promise.resolve().then(function () {
        if (!current()) return false;
        return root.navigator.clipboard.writeText(text);
      }).then(function (value) { return value === false ? false : true; }, function () {
        return current() ? legacyCopy(text,button,current) : false;
      });
    }
    return legacyCopy(text,button,current);
  }

  function resetCopyState(button) {
    var state = copyStates.get(button);
    if (!state) return;
    root.clearTimeout(state.timer); button.textContent = state.label;
    if (state.feedback && feedbackOwners.get(state.feedback) === state.operation) {
      state.feedback.textContent = ""; feedbackOwners.delete(state.feedback);
    }
  }

  function performCopy(text,button,target) {
    var operation = ++copyOperation, revision = calculationRevision;
    var state = copyStates.get(button);
    if (!state) { state = { label:button.textContent }; copyStates.set(button,state); }
    resetCopyState(button);
    var scope = button.closest(".gpc-output-card, td");
    var feedback = scope && scope.querySelector("[data-copy-feedback]") || els.copyStatus;
    state.feedback = feedback; state.operation = operation;
    if (feedback) { feedback.textContent = ""; feedbackOwners.set(feedback,operation); }
    function current() { return operation === copyOperation && revision === calculationRevision; }
    function finish(success) {
      if (!current()) return;
      button.textContent = success ? "Copied" : state.label;
      if (feedback) feedback.textContent = success ? "Copied." : "Copy blocked. Select the visible message and copy it manually.";
      if (success) root.dispatchEvent(new root.CustomEvent("youoweme:tool-template-copy", { detail: {
        page:"group_payback_calculator", template_id:target, tone:"neutral", category:"group_payback"
      } }));
      state.timer = root.setTimeout(function () {
        if (state.operation !== operation) return;
        button.textContent = state.label;
        if (feedback && feedbackOwners.get(feedback) === operation) feedback.textContent = "";
      },1800);
    }
    return copyText(text,button,current).then(function (success) { if (success) finish(true); },function () { finish(false); });
  }

  function copyOutput(key, button) {
    if (["groupUpdate","individualReminder","partialAcknowledgment","closingMessage","recordNote"].indexOf(key) < 0) return;
    if (!lastCalculation || lastCalculation.hardMessages.length) { if (lastCalculation) focusFirstError(lastCalculation); return; }
    if (button.disabled) return;
    var text = lastOutputs[key];
    if (text) return performCopy(text,button,key);
  }

  function copyRow(rowId, button) {
    if (!lastCalculation || lastCalculation.hardMessages.length) { if (lastCalculation) focusFirstError(lastCalculation); return; }
    var text = buildRowCopy(lastRowsById[rowId],lastCalculation);
    if (text) return performCopy(text,button,"row_update");
  }

  function handlePersonInput(event) {
    var row = event.target.closest("[data-person-row]");
    if (!row) return;

    if (event.target.matches("[data-person-share]")) {
      var editing = people.find(function (item) { return item.id === row.getAttribute("data-person-id"); });
      if (editing) editing.customDraftEdited = true;
    }
    syncPeopleFromDom();

    if (event.target.matches("[data-person-name]")) {
      var id = row.getAttribute("data-person-id");
      var person = people.find(function (item) { return item.id === id; });
      if (person && person.isPayer && els.payerName) {
        els.payerName.value = cleanText(event.target.value, 50);
      }
    }

    update();
  }

  function bindEvents() {
    root.document.addEventListener("click", function (event) {
      var actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        var action = actionButton.getAttribute("data-action");

        if (action === "load-example") {
          if (!confirmReplacement()) return;
          loadExample({ scroll: actionButton.hasAttribute("data-scroll-to-calculator") });
          return;
        }

        if (action === "start-blank") {
          if (!confirmReplacement()) return;
          startBlank();
          return;
        }

        if (action === "add-person") {
          addPerson();
          return;
        }

        if (action === "remove-person") {
          removePerson(actionButton);
          return;
        }
      }

      var copyButton = event.target.closest("[data-copy-output]");
      if (copyButton) {
        copyOutput(copyButton.getAttribute("data-copy-output"), copyButton);
        return;
      }

      var rowCopyButton = event.target.closest("[data-row-copy]");
      if (rowCopyButton) {
        copyRow(rowCopyButton.getAttribute("data-row-copy"), rowCopyButton);
      }
    });

    if (els.form) {
      els.form.addEventListener("input", function (event) {
        if (event.target === els.payerName) {
          var enteredName = els.payerName.value;
          var selectionStart = els.payerName.selectionStart, selectionEnd = els.payerName.selectionEnd;
          syncPeopleFromDom();
          els.payerName.value = enteredName;
          syncPayerRowFromName();
          update();
          // Keep the active text draft, including a space before the next word.
          els.payerName.value = enteredName;
          if (typeof selectionStart === "number" && typeof els.payerName.setSelectionRange === "function") els.payerName.setSelectionRange(selectionStart,selectionEnd);
          return;
        }

        if (event.target.closest("[data-person-row]")) {
          handlePersonInput(event);
          return;
        }

        update();
      });

      els.form.addEventListener("change", function (event) {
        if (event.target.matches("[data-person-payer]")) {
          syncPeopleFromDom();
          var previousPayer = people.find(function (person) { return person.isPayer; });
          var blocked = people.some(function (person) { return !person.isPayer && (person.paidBackInvalid || person.paidBackCents > 0); });
          if (blocked) {
            Array.prototype.forEach.call(root.document.querySelectorAll("[data-person-payer]"),function (radio) { radio.checked = radio.value === previousPayer.id; });
            actionMessage("Changing who paid first would change who received the recorded paybacks. Clear or correct those paybacks before changing the payer.",event.target);
            return;
          }
          people.forEach(function (person) { person.isPayer = person.id === event.target.value; });
          syncPayerNameFromPeople(); renderPeopleRows(); update();
          focusSafely(root.document.querySelector("[data-person-payer][value='" + event.target.value + "']"));
          return;
        }

        if (event.target.name === "payerIncluded" || event.target.name === "splitMode") {
          syncPeopleFromDom();
          renderPeopleRows();
          update();
          return;
        }

        update();
      });

      els.form.addEventListener("submit", function (event) {
        event.preventDefault();
        var result = update();
        if (result.hardMessages.length) focusFirstError(result);
      });
    }

    if (els.reminderSelect) {
      els.reminderSelect.addEventListener("change", function () {
        calculationRevision += 1;
        Array.prototype.forEach.call(root.document.querySelectorAll("[data-copy-output], [data-row-copy]"),resetCopyState);
        currentReminderPersonId = els.reminderSelect.value;
        if (lastCalculation) updateOutputs(lastCalculation);
      });
    }
  }

  function init() {
    ready(function () {
      els = {
        tool: byId("group-payback-calculator"),
        form: byId("gpc-form"),
        currency: byId("gpc-currency"),
        reason: byId("gpc-reason"),
        total: byId("gpc-total"),
        payerName: byId("gpc-payer-name"),
        checkInDate: byId("gpc-check-in-date"),
        totalError: byId("gpc-total-error"),
        peopleError: byId("gpc-people-error"),
        peopleList: root.document.querySelector("[data-people-list]"),
        statusTable: root.document.querySelector("[data-status-table]"),
        warning: root.document.querySelector("[data-warning]"),
        reminderSelect: root.document.querySelector("[data-reminder-select]"),
        copyStatus: root.document.querySelector("[data-copy-status]"),
      };

      loadExample();
      bindEvents();
    });
  }

  return {
    init: init,
    parseAmount: parseAmount,
    formatMoney: formatMoney,
    calculate: calculate,
    calculateFromState: calculateFromState,
    buildGroupUpdate: buildGroupUpdate,
    buildIndividualReminder: buildIndividualReminder,
    buildPartialAcknowledgment: buildPartialAcknowledgment,
    buildClosingMessage: buildClosingMessage,
    buildRecordNote: buildRecordNote,
  };
});
