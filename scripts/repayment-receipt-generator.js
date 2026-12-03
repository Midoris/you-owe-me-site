(function () {
  "use strict";

  var allowedTone = ["Friendly", "Neutral", "More formal"];
  var allowedOutputLength = ["Short message", "Receipt summary", "Both"];
  var allowedMethods = ["", "Bank transfer", "Cash", "PayPal", "Venmo", "Wise", "Revolut", "Other"];
  var copyRevision = 0;
  var hasGenerated = false;
  var exampleEdited = false;

  var els = {};
  var exampleLoaded = false;
  var lastOutput = {
    message: "",
    summary: "",
    record: "",
  };

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
      return;
    }

    callback();
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function cleanText(value, maxLength) {
    return String(value || "")
      .replace(/[<>]/g, "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength);
  }

  function safeSelect(select, allowed, fallback) {
    if (!select || allowed.indexOf(select.value) === -1) return fallback;
    return select.value;
  }

  function todayInputValue() {
    var now = new Date();
    var year = now.getFullYear();
    var month = String(now.getMonth() + 1).padStart(2, "0");
    var day = String(now.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function formatDateForInput(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return "";
    var parts = String(value).split("-").map(Number);
    var date = new Date(0);
    date.setFullYear(parts[0], parts[1] - 1, parts[2]);
    date.setHours(12, 0, 0, 0);
    if (date.getFullYear() !== parts[0] || date.getMonth() !== parts[1] - 1 || date.getDate() !== parts[2]) return "";
    return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(date);
  }

  // Parse decimal text into exact cents; no floating-point rounding or exponent syntax.
  function parseNumber(value) {
    var text = String(value == null ? "" : value).trim();
    if (!text) return null;
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(text)) return NaN;
    var parts = text.split(".");
    var cents = BigInt(parts[0] || "0") * 100n + BigInt(((parts[1] || "") + "00").slice(0, 2));
    return cents <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(cents) : NaN;
  }

  function formatMoney(cents, currency) {
    var symbol = cleanText(currency, 6) || "$";
    if (!Number.isSafeInteger(cents)) return symbol + "0.00";
    var value = Math.abs(cents);
    return (cents < 0 ? "-" : "") + symbol + Math.floor(value / 100).toLocaleString("en-US") + "." + String(value % 100).padStart(2, "0");
  }

  function capitalizeFirst(value) {
    var text = String(value || "");
    if (!text) return text;
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function getValues() {
    var paidByRaw = cleanText(els.paidBy ? els.paidBy.value : "", 60);
    var receivedByRaw = cleanText(els.receivedBy ? els.receivedBy.value : "", 60);
    var reasonRaw = cleanText(els.reason ? els.reason.value : "", 120);
    var noteRaw = cleanText(els.note ? els.note.value : "", 220);
    var currency = cleanText(els.currency ? els.currency.value : "", 6) || "$";
    var method = safeSelect(els.method, allowedMethods, "");

    return {
      currency: currency,
      amount: parseNumber(els.amount ? els.amount.value : ""),
      amountRaw: els.amount ? els.amount.value : "",
      dateRaw: els.date ? els.date.value : "",
      dateText: formatDateForInput(els.date ? els.date.value : ""),
      method: method,
      paidByRaw: paidByRaw,
      receivedByRaw: receivedByRaw,
      paidBySummary: paidByRaw || "Not specified",
      paidBySubject: paidByRaw || "They",
      paidByObject: paidByRaw || "them",
      receivedBySummary: receivedByRaw || "Not specified",
      reasonRaw: reasonRaw,
      reason: reasonRaw || "Not specified",
      note: noteRaw,
      balanceBefore: parseNumber(els.balanceBefore ? els.balanceBefore.value : ""),
      balanceBeforeRaw: els.balanceBefore ? els.balanceBefore.value.trim() : "",
      tone: safeSelect(els.tone, allowedTone, "Friendly"),
      outputLength: safeSelect(els.outputLength, allowedOutputLength, "Both"),
    };
  }

  function validate(values) {
    var errors = {
      amount: "",
      balance: "",
    };
    var isValid = true;

    if (!Number.isFinite(values.amount) || values.amount <= 0) {
      var amountText = String(values.amountRaw || "").trim();
      errors.amount = !amountText ? "Enter the amount received." : values.amount === 0 ? "Enter an amount greater than 0." : /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(amountText) ? "Enter a smaller amount; this amount is too large to calculate exactly." : "Enter a positive amount with up to two decimal places.";
      isValid = false;
    }

    if (values.balanceBeforeRaw !== "" && (!Number.isFinite(values.balanceBefore) || values.balanceBefore < 0)) {
      errors.balance = /^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(values.balanceBeforeRaw) ? "Enter a smaller previous balance; this amount is too large to calculate exactly." : "Leave blank or enter 0 or more with up to two decimal places.";
      isValid = false;
    }

    if (els.amountError) els.amountError.textContent = errors.amount;
    if (els.balanceError) els.balanceError.textContent = errors.balance;
    if (els.amount) els.amount.setAttribute("aria-invalid", String(Boolean(errors.amount)));
    if (els.balanceBefore) els.balanceBefore.setAttribute("aria-invalid", String(Boolean(errors.balance)));

    return isValid;
  }

  function calculate(values) {
    if (values.balanceBeforeRaw === "") {
      return {
        status: "Payment received",
        balanceKnown: false,
        balanceAfter: null,
        remainingText: "Remaining balance was not calculated because no previous balance was entered.",
      };
    }

    var balanceAfter = values.balanceBefore - values.amount;

    if (balanceAfter > 0) {
      return {
        status: "Partially paid",
        balanceKnown: true,
        balanceAfter: balanceAfter,
        remainingText: "Remaining balance: " + formatMoney(balanceAfter, values.currency),
      };
    }

    if (balanceAfter === 0) {
      return {
        status: "Fully settled",
        balanceKnown: true,
        balanceAfter: 0,
        remainingText: "No remaining balance.",
      };
    }

    return {
      status: "Overpaid",
      balanceKnown: true,
      balanceAfter: balanceAfter,
      overpayment: Math.abs(balanceAfter),
      remainingText: "Overpayment: " + formatMoney(Math.abs(balanceAfter), values.currency),
    };
  }

  function sentenceLead(values) {
    if (values.paidByRaw) return "Thanks, " + values.paidByRaw + " -";
    return "Thanks -";
  }

  function paymentDetails(values) {
    return (values.reasonRaw ? " for " + values.reasonRaw : "") + (values.dateText ? " on " + values.dateText : "");
  }

  function buildFriendlyMessage(values, calc) {
    var amount = formatMoney(values.amount, values.currency);
    var lead = sentenceLead(values);

    if (calc.status === "Partially paid") {
      return lead + " I received " + amount + paymentDetails(values) + ". That leaves " + formatMoney(calc.balanceAfter, values.currency) + " to repay. Just keeping the record clear.";
    }

    if (calc.status === "Fully settled") {
      return lead + " I received the final " + amount + paymentDetails(values) + ". That settles this balance.";
    }

    if (calc.status === "Overpaid") {
      return lead + " I received " + amount + paymentDetails(values) + ". That looks like " + formatMoney(calc.overpayment, values.currency) + " more than the balance, so we may need to adjust it.";
    }

    return lead + " I received " + amount + paymentDetails(values) + ". Just keeping the record clear.";
  }

  function buildNeutralMessage(values, calc) {
    var amount = formatMoney(values.amount, values.currency);
    var from = "from " + values.paidByObject;
    var base = "Received " + amount + " " + from + paymentDetails(values) + ".";

    if (calc.status === "Partially paid") {
      return base + " Remaining balance: " + formatMoney(calc.balanceAfter, values.currency) + ".";
    }

    if (calc.status === "Fully settled") {
      return "Received the final " + amount + " " + from + paymentDetails(values) + ". No remaining balance.";
    }

    if (calc.status === "Overpaid") {
      return base + " Overpayment: " + formatMoney(calc.overpayment, values.currency) + ".";
    }

    return base + " Remaining balance was not calculated because no previous balance was entered.";
  }

  function buildFormalMessage(values, calc) {
    var amount = formatMoney(values.amount, values.currency);
    var from = "from " + values.paidByObject;
    var base = "Repayment confirmation: " + amount + " was received " + from + paymentDetails(values) + ".";

    if (calc.status === "Partially paid") {
      return base + " Remaining balance after this payment: " + formatMoney(calc.balanceAfter, values.currency) + ".";
    }

    if (calc.status === "Fully settled") {
      return base + " The entered balance is now fully settled.";
    }

    if (calc.status === "Overpaid") {
      return base + " Overpayment after this payment: " + formatMoney(calc.overpayment, values.currency) + ".";
    }

    return base + " Remaining balance was not calculated because no previous balance was entered.";
  }

  function buildMessage(values, calc) {
    if (values.tone === "Neutral") return buildNeutralMessage(values, calc);
    if (values.tone === "More formal") return buildFormalMessage(values, calc);
    return buildFriendlyMessage(values, calc);
  }

  function buildSummary(values, calc) {
    var lines = [
      "Repayment confirmation",
      "",
      "Paid by: " + values.paidBySummary,
      "Received by: " + values.receivedBySummary,
      "Amount received: " + formatMoney(values.amount, values.currency),
      "Date received: " + (capitalizeFirst(values.dateText) || "Not specified"),
      "For: " + capitalizeFirst(values.reason),
    ];

    if (values.method) {
      lines.push("Payment method: " + values.method);
    }

    if (calc.balanceKnown) {
      lines.push("Balance before payment: " + formatMoney(values.balanceBefore, values.currency));

      if (calc.status === "Overpaid") {
        lines.push("Overpayment: " + formatMoney(calc.overpayment, values.currency));
      } else {
        lines.push("Balance after payment: " + formatMoney(calc.balanceAfter, values.currency));
      }
    } else {
      lines.push("Remaining balance: Not calculated");
    }

    lines.push("Status: " + calc.status);

    if (values.note) {
      lines.push("Note: " + values.note);
    }

    return lines.join("\n");
  }

  function buildRecord(values, calc) {
    var amount = formatMoney(values.amount, values.currency);
    var date = capitalizeFirst(values.dateText);
    var reason = values.reason;
    var opener = (date ? date + " - " : "") + (values.paidByRaw ? values.paidBySubject + " repaid " : "Received ") + amount + (values.reasonRaw ? " for " + reason : "") + ".";

    if (calc.status === "Partially paid") {
      return opener + " Balance moved from " + formatMoney(values.balanceBefore, values.currency) + " to " + formatMoney(calc.balanceAfter, values.currency) + ".";
    }

    if (calc.status === "Fully settled") {
      return opener + " Balance is now fully settled.";
    }

    if (calc.status === "Overpaid") {
      return opener + " Payment is " + formatMoney(calc.overpayment, values.currency) + " over the entered balance.";
    }

    return opener;
  }

  function setOutputVisibility(outputLength) {
    var showMessage = outputLength === "Short message" || outputLength === "Both";
    var showSummary = outputLength === "Receipt summary" || outputLength === "Both";
    var showRecord = outputLength === "Both";

    if (els.messageCard) els.messageCard.classList.toggle("is-hidden", !showMessage);
    if (els.summaryCard) els.summaryCard.classList.toggle("is-hidden", !showSummary);
    if (els.recordCard) els.recordCard.classList.toggle("is-hidden", !showRecord);
  }

  function render(values, calc) {
    lastOutput.message = buildMessage(values, calc);
    lastOutput.summary = buildSummary(values, calc);
    lastOutput.record = buildRecord(values, calc);

    if (exampleLoaded) {
      var label = exampleEdited ? "[Edited example receipt]" : "[Example receipt]";
      lastOutput.message = label + " " + lastOutput.message;
      lastOutput.summary = label + "\n\n" + lastOutput.summary;
      lastOutput.record = label + " " + lastOutput.record;
    }

    if (els.resultTitle) els.resultTitle.textContent = exampleLoaded ? (exampleEdited ? "Edited example receipt" : "Example receipt") : "Your repayment confirmation";
    if (els.exampleInstructions) {
      els.exampleInstructions.hidden = !exampleLoaded;
      els.exampleInstructions.textContent = "This receipt uses fictional example details. Edit it to explore, or select Clear fields to start your own receipt.";
    }
    if (els.results) els.results.hidden = false;
    if (els.resultStatus) els.resultStatus.textContent = calc.status;
    if (els.resultSupport) els.resultSupport.textContent = calc.remainingText;
    if (els.outputMessage) els.outputMessage.textContent = lastOutput.message;
    if (els.outputSummary) els.outputSummary.textContent = lastOutput.summary;
    if (els.outputRecord) els.outputRecord.textContent = lastOutput.record;

    setOutputVisibility(values.outputLength);
  }

  function invalidateCopy() {
    copyRevision += 1;
    window.clearTimeout(els.copyStatusTimer);
    if (els.copyStatus) els.copyStatus.textContent = "";
  }

  function clearOutputs() {
    lastOutput = { message: "", summary: "", record: "" };
    [els.outputMessage, els.outputSummary, els.outputRecord, els.resultStatus, els.resultSupport].forEach(function (node) { if (node) node.textContent = ""; });
    if (els.results) els.results.hidden = true;
  }

  function scrollToNode(node) {
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  }

  function generate(options) {
    invalidateCopy();
    hasGenerated = true;
    var values = getValues();
    if (!validate(values)) {
      clearOutputs();
      if (options && options.scroll) {
        var invalid = !Number.isFinite(values.amount) || values.amount <= 0 ? els.amount : els.balanceBefore;
        if (invalid) invalid.focus();
      }
      return false;
    }

    render(values, calculate(values));

    if (options && options.scroll && els.results) {
      scrollToNode(els.results);
      if (els.resultTitle) els.resultTitle.focus({ preventScroll: true });
    }

    return true;
  }

  function loadExample() {
    var hasOwnDetails = [els.amount, els.balanceBefore, els.paidBy, els.receivedBy, els.reason, els.note, els.date, els.method].some(function (input) { return input && input.value.trim(); });
    if (!exampleLoaded && hasOwnDetails && !window.confirm("Replace your entered receipt details with the fictional example?")) return;
    exampleLoaded = true;
    exampleEdited = false;
    if (els.currency) els.currency.value = "$";
    if (els.amount) els.amount.value = "120";
    if (els.date) els.date.value = todayInputValue();
    if (els.method) els.method.value = "Bank transfer";
    if (els.paidBy) els.paidBy.value = "Alex";
    if (els.receivedBy) els.receivedBy.value = "Maya";
    if (els.reason) els.reason.value = "concert tickets";
    if (els.balanceBefore) els.balanceBefore.value = "200";
    if (els.note) els.note.value = "This covers part of the ticket balance.";
    if (els.tone) els.tone.value = "Friendly";
    if (els.outputLength) els.outputLength.value = "Both";

    generate({ scroll: true });
  }

  function clearFields() {
    invalidateCopy();
    hasGenerated = false;
    exampleLoaded = false;
    exampleEdited = false;
    if (els.currency) els.currency.value = "$";
    if (els.amount) els.amount.value = "";
    if (els.date) els.date.value = "";
    if (els.method) els.method.value = "";
    if (els.paidBy) els.paidBy.value = "";
    if (els.receivedBy) els.receivedBy.value = "";
    if (els.reason) els.reason.value = "";
    if (els.balanceBefore) els.balanceBefore.value = "";
    if (els.note) els.note.value = "";
    if (els.tone) els.tone.value = "Friendly";
    if (els.outputLength) els.outputLength.value = "Both";
    if (els.amountError) els.amountError.textContent = "";
    if (els.balanceError) els.balanceError.textContent = "";
    if (els.copyStatus) els.copyStatus.textContent = "";
    if (els.amount) els.amount.removeAttribute("aria-invalid");
    if (els.balanceBefore) els.balanceBefore.removeAttribute("aria-invalid");
    if (els.exampleInstructions) els.exampleInstructions.hidden = true;
    clearOutputs();
    if (els.amount) els.amount.focus();
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { return Promise.resolve(navigator.clipboard.writeText(text)); }
      catch (error) { return Promise.reject(error); }
    }
    return new Promise(function (resolve, reject) {
      var textarea = document.createElement("textarea");
      var previousFocus = document.activeElement;
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.top = "-9999px";
      document.body.appendChild(textarea);
      try {
        textarea.select();
        if (!document.execCommand("copy")) throw new Error("Copy denied");
        resolve();
      } catch (error) {
        reject(error);
      } finally {
        document.body.removeChild(textarea);
        if (previousFocus && previousFocus.focus) previousFocus.focus({ preventScroll: true });
      }
    });
  }

  function copyOutput(target) {
    var text = lastOutput[target] || "";
    if (!text || !els.results || els.results.hidden) return;
    invalidateCopy();
    var revision = copyRevision;
    copyText(text).then(function () {
      if (revision !== copyRevision) return;
      if (els.copyStatus) els.copyStatus.textContent = "Copied";
      els.copyStatusTimer = window.setTimeout(function () {
        if (revision === copyRevision && els.copyStatus) els.copyStatus.textContent = "";
      }, 1800);
    }).catch(function () {
      if (revision !== copyRevision) return;
      if (els.copyStatus) els.copyStatus.textContent = "Couldn’t copy automatically. Select the text and copy it manually.";
      var output = target === "message" ? els.outputMessage : target === "summary" ? els.outputSummary : els.outputRecord;
      if (output) {
        output.focus();
        var range = document.createRange();
        range.selectNodeContents(output);
        var selection = window.getSelection();
        if (selection) { selection.removeAllRanges(); selection.addRange(range); }
      }
    });
  }

  function bindEvents() {
    if (!els.form) return;

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      generate({ scroll: true });
    });

    function updateEditedReceipt() {
      invalidateCopy();
      if (exampleLoaded) exampleEdited = true;
      if (hasGenerated) generate();
    }
    els.form.addEventListener("input", updateEditedReceipt);
    els.form.addEventListener("change", updateEditedReceipt);

    document.addEventListener("click", function (event) {
      var actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        var action = actionButton.getAttribute("data-action");
        if (action === "use-example") loadExample();
        if (action === "clear-fields") clearFields();
        return;
      }

      var copyButton = event.target.closest("[data-copy-target]");
      if (copyButton) {
        copyOutput(copyButton.getAttribute("data-copy-target"));
      }
    });
  }

  ready(function () {
    els = {
      form: byId("receipt-generator-form"),
      currency: byId("receipt-currency"),
      amount: byId("receipt-amount"),
      date: byId("receipt-date"),
      method: byId("receipt-method"),
      paidBy: byId("receipt-paid-by"),
      receivedBy: byId("receipt-received-by"),
      reason: byId("receipt-reason"),
      balanceBefore: byId("receipt-balance-before"),
      note: byId("receipt-note"),
      tone: byId("receipt-tone"),
      outputLength: byId("receipt-output-length"),
      amountError: byId("receipt-amount-error"),
      balanceError: byId("receipt-balance-error"),
      results: byId("receipt-results"),
      resultTitle: byId("receipt-results-title"),
      exampleInstructions: document.querySelector("[data-example-instructions]"),
      resultStatus: document.querySelector("[data-result-status]"),
      resultSupport: document.querySelector("[data-result-support]"),
      outputMessage: document.querySelector("[data-output-message]"),
      outputSummary: document.querySelector("[data-output-summary]"),
      outputRecord: document.querySelector("[data-output-record]"),
      messageCard: document.querySelector("[data-output-card='message']"),
      summaryCard: document.querySelector("[data-output-card='summary']"),
      recordCard: document.querySelector("[data-output-card='record']"),
      copyStatus: document.querySelector("[data-copy-status]"),
    };

    bindEvents();
  });
})();
