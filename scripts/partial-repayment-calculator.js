(function (root, factory) {
  "use strict";

  var api = factory(root);

  if (typeof module === "object" && module.exports) {
    module.exports = api;
    return;
  }

  root.PartialRepaymentCalculator = api;

  if (root.document) {
    api.init();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var centsPerUnit = 100;
  var MAX_MONEY_CENTS = Number.MAX_SAFE_INTEGER;
  var revision = 0;
  var copySequence = 0;
  var copyJobs = new WeakMap();
  var copyPending = new WeakMap();
  var firstInvalid = null;
  var exampleLoaded = false;
  var exampleEdited = false;
  var els = {};
  var lastOutput = {
    message: "",
    summary: "",
    record: "",
  };
  var hasRenderedResult = false;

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

  function parseMoney(value) {
    if (value === null || typeof value === "undefined") return null;
    var text = String(value).trim().replace(/[\u00a0\u202f]/g, " ");
    if (!text) return null;
    if (text.length > 120) return NaN;
    var canonical;
    if (/^(?:\d+|\d*\.\d{1,2})$/.test(text)) canonical = text;
    else if (/^\d*,\d{1,2}$/.test(text)) canonical = text.replace(",", ".");
    else if (/^[1-9]\d{0,2}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) canonical = text.replace(/,/g, "");
    else if (/^[1-9]\d{0,2}(?:\.\d{3})+,\d{1,2}$/.test(text)) canonical = text.replace(/\./g, "").replace(",", ".");
    else if (/^[1-9]\d{0,2}(?: \d{3})+(?:[.,]\d{1,2})?$/.test(text)) canonical = text.replace(/ /g, "").replace(",", ".");
    else return NaN;
    var parts = canonical.split(".");
    var cents = BigInt(parts[0] || "0") * 100n + BigInt(((parts[1] || "") + "00").slice(0, 2));
    return cents <= BigInt(MAX_MONEY_CENTS) ? Number(cents) : NaN;
  }

  function optionalMoneyToCents(value) {
    var parsed = parseMoney(value);
    return parsed === null ? 0 : parsed;
  }

  function formatMoney(cents, currencySymbol) {
    var symbol = cleanText(currencySymbol, 8) || "$";
    var value = cents === null || typeof cents === "undefined" ? 0 : cents;
    if (!Number.isSafeInteger(value)) throw new RangeError("Money must be safe integer cents.");
    var negative = value < 0 ? "-" : "";
    var digits = String(Math.abs(value)).padStart(3, "0");
    var whole = digits.slice(0, -2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return symbol + negative + whole + "." + digits.slice(-2);
  }

  function formatDate(value) {
    if (!value) return "Undated";

    var parts = String(value).split("-");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return "Invalid date";

    var year = Number(parts[0]);
    var month = Number(parts[1]) - 1;
    var day = Number(parts[2]);
    var date = new Date(0);
    date.setHours(12, 0, 0, 0);
    date.setFullYear(year, month, day);

    if (
      !Number.isFinite(year) || year < 1 || year > 9999 ||
      !Number.isFinite(month) ||
      !Number.isFinite(day) ||
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return "Invalid date";
    }

    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  function capitalizeFirst(value) {
    var text = String(value || "");
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function statusFromAmounts(repayableCents, totalRepaidCents, remainingCents) {
    if (repayableCents === 0 && totalRepaidCents === 0) return "Nothing to repay";
    if (totalRepaidCents === 0) return "No payments yet";
    if (remainingCents > 0) return "Partially repaid";
    if (remainingCents === 0) return "Fully repaid";
    return "Overpaid";
  }

  function buildHistoryRows(state, result) {
    var currentBalance = result.repayableCents - result.startingRepaidCents;

    return (state.repayments || []).map(function (repayment) {
      currentBalance -= repayment.amountCents;

      return {
        date: repayment.date || "",
        dateText: formatDate(repayment.date),
        amountCents: repayment.amountCents,
        note: repayment.note || "",
        balanceAfterCents: currentBalance,
        balanceAfterText: balanceAfterText(currentBalance, state.currency),
      };
    });
  }

  function calculatePartialRepayment(state) {
    var monetary = [state.originalAmountCents === undefined ? 0 : state.originalAmountCents, state.startingRepaidCents === undefined ? 0 : state.startingRepaidCents, state.adjustmentAddedCents === undefined ? 0 : state.adjustmentAddedCents, state.adjustmentWaivedCents === undefined ? 0 : state.adjustmentWaivedCents].concat((state.repayments || []).map(function (row) { return row.amountCents; }));
    if (monetary.some(function (value) { return !Number.isSafeInteger(value) || value < 0; })) throw new RangeError("Use non-negative safe integer cents.");
    if (monetary.reduce(function (sum, value) { return sum + BigInt(value); }, 0n) > BigInt(MAX_MONEY_CENTS)) throw new RangeError("The sum of all entered amounts exceeds the safe limit.");
    if ((state.repayments || []).some(function (row) { return row.date && formatDate(row.date) === "Invalid date"; })) throw new RangeError("Enter a valid calendar date or leave it blank.");
    var originalAmountCents = state.originalAmountCents || 0;
    var startingRepaidCents = state.startingRepaidCents || 0;
    var adjustmentAddedCents = state.adjustmentAddedCents || 0;
    var adjustmentWaivedCents = state.adjustmentWaivedCents || 0;
    var totalRowRepaymentsCents = (state.repayments || []).reduce(function (sum, repayment) {
      return sum + (repayment.amountCents || 0);
    }, 0);
    var adjustedOriginalCents = originalAmountCents + adjustmentAddedCents;
    var repayableCents = Math.max(0, adjustedOriginalCents - adjustmentWaivedCents);
    var totalRepaidCents = startingRepaidCents + totalRowRepaymentsCents;
    var remainingCents = repayableCents - totalRepaidCents;
    var amountStillOpenCents = Math.max(0, remainingCents);
    var overpaymentCents = Math.max(0, totalRepaidCents - repayableCents);
    var progressPercent = 0;
    var result;

    if (repayableCents > 0) {
      progressPercent = Math.min(100, Math.max(0, (totalRepaidCents / repayableCents) * 100));
      if (remainingCents > 0) progressPercent = Math.min(99.99999999999999, progressPercent);
    } else if (totalRepaidCents > 0) {
      progressPercent = 100;
    }

    result = {
      adjustedOriginalCents: adjustedOriginalCents,
      repayableCents: repayableCents,
      startingRepaidCents: startingRepaidCents,
      totalRowRepaymentsCents: totalRowRepaymentsCents,
      totalRepaidCents: totalRepaidCents,
      remainingCents: remainingCents,
      amountStillOpenCents: amountStillOpenCents,
      overpaymentCents: overpaymentCents,
      status: statusFromAmounts(repayableCents, totalRepaidCents, remainingCents),
      progressPercent: progressPercent,
      historyRows: [],
    };

    result.historyRows = buildHistoryRows(state, result);
    return result;
  }

  function balanceAfterText(cents, currency) {
    if (cents > 0) return formatMoney(cents, currency) + " still open";
    if (cents === 0) return "All settled";
    return "Overpaid by " + formatMoney(Math.abs(cents), currency);
  }

  function peopleAndPurpose(state) {
    return {
      repaying: cleanText(state.repayingPerson, 60),
      receiving: cleanText(state.receivingPerson, 60),
      purpose: cleanText(state.purpose, 120),
    };
  }

  function resultSummaryText(state, result) {
    var names = peopleAndPurpose(state);
    var paid = formatMoney(result.totalRepaidCents, state.currency);
    var due = formatMoney(result.repayableCents, state.currency);
    var remaining = formatMoney(result.amountStillOpenCents, state.currency);
    var purpose = names.purpose ? " for " + names.purpose : "";
    var who = names.repaying ? names.repaying + " has paid" + (names.receiving ? " " + names.receiving : "") + " " + paid : "Payments recorded: " + paid;
    if (result.overpaymentCents > 0) return who + " against " + due + " due" + purpose + ". Overpayment: " + formatMoney(result.overpaymentCents, state.currency) + ". Nothing remains to pay. Check the record before another transfer.";
    if (result.status === "Nothing to repay") return "No amount remains to repay after adjustments" + purpose + ". No payments are recorded.";
    if (result.totalRepaidCents === 0) return "No payments are recorded yet. " + due + " is still owed" + purpose + ".";
    if (result.amountStillOpenCents === 0) return who + ". The " + due + " due" + purpose + " is fully repaid.";
    return who + " toward " + due + " due" + purpose + ". " + remaining + " is still owed.";
  }

  function adjustmentDescription(state, result) {
    var added = state.adjustmentAddedCents || 0;
    var waived = state.adjustmentWaivedCents || 0;
    if (!added && !waived) return "";
    if (waived > result.adjustedOriginalCents) return (added ? " I added " + formatMoney(added, state.currency) + " to the original amount." : "") + " The entered waiver of " + formatMoney(waived, state.currency) + " removes the full " + formatMoney(result.adjustedOriginalCents, state.currency) + " balance. It is not a payment.";
    if (added && waived) return " I added " + formatMoney(added, state.currency) + " to the original amount and subtracted " + formatMoney(waived, state.currency) + " that was waived.";
    if (added) return " I added " + formatMoney(added, state.currency) + " to the original amount.";
    return " " + formatMoney(waived, state.currency) + " was waived.";
  }

  function buildShortMessage(state, result) {
    var names = peopleAndPurpose(state);
    var received = state.perspective !== "made";
    var recipient = received ? names.repaying : names.receiving;
    var prefix = recipient ? "Hi " + recipient + ". " : "";
    var paid = formatMoney(result.totalRepaidCents, state.currency);
    var due = formatMoney(result.repayableCents, state.currency);
    var remaining = formatMoney(result.amountStillOpenCents, state.currency);
    var purpose = names.purpose ? " for " + names.purpose : "";
    var adjustment = adjustmentDescription(state, result);
    var intro = received ? "I've received " : "I've paid back ";
    if (result.overpaymentCents > 0) return prefix + intro + paid + " against a balance of " + due + purpose + "." + adjustment + " That's an overpayment of " + formatMoney(result.overpaymentCents, state.currency) + ". Nothing remains to pay. Let's check the record before another transfer.";
    if (result.status === "Nothing to repay") return prefix + "Nothing remains to repay" + purpose + "." + adjustment + " No payments are recorded.";
    if (result.totalRepaidCents === 0) return prefix + "No payments are recorded yet. " + (received ? "The remaining balance is " : "I still owe you ") + due + purpose + "." + adjustment;
    if (result.amountStillOpenCents === 0) return prefix + (received ? "I've received the full " : "I've paid back the full ") + due + purpose + ". We're settled." + adjustment;
    return prefix + intro + paid + " of the " + due + purpose + ". " + (received ? "That leaves " : "I still owe you ") + remaining + ". Does that match your records?" + adjustment;
  }

  function buildHistorySummary(state, result) {
    var names = peopleAndPurpose(state);
    var lines = [
      "Partial repayment summary:",
      "Original amount: " + formatMoney(state.originalAmountCents, state.currency),
      "Amount due after adjustments: " + formatMoney(result.repayableCents, state.currency),
      "Already repaid before listed payments: " + formatMoney(result.startingRepaidCents, state.currency),
    ];

    if (names.purpose) lines.push("For: " + names.purpose);
    if (names.repaying) lines.push("Person repaying: " + names.repaying);
    if (names.receiving) lines.push("Person receiving: " + names.receiving);
    if (state.adjustmentAddedCents > 0) {
      lines.push("Amount added to this same balance: " + formatMoney(state.adjustmentAddedCents, state.currency));
    }

    if (state.adjustmentWaivedCents > 0) {
      lines.push("Amount waived or forgiven: " + formatMoney(state.adjustmentWaivedCents, state.currency));
    }

    lines.push("Repayments:");

    if (result.historyRows.length === 0) {
      lines.push("* No listed partial repayments");
    } else {
      result.historyRows.forEach(function (row) {
        var note = row.note ? " - " + row.note : "";
        lines.push("* " + row.dateText + ": " + formatMoney(row.amountCents, state.currency) + note);
      });
    }

    lines.push("Total repaid: " + formatMoney(result.totalRepaidCents, state.currency));
    lines.push("Remaining balance: " + formatMoney(result.amountStillOpenCents, state.currency));

    if (result.overpaymentCents > 0) {
      lines.push("Overpayment: " + formatMoney(result.overpaymentCents, state.currency));
    }

    lines.push("Status: " + result.status);

    return lines.join("\n");
  }

  function buildRecordNote(state, result) {
    var listed = result.historyRows.length ? result.historyRows.map(function (row) { return formatMoney(row.amountCents, state.currency); }).join(", ") : "none";
    return resultSummaryText(state, result) + "\nListed payments in entry order: " + listed + ".\nEarlier payments: " + formatMoney(result.startingRepaidCents, state.currency) + ". Earlier payments are included once in the total repaid.";
  }

  function setError(key, message) {
    var error = els.errors && els.errors[key];
    if (error) error.textContent = message || "";
  }

  function setRowError(row, message) {
    var error = row.el ? row.el.querySelector("[data-row-error]") : null;
    if (error) error.textContent = message || "";
  }

  function clearErrors() {
    Object.keys(els.errors || {}).forEach(function (key) {
      setError(key, "");
    });

    if (els.form) Array.prototype.forEach.call(els.form.querySelectorAll("[aria-invalid]"), function (input) { input.removeAttribute("aria-invalid"); });
    if (els.rows) {
      Array.prototype.forEach.call(els.rows.querySelectorAll("[data-row-error], [data-date-error]"), function (error) {
        error.textContent = "";
      });
    }

    if (els.formStatus) els.formStatus.textContent = "";
  }

  function readRepaymentRows() {
    if (!els.rows) return [];

    return Array.prototype.map.call(els.rows.querySelectorAll("[data-repayment-row]"), function (row) {
      var dateInput = row.querySelector("[name='repaymentDate']");
      var amountInput = row.querySelector("[name='repaymentAmount']");
      var noteInput = row.querySelector("[name='repaymentNote']");
      var date = dateInput ? dateInput.value : "";
      var amountRaw = amountInput ? amountInput.value : "";
      var note = cleanText(noteInput ? noteInput.value : "", 120);
      var amountCents = parseMoney(amountRaw);

      return {
        el: row,
        amountInput: amountInput,
        dateInput: dateInput,
        date: date,
        amountRaw: amountRaw,
        amountCents: amountCents,
        note: note,
        active: Boolean(date || amountRaw || note),
      };
    });
  }

  function getPerspective() {
    var checked = root.document.querySelector("input[name='perspective']:checked");
    return checked ? checked.value : "received";
  }

  function getValues() {
    return {
      currencyRaw: els.currency ? els.currency.value : "",
      currency: cleanText(els.currency ? els.currency.value : "", 8) || "$",
      originalRaw: els.original ? els.original.value : "",
      originalAmountCents: parseMoney(els.original ? els.original.value : ""),
      purpose: cleanText(els.purpose ? els.purpose.value : "", 120),
      repayingPerson: cleanText(els.repayingPerson ? els.repayingPerson.value : "", 60),
      receivingPerson: cleanText(els.receivingPerson ? els.receivingPerson.value : "", 60),
      perspective: getPerspective(),
      startingRaw: els.startingRepaid ? els.startingRepaid.value : "",
      startingRepaidCents: optionalMoneyToCents(els.startingRepaid ? els.startingRepaid.value : ""),
      adjustmentAddedRaw: els.adjustmentAdded ? els.adjustmentAdded.value : "",
      adjustmentAddedCents: optionalMoneyToCents(els.adjustmentAdded ? els.adjustmentAdded.value : ""),
      adjustmentWaivedRaw: els.adjustmentWaived ? els.adjustmentWaived.value : "",
      adjustmentWaivedCents: optionalMoneyToCents(els.adjustmentWaived ? els.adjustmentWaived.value : ""),
      rows: readRepaymentRows(),
    };
  }

  function validate(values, report) {
    clearErrors();
    var failures = [];
    function problem(input, error, message) {
      if (input) failures.push(input);
      if (report) {
        if (input) input.setAttribute("aria-invalid", "true");
        if (error) error.textContent = message;
      }
    }
    if (values.currencyRaw.trim() && !/^[\p{Sc}\p{L} ]{1,8}$/u.test(values.currencyRaw.trim())) problem(els.currency, byId("prc-currency-error"), "Use a currency symbol or letters, such as $, NZ$, Rp or €. No digits or signs.");
    var moneyHint = "Use 1,200.50 or 1200,50, with at most 2 decimal places. No signs.";
    if (values.originalAmountCents === null || !Number.isSafeInteger(values.originalAmountCents) || values.originalAmountCents <= 0) problem(els.original, els.errors.original, "Enter an original amount greater than zero. " + moneyHint);
    [[els.startingRepaid, "starting", values.startingRepaidCents], [els.adjustmentAdded, "adjustmentAdded", values.adjustmentAddedCents], [els.adjustmentWaived, "adjustmentWaived", values.adjustmentWaivedCents]].forEach(function (field) {
      if (!Number.isSafeInteger(field[2])) problem(field[0], els.errors[field[1]], moneyHint);
    });
    values.rows.forEach(function (row) {
      if ((row.dateInput.validity && row.dateInput.validity.badInput)) problem(row.dateInput, row.el.querySelector("[data-date-error]"), "Enter a real calendar date, or leave it blank.");
      if (!row.active) return;
      if (!Number.isSafeInteger(row.amountCents) || row.amountCents <= 0) problem(row.amountInput, row.el.querySelector("[data-row-error]"), "Enter a payment greater than zero, or leave the row blank. " + moneyHint);
      if (row.date && formatDate(row.date) === "Invalid date") problem(row.dateInput, row.el.querySelector("[data-date-error]"), "Enter a real calendar date, or leave it blank.");
    });
    if (!failures.length) {
      var total = 0n;
      var amounts = [{input: els.original, amount: values.originalAmountCents, error: els.errors.original}, {input: els.startingRepaid, amount: values.startingRepaidCents, error: els.errors.starting}, {input: els.adjustmentAdded, amount: values.adjustmentAddedCents, error: els.errors.adjustmentAdded}, {input: els.adjustmentWaived, amount: values.adjustmentWaivedCents, error: els.errors.adjustmentWaived}].concat(values.rows.filter(function (row) { return row.active; }).map(function (row) { return {input: row.amountInput, amount: row.amountCents, error: row.el.querySelector("[data-row-error]")}; }));
      amounts.forEach(function (field) { total += BigInt(field.amount); if (total > BigInt(MAX_MONEY_CENTS)) problem(field.input, field.error, "The sum of all entered amounts must not exceed 90,071,992,547,409.91. " + moneyHint); });
    }
    var inputs = Array.prototype.slice.call(els.form.querySelectorAll("input"));
    firstInvalid = inputs.find(function (input) { return failures.indexOf(input) !== -1; }) || null;
    if (failures.length && report && els.formStatus) els.formStatus.textContent = "Fix the highlighted field to update the result.";
    return failures.length === 0;
  }

  function toCalculationState(values) {
    return {
      currency: values.currency,
      originalAmountCents: values.originalAmountCents,
      startingRepaidCents: values.startingRepaidCents,
      adjustmentAddedCents: values.adjustmentAddedCents,
      adjustmentWaivedCents: values.adjustmentWaivedCents,
      purpose: values.purpose,
      repayingPerson: values.repayingPerson,
      receivingPerson: values.receivingPerson,
      perspective: values.perspective,
      repayments: values.rows.filter(function (row) {
        return row.active;
      }).map(function (row) {
        return {
          date: row.date,
          amountCents: row.amountCents,
          note: row.note,
        };
      }),
    };
  }

  function setText(selector, text) {
    var element = root.document.querySelector(selector);
    if (element) element.textContent = text;
  }

  function setCopyButtonsDisabled(disabled) {
    Array.prototype.forEach.call(root.document.querySelectorAll("[data-copy-output]"), function (button) {
      button.disabled = disabled;
    });
  }

  function resetCopyFeedback() {
    revision++;
    copySequence++;
    if (els.copyStatus) els.copyStatus.textContent = "";
    Array.prototype.forEach.call(root.document.querySelectorAll("[data-copy-output]"), function (button) {
      root.clearTimeout(button.copyTimer);
      button.textContent = button.getAttribute("data-original-text") || button.textContent;
      button.removeAttribute("aria-busy");
    });
  }

  function focusField(input) {
    if (!input) return;
    var parent = input.parentNode;
    while (parent) { if (String(parent.tagName).toLowerCase() === "details") parent.open = true; parent = parent.parentNode; }
    input.focus({ preventScroll: true });
    input.scrollIntoView({ block: "nearest" });
  }

  function scrollToResult() {
    if (!els.results) return;
    els.results.focus({ preventScroll: true });
    var reduced = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    els.results.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function renderEmptyState() {
    hasRenderedResult = false;
    resetCopyFeedback();
    if (els.results) els.results.hidden = true;
    var emptyExample = root.document.querySelector("[data-empty-example]");
    if (emptyExample) emptyExample.hidden = false;
    if (els.resultApp) els.resultApp.hidden = true;
    lastOutput = {
      message: "",
      summary: "",
      record: "",
    };

    setText("[data-result-summary]", "Enter an original amount and at least one repayment, or load an example, to see the remaining balance.");
    setText("[data-result-status]", "Ready");
    setText("[data-summary='remaining']", "\u2014");
    setText("[data-summary='totalRepaid']", "\u2014");
    setText("[data-summary='original']", "\u2014");
    setText("[data-output='message']", "Add a valid calculation to create a copyable update message.");
    setText("[data-output='summary']", "Add repayments to create a summary.");
    setText("[data-output='record']", "Add a valid calculation to create a record note.");

    if (els.resultNote) els.resultNote.textContent = "";
    if (els.historyBody) {
      els.historyBody.innerHTML = "<tr><td colspan=\"4\">Add a partial repayment above to see the balance after each payment.</td></tr>";
    }
    updateProgress(0, "0% repaid");
    setCopyButtonsDisabled(true);
  }

  function updateProgress(progress, label) {
    var normalized = Math.min(100, Math.max(0, progress || 0));

    if (els.progressLabel) els.progressLabel.textContent = label;
    if (els.progressBar) {
      els.progressBar.setAttribute("aria-valuenow", String(normalized));
      els.progressBar.setAttribute("aria-valuetext", label);
    }
    if (els.progressFill) {
      els.progressFill.style.width = normalized + "%";
    }
  }

  function progressLabel(result) {
    if (result.status === "Nothing to repay") return "No repayable balance";
    if (result.totalRepaidCents === 0) return "No payments yet";
    if (result.status === "Fully repaid") return "100% repaid";
    if (result.status === "Overpaid") return "Overpaid";
    var rounded = Math.round(result.progressPercent);
    if (rounded === 0) return "<1% repaid";
    if (rounded >= 100) return ">99% repaid";
    return rounded + "% repaid";
  }

  function renderHistoryRows(state, result) {
    if (!els.historyBody) return;

    if (result.historyRows.length === 0) {
      els.historyBody.innerHTML = "<tr><td colspan=\"4\">Add a partial repayment above to see the balance after each payment.</td></tr>";
      return;
    }

    els.historyBody.innerHTML = "";

    result.historyRows.forEach(function (row) {
      var tr = root.document.createElement("tr");
      tr.setAttribute("role", "row");
      var cells = [
        { label: "Date", text: row.dateText },
        { label: "Repayment", text: formatMoney(row.amountCents, state.currency) },
        { label: "Note", text: row.note || "No note" },
        { label: "Balance after", text: row.balanceAfterText },
      ];

      cells.forEach(function (cell) {
        var td = root.document.createElement("td");
        td.setAttribute("role", "cell");
        td.setAttribute("data-label", cell.label);
        td.textContent = cell.text;
        tr.appendChild(td);
      });

      els.historyBody.appendChild(tr);
    });
  }

  function renderResult(state, result) {
    var summary = resultSummaryText(state, result);
    var shortMessage = buildShortMessage(state, result);
    var historySummary = buildHistorySummary(state, result);
    var recordNote = buildRecordNote(state, result);

    hasRenderedResult = true;
    resetCopyFeedback();
    if (els.results) els.results.hidden = false;
    var emptyExample = root.document.querySelector("[data-empty-example]");
    if (emptyExample) emptyExample.hidden = true;
    if (els.resultApp) els.resultApp.hidden = result.status !== "Partially repaid" || result.amountStillOpenCents <= 0 || result.totalRepaidCents <= 0;
    lastOutput.message = shortMessage;
    lastOutput.summary = historySummary;
    lastOutput.record = recordNote;

    var summaryElement = root.document.querySelector("[data-result-summary]");
    if (summaryElement) {
      summaryElement.classList.toggle("sr-only", !state.adjustmentAddedCents && !state.adjustmentWaivedCents);
      summaryElement.textContent = state.adjustmentAddedCents || state.adjustmentWaivedCents ? adjustmentDescription(state, result).trim() + " The amount to repay after adjustments is " + formatMoney(result.repayableCents, state.currency) + "." : summary;
    }
    var pill = root.document.querySelector("[data-result-status]");
    if (pill) pill.hidden = result.overpaymentCents > 0;
    var progressWrap = root.document.querySelector(".prc-progress-wrap");
    if (progressWrap) progressWrap.hidden = result.status !== "Partially repaid" && result.status !== "Fully repaid";
    setText("[data-result-status]", result.status);
    setText("[data-summary='remaining']", formatMoney(result.overpaymentCents || result.amountStillOpenCents, state.currency));
    setText("[data-remaining-label]", result.overpaymentCents > 0 ? "Overpayment — check before paying again" : "Remaining balance");
    setText("[data-summary='totalRepaid']", formatMoney(result.totalRepaidCents, state.currency));
    setText("[data-summary='original']", formatMoney(state.originalAmountCents, state.currency));
    setText("[data-output='message']", shortMessage);
    setText("[data-output='summary']", historySummary);
    setText("[data-output='record']", recordNote);


    if (els.resultNote) els.resultNote.textContent = "";

    renderHistoryRows(state, result);
    updateProgress(result.progressPercent, progressLabel(result));
    setCopyButtonsDisabled(false);
  }

  function generate(options) {
    var values = getValues();
    var report = Boolean(options && options.report);
    if (!validate(values, report)) {
      renderEmptyState();
      if (report) focusField(firstInvalid);
      return false;
    }
    var state = toCalculationState(values);
    var result = calculatePartialRepayment(state);
    renderResult(state, result);
    if (options && options.scroll) scrollToResult();
    return true;
  }

  function updateRowControls() {
    var rows = els.rows ? els.rows.querySelectorAll("[data-repayment-row]") : [];

    Array.prototype.forEach.call(rows, function (row, index) {
      var number = index + 1;
      var remove = row.querySelector("[data-remove-row]");
      var date = row.querySelector("[name='repaymentDate']");
      var amount = row.querySelector("[name='repaymentAmount']");
      var note = row.querySelector("[name='repaymentNote']");
      var dateHelp = row.querySelector(".prc-field-hint");
      var error = row.querySelector("[data-row-error]");
      var dateError = row.querySelector("[data-date-error]");

      updateInput(row, date, "date", number);
      updateInput(row, amount, "amount", number);
      updateInput(row, note, "note", number);

      if (dateHelp) {
        dateHelp.id = "prc-row-" + number + "-date-help";
        if (date) date.setAttribute("aria-describedby", dateHelp.id + (dateError ? " prc-row-" + number + "-date-error" : ""));
      }

      if (dateError) dateError.id = "prc-row-" + number + "-date-error";
      if (error) {
        error.id = "prc-row-" + number + "-amount-error";
        if (amount) amount.setAttribute("aria-describedby", error.id);
      }

      if (remove) {
        remove.disabled = rows.length === 1;
        remove.setAttribute("aria-label", "Remove partial repayment row " + number);
      }
    });
  }

  function updateInput(row, input, type, number) {
    if (!input) return;
    var label = input.parentNode.querySelector("label");
    input.id = "prc-row-" + number + "-" + type;
    if (label) {
      label.setAttribute("for", input.id);
      if (type === "amount") label.textContent = "Payment " + number;
    }
  }

  function createRepaymentRow(data) {
    var row = root.document.createElement("div");
    row.className = "prc-repayment-row";
    row.setAttribute("data-repayment-row", "");
    row.innerHTML = [
      '<div class="prc-field prc-payment-amount">',
      '<label>Payment</label>',
      '<input name="repaymentAmount" type="text" inputmode="decimal" placeholder="200.00">',
      '<p class="prc-validation" data-row-error aria-live="polite">',
      '</p>',
      '</div>',
      '<button type="button" class="prc-icon-button" data-remove-row>Remove</button>',
      '<details class="prc-row-details">',
      '<summary>Date and note (optional)</summary>',
      '<div class="prc-row-metadata">',
      '<div class="prc-field">',
      '<label>Date</label>',
      '<input name="repaymentDate" type="date">',
      '<p class="prc-field-hint">Optional.</p>',
      '<p class="prc-validation" data-date-error aria-live="polite">',
      '</p>',
      '</div>',
      '<div class="prc-field">',
      '<label>Note</label>',
      '<input name="repaymentNote" type="text" maxlength="120" placeholder="Payment reference" autocomplete="off">',
      '</div>',
      '</div>',
      '</details>',
    ].join("");
    if (data) {
      row.querySelector("[name='repaymentDate']").value = data.date || "";
      row.querySelector("[name='repaymentAmount']").value = data.amount || "";
      row.querySelector("[name='repaymentNote']").value = data.note || "";
    }
    return row;
  }

  function setRepaymentRows(rows) {
    if (!els.rows) return;

    els.rows.innerHTML = "";
    (rows && rows.length ? rows : [{}]).forEach(function (rowData) {
      els.rows.appendChild(createRepaymentRow(rowData));
    });
    updateRowControls();
  }

  function addRow(data) {
    if (!els.rows) return;

    var added = createRepaymentRow(data || {});
    els.rows.appendChild(added);
    updateRowControls();
    generate();
    focusField(added.querySelector("[name='repaymentAmount']"));
  }

  function loadExample(exampleKey) {
    var examples = {
      "temporary-support": {
        original: "720",
        purpose: "rent and groceries",
        repayingPerson: "Alex",
        receivingPerson: "Maya",
        starting: "0",
        rows: [
          { date: "2026-06-01", amount: "200", note: "first repayment" },
          { date: "2026-06-08", amount: "150", note: "bank transfer" },
          { date: "2026-06-12", amount: "100", note: "after payday" },
        ],
      },
      "friend-repayment": {
        original: "200",
        purpose: "concert tickets",
        repayingPerson: "Sam",
        receivingPerson: "Jordan",
        starting: "0",
        rows: [
          { date: "2026-06-12", amount: "120", note: "first partial repayment" },
        ],
      },
      "client-payment": {
        original: "600",
        purpose: "design work",
        repayingPerson: "Sam",
        receivingPerson: "Lee",
        starting: "150",
        rows: [
          { date: "2026-06-12", amount: "300", note: "second payment" },
        ],
      },
    };
    var example = examples[exampleKey] || examples["temporary-support"];
    var entered = els.currency && els.currency.value.trim() !== "$" || getPerspective() !== "received" || els.original && els.original.value.trim() || els.purpose && els.purpose.value.trim() || els.repayingPerson && els.repayingPerson.value.trim() || els.receivingPerson && els.receivingPerson.value.trim() || [els.startingRepaid, els.adjustmentAdded, els.adjustmentWaived].some(function (input) { return input && input.value.trim() && parseMoney(input.value) !== 0; }) || readRepaymentRows().some(function (row) { return row.active; });
    if (entered && (!exampleLoaded || exampleEdited) && root.confirm && !root.confirm("Replace your entries with this example?")) { generate(); return; }
    Array.prototype.forEach.call(root.document.querySelectorAll("input[name='perspective']"), function (radio) { radio.checked = radio.value === "received"; });
    exampleLoaded = true;
    exampleEdited = false;
    setText("[data-example-status]", "Example loaded. Clear fields to start your own calculation.");

    if (els.currency) els.currency.value = "$";
    if (els.original) els.original.value = example.original;
    if (els.purpose) els.purpose.value = example.purpose;
    if (els.repayingPerson) els.repayingPerson.value = example.repayingPerson;
    if (els.receivingPerson) els.receivingPerson.value = example.receivingPerson;
    if (els.startingRepaid) els.startingRepaid.value = example.starting;
    if (els.adjustmentAdded) els.adjustmentAdded.value = "0";
    if (els.adjustmentWaived) els.adjustmentWaived.value = "0";

    setRepaymentRows(example.rows);
    generate({ scroll: true });
  }

  function clearFields() {
    Array.prototype.forEach.call(root.document.querySelectorAll("input[name='perspective']"), function (radio) { radio.checked = radio.value === "received"; });
    if (els.currency) els.currency.value = "$";
    if (els.original) els.original.value = "";
    if (els.purpose) els.purpose.value = "";
    if (els.repayingPerson) els.repayingPerson.value = "";
    if (els.receivingPerson) els.receivingPerson.value = "";
    if (els.startingRepaid) els.startingRepaid.value = "0";
    if (els.adjustmentAdded) els.adjustmentAdded.value = "0";
    if (els.adjustmentWaived) els.adjustmentWaived.value = "0";

    exampleLoaded = false; exampleEdited = false;
    setText("[data-example-status]", "");
    setRepaymentRows([{}]);
    if (els.form) Array.prototype.forEach.call(els.form.querySelectorAll("details"), function (details) { details.open = false; });
    if (els.results) Array.prototype.forEach.call(els.results.querySelectorAll("details"), function (details) { details.open = false; });
    clearErrors();
    renderEmptyState();
    focusField(els.original);
  }

  function fallbackCopyText(text) {
    return new Promise(function (resolve, reject) {
      var activeElement = root.document.activeElement;
      var textarea = root.document.createElement("textarea");
      function cleanup() {
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
        if (activeElement && root.document.contains(activeElement)) activeElement.focus({ preventScroll: true });
      }
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      textarea.style.left = "-9999px";
      root.document.body.appendChild(textarea);
      try {
        textarea.select();
        if (root.document.execCommand("copy")) {
          cleanup();
          resolve();
          return;
        }
        cleanup();
        reject(new Error("Copy command failed"));
      } catch (error) {
        cleanup();
        reject(error);
      }
    });
  }

  async function copyText(text, current) {
    try {
      var clipboard = root.navigator && root.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === "function") { await clipboard.writeText(text); return; }
    } catch (error) {}
    if (!current()) throw new Error("Outdated copy");
    return fallbackCopyText(text);
  }

  function copyOutput(target, button) {
    var text = lastOutput[target] || "";
    if (!text || button.disabled || copyPending.get(button) === revision) return;
    var job = ++copySequence;
    var version = revision;
    var current = function () { return job === copySequence && version === revision && lastOutput[target] === text; };
    var label = button.getAttribute("data-original-text") || button.textContent;
    button.setAttribute("data-original-text", label);
    root.clearTimeout(button.copyTimer);
    copyJobs.set(button, job);
    copyPending.set(button, version);
    button.textContent = "Copying…";
    button.setAttribute("aria-busy", "true");
    if (els.copyStatus) { button.insertAdjacentElement("afterend", els.copyStatus); els.copyStatus.textContent = ""; }
    copyText(text, current).then(function () {
      if (!current()) return;
      button.textContent = "Copied";
      if (els.copyStatus) els.copyStatus.textContent = "Copied.";
      button.copyTimer = root.setTimeout(function () {
        if (copyJobs.get(button) !== job) return;
        button.textContent = label;
        if (current() && els.copyStatus) els.copyStatus.textContent = "";
      }, 1800);
    }).catch(function () {
      if (!current()) return;
      button.textContent = label;
      if (els.copyStatus) els.copyStatus.textContent = "Copy did not work. Select the text and copy it manually.";
    }).finally(function () {
      if (copyPending.get(button) === version) copyPending.delete(button);
      if (copyJobs.get(button) === job) {
        button.removeAttribute("aria-busy");
        if (!current()) button.textContent = label;
      }
    });
  }

  function bindEvents() {
    if (!els.form) return;
    els.form.addEventListener("submit", function (event) { event.preventDefault(); generate({ scroll: true, report: true }); });
    function edited() {
      if (exampleLoaded) { exampleEdited = true; setText("[data-example-status]", "Editing the example. Clear fields to start your own calculation."); }
      generate();
    }
    els.form.addEventListener("input", edited);
    els.form.addEventListener("change", edited);
    root.document.addEventListener("click", function (event) {
      var exampleButton = event.target.closest("[data-example]");
      var actionButton = event.target.closest("[data-action]");
      var removeButton = event.target.closest("[data-remove-row]");
      var copyButton = event.target.closest("[data-copy-output]");
      if (exampleButton) { if (!exampleButton.disabled) loadExample(exampleButton.getAttribute("data-example")); return; }
      if (actionButton) {
        if (actionButton.getAttribute("data-action") === "add-row") { if (exampleLoaded) { exampleEdited = true; setText("[data-example-status]", "Editing the example. Clear fields to start your own calculation."); } addRow(); }
        if (actionButton.getAttribute("data-action") === "clear-fields") clearFields();
        return;
      }
      if (removeButton) {
        var row = removeButton.closest("[data-repayment-row]");
        var rows = Array.prototype.slice.call(els.rows.querySelectorAll("[data-repayment-row]"));
        if (row && rows.length > 1) {
          var index = rows.indexOf(row); row.parentNode.removeChild(row); updateRowControls();
          if (exampleLoaded) { exampleEdited = true; setText("[data-example-status]", "Editing the example. Clear fields to start your own calculation."); }
          generate();
          var next = els.rows.querySelectorAll("[data-repayment-row]");
          focusField(next[Math.min(index, next.length - 1)].querySelector("[name='repaymentAmount']"));
        }
        return;
      }
      if (copyButton) copyOutput(copyButton.getAttribute("data-copy-output"), copyButton);
    });
  }

  function init() {
    ready(function () {
      els = {
        form: byId("partial-repayment-form"),
        currency: byId("prc-currency"),
        original: byId("prc-original"),
        purpose: byId("prc-purpose"),
        repayingPerson: byId("prc-repaying-person"),
        receivingPerson: byId("prc-receiving-person"),
        startingRepaid: byId("prc-starting-repaid"),
        adjustmentAdded: byId("prc-adjustment-added"),
        adjustmentWaived: byId("prc-adjustment-waived"),
        rows: root.document.querySelector("[data-repayment-rows]"),
        formStatus: root.document.querySelector("[data-form-status]"),
        results: byId("partial-repayment-results"),
        resultNote: root.document.querySelector("[data-result-note]"),
        resultApp: root.document.querySelector("[data-result-app]"),
        progressLabel: root.document.querySelector("[data-progress-label]"),
        progressBar: root.document.querySelector("[data-progress-bar]"),
        progressFill: root.document.querySelector("[data-progress-fill]"),
        historyBody: root.document.querySelector("[data-history-body]"),
        copyStatus: root.document.querySelector("[data-copy-status]"),
        errors: {
          currency: byId("prc-currency-error"),
          original: byId("prc-original-error"),
          starting: byId("prc-starting-repaid-error"),
          adjustmentAdded: byId("prc-adjustment-added-error"),
          adjustmentWaived: byId("prc-adjustment-waived-error"),
        },
      };

      updateRowControls();
      renderEmptyState();
      bindEvents();
      var controls = root.document.querySelector("[data-prc-controls]");
      if (controls) controls.disabled = false;
      var loadingHelp = root.document.querySelector("[data-calculator-fallback]");
      if (loadingHelp) loadingHelp.hidden = true;
      Array.prototype.forEach.call(root.document.querySelectorAll("[data-example]"), function (button) { button.disabled = false; if (button.closest(".prc-hero-example")) button.hidden = false; });
    });
  }

  return {
    MAX_MONEY_CENTS: MAX_MONEY_CENTS,
    progressLabel: progressLabel,
    parseMoney: parseMoney,
    formatMoney: formatMoney,
    calculatePartialRepayment: calculatePartialRepayment,
    buildHistoryRows: buildHistoryRows,
    buildShortMessage: buildShortMessage,
    buildHistorySummary: buildHistorySummary,
    buildRecordNote: buildRecordNote,
    init: init,
  };
});
