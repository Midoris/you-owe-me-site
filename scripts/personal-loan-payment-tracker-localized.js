(function (root, factory) {
  "use strict";

  var api = factory(root);

  if (typeof module === "object" && module.exports) {
    module.exports = api;
    return;
  }

  root.PersonalLoanPaymentTracker = api;
  if (root.document) api.init();
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  var locale = root.PersonalLoanPaymentTrackerLocale;
  if (!locale || !locale.messages) throw new Error("Missing tracker locale configuration");
  var moneyCurrency = locale.defaultCurrency;
  var STORAGE_KEY = locale.storageKey;
  function isJPY(currency) { return /^(?:JPY|¥|￥|円)$/i.test(String(currency || "").trim().normalize("NFKC")); }
  function joinMessages(parts) { return parts.filter(Boolean).join(locale.joiner); }
  function m(key, values) {
    if (!Object.prototype.hasOwnProperty.call(locale.messages, key)) throw new Error("Missing tracker text: " + key);
    var currency = moneyCurrency || locale.defaultCurrency;
    var defaults = { precision: locale.messages[isJPY(currency) ? "precisionJPY" : "precisionOther"], max: formatMoney(isJPY(currency) ? Math.floor(Number.MAX_SAFE_INTEGER / 100) * 100 : Number.MAX_SAFE_INTEGER, currency) };
    var params = Object.assign(defaults, values || {});
    return locale.messages[key].replace(/\{(\w+)\}/g, function (_, name) { return params[name] == null ? "" : String(params[name]); });
  }
  function currentBalanceMessage(result, state) { return m("D0135", { amount: formatMoney(result.remainingBalanceCents, state.currency) }); }
  function planLabel(code) { return m({"Check recorded amounts":"D0022","No regular plan":"D0023","Paid in full":"D0024","Overdue":"D0025","Due today":"D0026","Ahead of plan":"D0027","On track":"D0028"}[code]); }
  function installmentLabel(code) { return m({"Paid":"D0029","No longer needed":"D0030","Overdue":"D0031","Due today":"D0032","Partly covered ahead":"D0033","Upcoming":"D0034"}[code]); }
  function moneyError(value, currency) {
    var raw = String(value || "").trim().normalize("NFKC");
    var ordinary = parseMoney(raw, "$", true);
    if (isJPY(currency) && Number.isSafeInteger(ordinary) && ordinary % 100 !== 0) return m("precisionJPY");
    if (!Number.isSafeInteger(ordinary)) return /^\+?\d+(?:[.,]\d{1,2})?$/.test(raw) ? m("D0071") : m("syntax");
    return m("D0071");
  }
  var STORAGE_VERSION = 1;
  var MAX_SCHEDULE_ROWS = 10000;
  var MAX_CENTS = Number.MAX_SAFE_INTEGER;
  var SCHEDULE_LIMIT_MESSAGE = m("D0003");
  var frequencyLabels = locale.frequencies;
  var els = {};
  var trackerState = null;
  var resultState = null;
  var editingActivityId = null;
  var storageAvailable = null;
  var replacementBaseline = "";
  var latestSummaryCopy = null;
  var savedCopyExists = false;
  var savedStateSignature = null;
  var savedReadMessage = "";
  var UNSAVED_MESSAGE = m("D0005");

  function startingSignature(state) {
    return JSON.stringify([state.perspective, state.personName, state.loanName, state.currency,
      state.inProgress, state.startBalanceCents, state.trackingStartDate, state.inProgress ? state.paidBeforeCents : 0,
      state.planEnabled, state.planEnabled ? state.regularPaymentCents : null,
      state.planEnabled ? state.frequency : null, state.planEnabled ? state.firstDueDate : null]);
  }

  function startingDetailsChanged() {
    return !!trackerState && startingSignature(collectStartingState()) !== startingSignature(trackerState);
  }

  function hasActivityDraft() {
    return !!editingActivityId || !!String(els.activityAmount.value || "").trim() || !!String(els.activityNote.value || "").trim();
  }

  function stateSignature(state) {
    return JSON.stringify(normalizeSavedState(state));
  }

  function hasUnsavedChanges() {
    return savedCopyExists && !!trackerState && (startingDetailsChanged() || hasActivityDraft() || stateSignature(trackerState) !== savedStateSignature);
  }

  function outputFeedback(message) {
    setText("plpt-output-status", message + (hasUnsavedChanges() ? " " + UNSAVED_MESSAGE : ""));
  }

  function invalidateActionFeedback() {
    latestSummaryCopy = null;
    setText("plpt-output-status", hasUnsavedChanges() ? UNSAVED_MESSAGE : "");
    setText("plpt-saved-status", savedReadMessage);
    setText("plpt-live-status", "");
  }

  function guardStartingDetails() {
    if (!startingDetailsChanged()) return true;
    setHidden(els.updateWarning, false);
    setText("plpt-update-warning", m("D0006"));
    els.createTracker.setAttribute("aria-describedby", "plpt-update-warning");
    if (els.replaceDialog.open) closeDialog(els.replaceDialog);
    els.createTracker.focus();
    return false;
  }

  function clearStartingGuard() {
    setText("plpt-update-warning", m("D0007"));
    setHidden(els.updateWarning, true);
    els.createTracker.removeAttribute("aria-describedby");
  }

  function guardActivityDraft() {
    if (!hasActivityDraft()) return true;
    setText("plpt-pending-activity", editingActivityId
      ? m("D0008")
      : m("D0009",{action:els.addActivity.textContent}));
    setHidden(byId("plpt-pending-activity"), false);
    els.addActivity.setAttribute("aria-describedby", "plpt-pending-activity");
    if (els.replaceDialog.open) closeDialog(els.replaceDialog);
    els.addActivity.focus();
    return false;
  }

  function clearPendingActivityTip() {
    setText("plpt-pending-activity", "");
    setHidden(byId("plpt-pending-activity"), true);
    els.addActivity.removeAttribute("aria-describedby");
  }

  function guardCompleteSnapshot() {
    invalidateActionFeedback();
    return !!trackerState && !!resultState && guardStartingDetails() && guardActivityDraft();
  }

  function calculationError(code, message) {
    var error = new RangeError(message);
    error.code = code;
    throw error;
  }

  function cleanText(value, maxLength) {
    return String(value || "")
      .replace(/[<>]/g, "")
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, maxLength || 160);
  }

  function parseMoney(value, currency, ignorePrecision) {
    if (value === "" || value === null || typeof value === "undefined") return null;
    var entered = String(value).trim().normalize("NFKC");
    if (!entered) return null;
    if (entered.length > 64) return NaN;
    entered = entered.replace(/^\+/, "");
    var text = entered;
    if (locale.code === "ja") {
      if (text.includes(",")) {
        if (!/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) return NaN;
        text = text.replace(/,/g, "");
      }
    } else if (text.includes(",") && text.includes(".")) {
      if (/^\d{1,3}(?:,\d{3})+\.\d{1,2}$/.test(text)) text = text.replace(/,/g, "");
      else if (/^\d{1,3}(?:\.\d{3})+,\d{1,2}$/.test(text)) text = text.replace(/\./g, "").replace(",", ".");
      else return NaN;
    } else if ((text.match(/,/g) || []).length > 1 || (text.match(/\./g) || []).length > 1) {
      if (/^\d{1,3}(?:,\d{3}){2,}$/.test(text)) text = text.replace(/,/g, "");
      else if (/^\d{1,3}(?:\.\d{3}){2,}$/.test(text)) text = text.replace(/\./g, "");
      else return NaN;
    } else if (text.includes(",")) text = text.replace(",", ".");
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    var pieces = text.split(".");
    var cents = BigInt(pieces[0] || "0") * 100n + BigInt((pieces[1] || "").padEnd(2, "0"));
    if (cents > BigInt(MAX_CENTS)) return NaN;
    var parsed = Number(cents);
    return !ignorePrecision && isJPY(currency || locale.defaultCurrency) && parsed % 100 !== 0 ? NaN : parsed;
  }

  function centsToInput(cents,currency) {
    var value = BigInt(Math.abs(cents));
    if (isJPY(currency || locale.defaultCurrency)) return (value / 100n).toString();
    return (value / 100n).toString() + "." + (value % 100n).toString().padStart(2, "0");
  }

  function formatMoney(cents, currency) {
    var value = BigInt(Math.abs(Number(cents || 0)));
    var label = cleanText(currency, 8) || locale.defaultCurrency;
    var whole = (value / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    if (isJPY(label)) return locale.code === "ja" ? whole + "円" : (label.toUpperCase() === "JPY" ? "JPY " : "¥") + whole;
    return label + whole + "." + (value % 100n).toString().padStart(2, "0");
  }

  function parseDate(value) {
    var match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
    if (!match) return null;
    var year = Number(match[1]);
    var month = Number(match[2]);
    var day = Number(match[3]);
    var date = new Date(Date.UTC(year, month - 1, day));
    if (
      !Number.isFinite(year) ||
      !Number.isFinite(month) ||
      !Number.isFinite(day) ||
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) return null;
    return { year: year, month: month, day: day };
  }

  function isoDate(parts) {
    return String(parts.year).padStart(4, "0") + "-" + String(parts.month).padStart(2, "0") + "-" + String(parts.day).padStart(2, "0");
  }

  function localToday() {
    var now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  }

  function daysInMonth(year, month) {
    return new Date(Date.UTC(year, month, 0)).getUTCDate();
  }

  function addDays(dateString, days) {
    var parsed = parseDate(dateString);
    if (!parsed) return "";
    var date = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day + days));
    return isoDate({ year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() });
  }

  function addMonthsFromAnchor(firstDate, months) {
    var parsed = parseDate(firstDate);
    if (!parsed) return "";
    var targetMonthIndex = parsed.month - 1 + months;
    var year = parsed.year + Math.floor(targetMonthIndex / 12);
    var month = ((targetMonthIndex % 12) + 12) % 12 + 1;
    return isoDate({ year: year, month: month, day: Math.min(parsed.day, daysInMonth(year, month)) });
  }

  function addFrequencyFromAnchor(firstDate, frequency, index) {
    if (frequency === "weekly") return addDays(firstDate, index * 7);
    if (frequency === "biweekly") return addDays(firstDate, index * 14);
    return addMonthsFromAnchor(firstDate, index);
  }

  function scheduledDate(firstDueDate, frequency, index) {
    var date = addFrequencyFromAnchor(firstDueDate, frequency, index);
    if (!parseDate(date)) calculationError("date-range", m("D0010"));
    return date;
  }

  function nextDueIndex(afterDate, frequency, firstDueDate) {
    var after = parseDate(afterDate), first = parseDate(firstDueDate);
    if (!after || !first) calculationError("date-range", m("D0011"));
    var index;
    if (frequency === "monthly") index = Math.max(0, (after.year - first.year) * 12 + after.month - first.month);
    else index = Math.max(0, Math.floor((Date.UTC(after.year, after.month - 1, after.day) - Date.UTC(first.year, first.month - 1, first.day)) / (86400000 * (frequency === "weekly" ? 7 : 14))));
    if (scheduledDate(firstDueDate, frequency, index) <= afterDate) index += 1;
    return index;
  }

  function nextDueAfter(afterDate, frequency, firstDueDate) {
    return scheduledDate(firstDueDate, frequency, nextDueIndex(afterDate, frequency, firstDueDate));
  }

  function formatDate(dateString) {
    var parsed = parseDate(dateString);
    if (!parsed) return "";
    if (locale.code === "ja") return parsed.year + "年" + parsed.month + "月" + parsed.day + "日";
    return new Intl.DateTimeFormat("es", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day))).replace(/\./g, "");
  }

  function monthName(dateString) {
    var parsed = parseDate(dateString);
    if (!parsed) return "installment";
    return new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day)));
  }

  function cloneActivity(activity, index) {
    return {
      id: cleanText(activity.id, 80) || "activity-" + index,
      type: activity.type === "borrowing" ? "borrowing" : "payment",
      date: String(activity.date || ""),
      amountCents: Number.isSafeInteger(activity.amountCents) ? activity.amountCents : 0,
      note: cleanText(activity.note, 240),
      order: Number.isSafeInteger(activity.order) ? activity.order : index,
    };
  }

  function sortedActivities(activities) {
    return (activities || []).map(cloneActivity).filter(function (activity) {
      return parseDate(activity.date) && activity.amountCents > 0;
    }).sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.order - b.order;
    });
  }

  function makeSchedule(principalCents, regularPaymentCents, frequency, firstDueDate, startNumber) {
    if (BigInt(principalCents) > BigInt(regularPaymentCents) * BigInt(MAX_SCHEDULE_ROWS)) calculationError("schedule-limit", SCHEDULE_LIMIT_MESSAGE);
    var schedule = [];
    var remaining = principalCents;
    var index = startNumber || 0;
    while (remaining > 0) {
      var planned = Math.min(regularPaymentCents, remaining);
      schedule.push({
        number: index + 1,
        dueDate: scheduledDate(firstDueDate, frequency, index),
        plannedCents: planned,
        appliedCents: 0,
        original: startNumber === 0,
      });
      remaining -= planned;
      index += 1;
    }
    return schedule;
  }

  function appendPrincipal(schedule, principalCents, state, afterDate) {
    if (principalCents <= 0) return;
    if (BigInt(principalCents) > BigInt(state.regularPaymentCents) * BigInt(MAX_SCHEDULE_ROWS - schedule.length)) calculationError("schedule-limit", SCHEDULE_LIMIT_MESSAGE);
    var last = schedule[schedule.length - 1];
    var lastDue = last ? last.dueDate : "";
    var threshold = afterDate && (!lastDue || afterDate > lastDue) ? afterDate : (lastDue || state.firstDueDate);
    var index = nextDueIndex(threshold, state.frequency, state.firstDueDate);
    var remaining = principalCents;
    while (remaining > 0) {
      var planned = Math.min(state.regularPaymentCents, remaining);
      schedule.push({
        number: schedule.length + 1,
        dueDate: scheduledDate(state.firstDueDate, state.frequency, index),
        plannedCents: planned,
        appliedCents: 0,
        original: false,
      });
      remaining -= planned;
      index += 1;
    }
  }

  function allocationText(allocations, currency, isoDates) {
    if (!allocations.length) return m("D0012");
    return allocations.map(function (allocation) { return m("allocation", { amount: formatMoney(allocation.amountCents, currency), date: isoDates ? allocation.dueDate : formatDate(allocation.dueDate) }); }).join(locale.allocationJoiner);
  }

  function calculateTracker(inputState, options) {
    var state = inputState || {};
    moneyCurrency = state.currency || locale.defaultCurrency;
    if (isJPY(moneyCurrency) && ([state.startBalanceCents, state.paidBeforeCents || 0, state.planEnabled ? state.regularPaymentCents : 0].some(function(v){return Number.isSafeInteger(v) && v % 100 !== 0;}) || (Array.isArray(state.activities) ? state.activities : []).some(function(a){return a && Number.isSafeInteger(a.amountCents) && a.amountCents % 100 !== 0;}))) calculationError("currency-precision",m("precisionJPY"));
    var asOfDate = (options && options.asOfDate) || localToday();
    var planEnabled = !!state.planEnabled;
    var startBalanceCents = state.startBalanceCents === undefined ? 0 : state.startBalanceCents;
    var regularPaymentCents = Number.isSafeInteger(state.regularPaymentCents) ? state.regularPaymentCents : 0;
    var frequency = state.frequency || "monthly";
    var firstDueDate = state.firstDueDate || "";
    if (!Number.isSafeInteger(startBalanceCents) || startBalanceCents < 0) calculationError("amount-total", m("D0013"));
    if (state.paidBeforeCents != null && (!Number.isSafeInteger(state.paidBeforeCents) || state.paidBeforeCents < 0)) calculationError("amount-total", m("D0014"));
    if (planEnabled && (!Number.isSafeInteger(regularPaymentCents) || regularPaymentCents <= 0 || !parseDate(firstDueDate) || ["weekly", "biweekly", "monthly"].indexOf(frequency) < 0)) calculationError("plan", m("D0015"));
    if (!Array.isArray(state.activities || [])) calculationError("activity", m("D0016"));
    var gross = BigInt(startBalanceCents), payments = 0n;
    (state.activities || []).forEach(function (activity) {
      if (!activity || !Number.isSafeInteger(activity.amountCents) || activity.amountCents <= 0 || !parseDate(activity.date) || ["payment", "borrowing"].indexOf(activity.type) < 0) calculationError("activity", m("D0017"));
      if (activity.type === "borrowing") gross += BigInt(activity.amountCents);
      else payments += BigInt(activity.amountCents);
    });
    if (gross > BigInt(MAX_CENTS) || payments > BigInt(MAX_CENTS)) calculationError("amount-total", m("D0018"));
    var activities = sortedActivities(state.activities);
    var rawBalanceCents = startBalanceCents;
    var paidSinceCents = 0;
    var additionalBorrowingCents = 0;
    var history = [];
    var schedule = [];
    var recordedExcessCents = 0;

    if (planEnabled && regularPaymentCents > 0 && parseDate(firstDueDate)) {
      schedule = makeSchedule(startBalanceCents, regularPaymentCents, frequency, firstDueDate, 0);
    }

    activities.forEach(function (activity) {
      var allocations = [];
      if (activity.type === "payment") {
        paidSinceCents += activity.amountCents;
        rawBalanceCents -= activity.amountCents;
        if (planEnabled) {
          var left = activity.amountCents;
          schedule.forEach(function (installment) {
            if (left <= 0) return;
            var stillNeeded = installment.plannedCents - installment.appliedCents;
            if (stillNeeded <= 0) return;
            var applied = Math.min(left, stillNeeded);
            installment.appliedCents += applied;
            left -= applied;
            allocations.push({ dueDate: installment.dueDate, amountCents: applied, installment: installment.number });
          });
          if (left > 0) recordedExcessCents += left;
        }
      } else {
        additionalBorrowingCents += activity.amountCents;
        rawBalanceCents += activity.amountCents;
        if (planEnabled) {
          var usedCredit = Math.min(recordedExcessCents, activity.amountCents);
          recordedExcessCents -= usedCredit;
          var newPrincipal = activity.amountCents - usedCredit;
          if (newPrincipal > 0) {
            var lastSchedule = schedule[schedule.length - 1];
            var comparisonDate = lastSchedule && lastSchedule.dueDate > activity.date ? lastSchedule.dueDate : activity.date;
            var appendState = {
              regularPaymentCents: regularPaymentCents,
              frequency: frequency,
              firstDueDate: firstDueDate,
            };
            appendPrincipal(schedule, newPrincipal, appendState, comparisonDate);
          }
        }
      }
      history.push({
        id: activity.id,
        type: activity.type,
        date: activity.date,
        amountCents: activity.amountCents,
        note: activity.note,
        order: activity.order,
        allocations: allocations,
        appliedToText: activity.type === "payment"
          ? (planEnabled ? allocationText(allocations, state.currency) : m("D0019"))
          : (planEnabled ? m("D0020") : m("D0021")),
        balanceAfterCents: rawBalanceCents,
      });
    });

    var remainingBalanceCents = Math.max(0, rawBalanceCents);
    var overpaymentCents = Math.max(0, -rawBalanceCents);
    var unpaid = schedule.filter(function (row) {
      return row.appliedCents < row.plannedCents;
    });
    var oldestUnpaid = unpaid[0] || null;
    var futurePaymentApplied = schedule.some(function (row) {
      return row.appliedCents > 0 && row.dueDate > asOfDate;
    });
    var planStatus;

    if (overpaymentCents > 0) {
      planStatus = "Check recorded amounts";
    } else if (!planEnabled) {
      planStatus = "No regular plan";
    } else if (remainingBalanceCents === 0 && !oldestUnpaid) {
      planStatus = "Paid in full";
    } else if (oldestUnpaid && oldestUnpaid.dueDate < asOfDate) {
      planStatus = "Overdue";
    } else if (oldestUnpaid && oldestUnpaid.dueDate === asOfDate) {
      planStatus = "Due today";
    } else if (futurePaymentApplied) {
      planStatus = "Ahead of plan";
    } else {
      planStatus = "On track";
    }

    schedule.forEach(function (row) {
      if (row.appliedCents >= row.plannedCents) row.status = "Paid";
      else if (remainingBalanceCents === 0) row.status = "No longer needed";
      else if (row.dueDate < asOfDate) row.status = "Overdue";
      else if (row.dueDate === asOfDate) row.status = "Due today";
      else if (row.appliedCents > 0) row.status = "Partly covered ahead";
      else row.status = "Upcoming";
    });

    var requiredRows = schedule.filter(function (row) { return row.status !== "No longer needed"; });
    var payoffRow = requiredRows.length ? requiredRows[requiredRows.length - 1] : null;
    return {
      asOfDate: asOfDate,
      currentRawBalanceCents: rawBalanceCents,
      remainingBalanceCents: remainingBalanceCents,
      overpaymentCents: overpaymentCents,
      paidSinceCents: paidSinceCents,
      additionalBorrowingCents: additionalBorrowingCents,
      paidBeforeCents: Number.isSafeInteger(state.paidBeforeCents) ? state.paidBeforeCents : 0,
      schedule: schedule,
      history: history,
      planStatus: planStatus,
      nextInstallment: oldestUnpaid && remainingBalanceCents > 0 ? oldestUnpaid : null,
      projectedPayoffDate: payoffRow && remainingBalanceCents > 0 ? payoffRow.dueDate : null,
      futurePaymentApplied: futurePaymentApplied,
    };
  }

  function frequencyPhrase(frequency) {
    return frequencyLabels[frequency] || frequencyLabels.monthly;
  }

  function currentInstallmentText(result, state) {
    var installment = result.nextInstallment;
    if (!state.planEnabled) return m("D0036");
    if (result.planStatus === "Paid in full") return m("D0038");
    if (!installment) return m("D0039");
    var values = {amount:formatMoney(installment.plannedCents - installment.appliedCents, state.currency),date:formatDate(installment.dueDate)};
    return m(installment.dueDate < result.asOfDate ? "currentOverdue" : installment.dueDate === result.asOfDate ? "currentToday" : installment.appliedCents > 0 ? "currentAhead" : "currentUpcoming",values);
  }

  function nextPaymentText(result, state, isoDates) {
    if (!state.planEnabled) return m("D0043");
    if (result.planStatus === "Paid in full") return m("D0045");
    var installment = result.nextInstallment;
    if (!installment) return m("D0039");
    return m(installment.dueDate < result.asOfDate ? "nextOverdue" : "nextUpcoming", {amount:formatMoney(installment.plannedCents - installment.appliedCents,state.currency),date:isoDates ? installment.dueDate : formatDate(installment.dueDate)});
  }

  function projectedPayoffText(result, state, isoDates) {
    if (!state.planEnabled) return m("D0039");
    if (result.planStatus === "Paid in full") return m("D0024");
    return result.projectedPayoffDate ? (isoDates ? result.projectedPayoffDate : formatDate(result.projectedPayoffDate)) : m("D0039");
  }

  function directionText(state) {
    var person = cleanText(state.personName, 60);
    return m(state.perspective === "borrowed" ? (person ? "borrowerPerson" : "borrower") : (person ? "lenderPerson" : "lender"),{person:person});
  }

  function loanLeadText(state) {
    var loan = cleanText(state.loanName, 120);
    return (loan ? m("loanPrefix",{loan:loan}) : "") + directionText(state);
  }

  function summaryText(state, result) {
    var next;
    var values = {amount:formatMoney(result.remainingBalanceCents,state.currency),paid:formatMoney(result.paidSinceCents,state.currency),borrowed:formatMoney(result.additionalBorrowingCents,state.currency),frequency:frequencyPhrase(state.frequency)};
    if (result.overpaymentCents > 0) next = m("D0055",{amount:formatMoney(result.overpaymentCents,state.currency)});
    else if (!state.planEnabled) next = m(result.remainingBalanceCents === 0 ? "D0057" : "D0058");
    else if (result.planStatus === "Paid in full") next = m("D0060");
    else if (result.nextInstallment) next = m(result.nextInstallment.dueDate < result.asOfDate ? "D0061" : "D0062",{amount:formatMoney(result.nextInstallment.plannedCents-result.nextInstallment.appliedCents,state.currency),date:formatDate(result.nextInstallment.dueDate)});
    else next = m("D0063");
    return joinMessages([loanLeadText(state),m("summaryBalance",values),result.additionalBorrowingCents>0?m("summaryBorrowing",values):"",state.planEnabled?m("D0053",{amount:formatMoney(state.regularPaymentCents,state.currency),frequency:frequencyPhrase(state.frequency)}):m("D0054"),next]);
  }

  function ready(callback) {
    if (!root.document) return;
    if (root.document.readyState === "loading") root.document.addEventListener("DOMContentLoaded", callback, { once: true });
    else callback();
  }

  function byId(id) { return root.document.getElementById(id); }
  function moneyText(node,value) {
    var text=String(value == null ? "" : value);
    var pattern=/[0-9][0-9,]*(?:\.\d{2})?円/g;
    var matches=Array.from(text.matchAll(pattern));
    if (!matches.length) {node.textContent=text;return;}
    node.replaceChildren();var position=0;
    matches.forEach(function(match){
      node.appendChild(root.document.createTextNode(text.slice(position,match.index)));
      var token=root.document.createElement("span");token.className="plpt-money-token";token.textContent=match[0];node.appendChild(token);position=match.index+match[0].length;
    });
    node.appendChild(root.document.createTextNode(text.slice(position)));
  }
  function setText(id,value) {var node=byId(id);if(node)moneyText(node,value);}
  function setHidden(node, hidden) { if (node) node.hidden = !!hidden; }

  function showError(name, message) {
    var node = root.document.querySelector('[data-error-for="' + name + '"]');
    if (node) node.textContent = message || "";
  }

  function clearErrors() {
    root.document.querySelectorAll("[data-error-for]").forEach(function (node) { node.textContent = ""; });
    root.document.querySelectorAll('.plpt-workspace [aria-invalid="true"]').forEach(function (node) { node.setAttribute("aria-invalid", "false"); });
    if (els.errorSummary) { els.errorSummary.hidden = true; els.errorSummary.replaceChildren(); }
  }

  function showErrors(errors) {
    clearErrors();
    if (!errors.length) return;
    errors.forEach(function (error) {
      showError(error.field, error.message);
      var input = byId("plpt-" + error.field);
      if (input) input.setAttribute("aria-invalid", "true");
    });
    var heading = root.document.createElement("p");
    heading.textContent = m("D0067");
    var list = root.document.createElement("ul");
    errors.forEach(function (error) {
      var item = root.document.createElement("li");
      var link = root.document.createElement("a");
      link.href = "#plpt-" + error.field;
      link.textContent = error.message;
      item.appendChild(link);
      list.appendChild(item);
    });
    els.errorSummary.replaceChildren(heading, list);
    els.errorSummary.hidden = false;
    var first = byId("plpt-" + errors[0].field) || root.document.querySelector('input[name="' + errors[0].field + '"]');
    if (first) first.focus();
  }

  function selected(name) {
    var input = root.document.querySelector('input[name="' + name + '"]:checked');
    return input ? input.value : "";
  }

  function collectStartingState() {
    moneyCurrency = els.currency.value;
    var inProgress = selected("loan-stage") === "in-progress";
    return {
      perspective: selected("perspective"),
      personName: cleanText(els.personName.value, 60),
      loanName: cleanText(els.loanName.value, 120),
      currency: cleanText(els.currency.value.normalize("NFKC"), 9),
      inProgress: inProgress,
      startBalanceCents: parseMoney(els.startBalance.value,els.currency.value),
      trackingStartDate: els.trackingStart.value,
      paidBeforeCents: inProgress ? (parseMoney(els.paidBefore.value,els.currency.value) === null ? 0 : parseMoney(els.paidBefore.value,els.currency.value)) : 0,
      planEnabled: selected("plan-mode") === "regular",
      regularPaymentCents: parseMoney(els.regularPayment.value,els.currency.value),
      frequency: els.frequency.value,
      firstDueDate: els.firstDue.value,
      activities: trackerState && trackerState.activities ? trackerState.activities.slice() : [],
    };
  }

  function validateStartingState(state) {
    moneyCurrency = state.currency || locale.defaultCurrency;
    var errors = [];
    if (state.currency && state.currency.length > 8) errors.push({field:"currency",message:m("currencyLabel")});
    if (!state.perspective) errors.push({ field: "perspective", message: m("D0068") });
    if (!state.currency) errors.push({ field: "currency", message: m("D0069") });
    if (state.startBalanceCents === null) errors.push({ field: "start-balance", message: m("D0070") });
    else if (!Number.isSafeInteger(state.startBalanceCents) || state.startBalanceCents <= 0) errors.push({ field: "start-balance", message: moneyError(els.startBalance.value,state.currency) });
    if (!parseDate(state.trackingStartDate)) errors.push({ field: "tracking-start", message: m("D0072") });
    if (state.inProgress && (!Number.isSafeInteger(state.paidBeforeCents) || state.paidBeforeCents < 0)) errors.push({ field: "paid-before", message: moneyError(els.paidBefore.value,state.currency) });
    if (state.planEnabled) {
      if (state.regularPaymentCents === null) errors.push({ field: "regular-payment", message: m("D0074") });
      else if (!Number.isSafeInteger(state.regularPaymentCents) || state.regularPaymentCents <= 0) errors.push({ field: "regular-payment", message: moneyError(els.regularPayment.value,state.currency) });
      if (["weekly", "biweekly", "monthly"].indexOf(state.frequency) < 0) errors.push({ field: "frequency", message: m("D0076") });
      if (!parseDate(state.firstDueDate)) errors.push({ field: "first-due", message: m("D0077") });
    }
    return errors;
  }

  function validateCandidate(state, engineField) {
    var errors = validateStartingState(state);
    var ids = new Set();
    if (!Array.isArray(state.activities)) errors.push({ field: "activity-amount", message: m("D0016") });
    else state.activities.forEach(function (activity) {
      if (!activity || !activity.id || ids.has(activity.id) || ["payment", "borrowing"].indexOf(activity.type) < 0 || !Number.isSafeInteger(activity.amountCents) || activity.amountCents <= 0 || !Number.isSafeInteger(activity.order) || activity.order < 0) {
        errors.push({ field: "activity-amount", message: m("D0079") });
        return;
      }
      ids.add(activity.id);
      if (!parseDate(activity.date)) errors.push({ field: "activity-date", message: m("D0080") });
      else if (activity.date < state.trackingStartDate) errors.push({ field: "tracking-start", message: m("D0081") });
    });
    if (!errors.length) {
      try { calculateTracker(state); } catch (error) {
        var field = engineField || "regular-payment";
        if (error.code === "date-range") field = engineField === "activity-amount" ? "activity-date" : "first-due";
        if (error.code === "amount-total" && !engineField) field = "start-balance";
        errors.push({ field: field, message: error.message });
      }
    }
    return errors;
  }

  function tabSnapshot() {
    var fields = Array.prototype.map.call(root.document.querySelectorAll(".plpt-workspace input, .plpt-workspace select"), function (node) {
      return [node.id, node.name, node.value, node.type === "radio" ? node.checked : null];
    });
    return JSON.stringify({ state: trackerState, fields: fields, editing: editingActivityId });
  }

  function confirmTabReplacement() {
    return !replacementBaseline || tabSnapshot() === replacementBaseline || root.confirm(m("D0083"));
  }

  function updateDynamicFields() {
    var inProgress = selected("loan-stage") === "in-progress";
    var regular = selected("plan-mode") === "regular";
    setHidden(els.paidBeforeField, !inProgress);
    setHidden(els.planFields, !regular);
    setText("plpt-start-label", inProgress ? m("D0084") : m("D0085"));
    setText("plpt-start-help", inProgress ? m("D0086") : m("D0087"));
  }

  function activityLabel(type, perspective) {
    if (type === "borrowing") return perspective === "borrowed" ? m("D0088") : m("D0089");
    return perspective === "borrowed" ? m("D0090") : m("D0091");
  }

  function renderPlaceholder() {
    invalidateActionFeedback();
    setHidden(els.activitySection, true);
    setHidden(els.resultContent, true);
    setHidden(els.startOver, true);
    setHidden(els.snapshotEmpty, false);
    setHidden(els.snapshotData, true);
  }

  function addCell(row, label, value, tag) {
    var cell = root.document.createElement(tag || "td");
    cell.setAttribute("data-label", label);
    moneyText(cell,value);
    row.appendChild(cell);
    return cell;
  }

  function renderSchedule(result, state) {
    var body = els.scheduleBody;
    body.replaceChildren();
    if (!state.planEnabled) {
      setHidden(els.noPlanSchedule, false);
      setHidden(els.scheduleTableWrap, true);
      setHidden(els.showSchedule, true);
      return;
    }
    setHidden(els.noPlanSchedule, true);
    setHidden(els.scheduleTableWrap, false);
    var futureCount = 0;
    var hasHiddenRows = false;
    result.schedule.forEach(function (installment) {
      var visible = els.showSchedule.dataset.expanded === "true" || installment.status !== "Upcoming" || futureCount < 6;
      if (installment.status === "Upcoming") futureCount += 1;
      if (!visible) { hasHiddenRows = true; return; }
      var row = root.document.createElement("tr");
      addCell(row, m("D0094"), String(installment.number));
      addCell(row, m("D0095"), formatDate(installment.dueDate));
      addCell(row, m("D0096"), formatMoney(installment.plannedCents, state.currency));
      addCell(row, m("D0097"), formatMoney(installment.appliedCents, state.currency));
      addCell(row, m("D0098"), formatMoney(Math.max(0, installment.plannedCents - installment.appliedCents), state.currency));
      addCell(row, m("D0099"), installmentLabel(installment.status));
      body.appendChild(row);
    });
    setHidden(els.showSchedule, !hasHiddenRows && els.showSchedule.dataset.expanded !== "true");
    els.showSchedule.textContent = els.showSchedule.dataset.expanded === "true" ? m("D0100") : m("D0101");
    queueTableHints();
  }

  function renderActivityRows(result, state) {
    var editBody = els.activityBody;
    var historyBody = els.historyBody;
    editBody.replaceChildren();
    historyBody.replaceChildren();
    setHidden(els.activityEmpty, result.history.length !== 0);
    setHidden(els.historyEmpty, result.history.length !== 0);
    result.history.forEach(function (activity) {
      var editRow = root.document.createElement("tr");
      addCell(editRow, m("D0102"), formatDate(activity.date));
      addCell(editRow, m("D0103"), activityLabel(activity.type, state.perspective));
      addCell(editRow, m("D0104"), formatMoney(activity.amountCents, state.currency));
      addCell(editRow, m("D0105"), activity.note || "—");
      addCell(editRow, m("D0106"), balanceAfterText(activity.balanceAfterCents, state.currency));
      var actions = root.document.createElement("td");
      actions.setAttribute("data-label", m("D0107"));
      var edit = root.document.createElement("button");
      edit.type = "button";
      edit.className = "plpt-inline-button";
      edit.textContent = m("D0108");
      edit.dataset.action = "edit-activity";
      edit.dataset.id = activity.id;
      var remove = root.document.createElement("button");
      remove.type = "button";
      remove.className = "plpt-inline-button plpt-inline-button--danger";
      remove.textContent = m("D0109");
      remove.dataset.action = "delete-activity";
      remove.dataset.id = activity.id;
      actions.append(edit, remove);
      editRow.appendChild(actions);
      editBody.appendChild(editRow);

      var historyRow = root.document.createElement("tr");
      addCell(historyRow, m("D0102"), formatDate(activity.date));
      addCell(historyRow, m("D0103"), activityLabel(activity.type, state.perspective));
      addCell(historyRow, m("D0104"), formatMoney(activity.amountCents, state.currency));
      addCell(historyRow, m("D0105"), activity.note || "—");
      addCell(historyRow, m("D0114"), activity.appliedToText);
      addCell(historyRow, m("D0106"), balanceAfterText(activity.balanceAfterCents, state.currency));
      historyBody.appendChild(historyRow);
    });
  }

  function balanceAfterText(cents, currency) {
    if (cents < 0) return m("D0116",{amount:formatMoney(Math.abs(cents),currency)});
    return formatMoney(cents, currency);
  }

  function renderSnapshot(result, state) {
    setHidden(els.snapshotEmpty, true);
    setHidden(els.snapshotData, false);
    setText("plpt-snapshot-direction", loanLeadText(state));
    setText("plpt-current-balance", formatMoney(result.remainingBalanceCents, state.currency));
    setText("plpt-paid-since", formatMoney(result.paidSinceCents, state.currency));
    setText("plpt-plan-status", planLabel(result.planStatus));
    setText("plpt-current-installment", currentInstallmentText(result, state));
    setText("plpt-next-payment", nextPaymentText(result, state));
    setText("plpt-projected-payoff", projectedPayoffText(result, state));
    setText("plpt-additional-borrowing", formatMoney(result.additionalBorrowingCents, state.currency));
    setText("plpt-paid-before-result", state.inProgress ? formatMoney(result.paidBeforeCents, state.currency) : m("D0117"));
    setText("plpt-tracking-began", formatDate(state.trackingStartDate));
    setHidden(els.noActivityNotice, result.history.length !== 0);
    setHidden(els.noPlanNotice, state.planEnabled);
    setHidden(els.paidNotice, result.planStatus !== "Paid in full");
    setHidden(els.overpaymentNotice, result.overpaymentCents === 0);
    if (result.overpaymentCents > 0) setText("plpt-overpayment-copy", m("D0119",{amount:formatMoney(result.overpaymentCents,state.currency)}));
  }

  function renderOutput(result, state) {
    var summary = summaryText(state, result);
    moneyText(els.summary,summary);
    setText("plpt-print-person", state.personName || m("D0121"));
    setText("plpt-print-loan", state.loanName || m("D0121"));
    setText("plpt-print-perspective", state.perspective === "borrowed" ? m("D0051") : m("D0052"));
    setText("plpt-print-currency", state.currency);
    setText("plpt-print-tracking-start", formatDate(state.trackingStartDate));
    setText("plpt-print-starting-balance", formatMoney(state.startBalanceCents, state.currency));
    setText("plpt-print-paid-before", state.inProgress ? formatMoney(state.paidBeforeCents, state.currency) : m("D0117"));
    setText("plpt-print-plan", state.planEnabled ? m("D0126",{amount:formatMoney(state.regularPaymentCents,state.currency),frequency:frequencyPhrase(state.frequency),date:formatDate(state.firstDueDate)}) : m("D0023"));
    setText("plpt-print-generated", formatDate(localToday()));
    var ongoing = result.remainingBalanceCents > 0 && (
      (state.planEnabled && (
        result.schedule.filter(function (row) { return row.status !== "Paid" && row.status !== "No longer needed"; }).length > 1 ||
        result.schedule.some(function (row) { return row.status === "Partly paid" || row.status === "Partly covered ahead"; }) ||
        result.planStatus === "Ahead of plan" || result.planStatus === "Due today" || result.planStatus === "Overdue"
      )) ||
      result.history.filter(function (activity) { return activity.type === "payment"; }).length > 1 ||
      result.history.some(function (activity) { return activity.type === "borrowing"; })
    );
    setHidden(els.simpleNextStep, ongoing);
    setHidden(els.ongoingNextStep, !ongoing);
  }

  function renderTracker(announcement) {
    invalidateActionFeedback();
    if (!trackerState) { renderPlaceholder(); return; }
    resultState = calculateTracker(trackerState);
    setHidden(els.activitySection, false);
    setHidden(els.resultContent, false);
    setHidden(els.startOver, false);
    renderSnapshot(resultState, trackerState);
    renderActivityRows(resultState, trackerState);
    renderSchedule(resultState, trackerState);
    renderOutput(resultState, trackerState);
    queueTableHints();
    setText("plpt-live-status", announcement || currentBalanceMessage(resultState,trackerState));
  }

  function createOrUpdateTracker() {
    invalidateActionFeedback();
    var nextState = collectStartingState();
    var errors = validateCandidate(nextState);
    if (isJPY(nextState.currency) && trackerState && !isJPY(trackerState.currency) && [trackerState.startBalanceCents,trackerState.paidBeforeCents||0,trackerState.planEnabled?trackerState.regularPaymentCents:0].concat(trackerState.activities.map(function(a){return a.amountCents;})).some(function(v){return v % 100 !== 0;})) errors.push({field:"currency",message:m("currencyFractions")});
    if (errors.length) { showErrors(errors); return; }
    clearErrors();
    trackerState = nextState;
    els.createTracker.textContent = m("D0136");
    clearStartingGuard();
    renderTracker(m("D0137",{currentBalanceMessage:currentBalanceMessage(calculateTracker(trackerState),trackerState)}));
    updateSavedControls();
  }

  function onStartingInput() {
    clearErrors();
    updateDynamicFields();
    invalidateActionFeedback();
    setText("plpt-update-warning", m("D0007"));
    els.createTracker.removeAttribute("aria-describedby");
    if (trackerState && els.createTracker.textContent !== m("D0136")) els.createTracker.textContent = m("D0136");
    setHidden(els.updateWarning, !startingDetailsChanged());
  }

  function onActivityInput() {
    clearErrors();
    clearPendingActivityTip();
    updateActivityHelper();
    invalidateActionFeedback();
  }

  function validateActivity() {
    moneyCurrency = trackerState.currency;
    var errors = [];
    var type = els.activityType.value;
    var date = els.activityDate.value;
    var amountCents = parseMoney(els.activityAmount.value,trackerState.currency);
    if (!parseDate(date)) errors.push({ field: "activity-date", message: m("D0141") });
    else if (date < trackerState.trackingStartDate) errors.push({ field: "activity-date", message: m("D0142") });
    if (amountCents === null) errors.push({ field: "activity-amount", message: m("D0143") });
    else if (!Number.isSafeInteger(amountCents) || amountCents <= 0) errors.push({ field: "activity-amount", message: moneyError(els.activityAmount.value,trackerState.currency) });
    return { errors: errors, type: type, date: date, amountCents: amountCents };
  }

  function resetActivityForm() {
    editingActivityId = null;
    els.activityForm.reset();
    els.activityDate.value = localToday();
    els.addActivity.textContent = m("D0145");
    els.cancelEdit.hidden = true;
    clearPendingActivityTip();
    clearErrors();
    updateActivityHelper();
    invalidateActionFeedback();
  }

  function updateActivityHelper() {
    var borrowing = els.activityType.value === "borrowing";
    setText("plpt-activity-help", borrowing ? m("D0146") : m("D0147"));
    els.activityNote.placeholder = borrowing ? m("D0148") : m("D0149");
    var nextActivityLabel = editingActivityId ? m("D0150") : (borrowing ? m("D0151") : m("D0145"));
    if (els.addActivity.textContent !== nextActivityLabel) els.addActivity.textContent = nextActivityLabel;
    els.cancelEdit.hidden = !hasActivityDraft();
    var nextCancelLabel = editingActivityId ? m("D0153") : m("D0154");
    if (els.cancelEdit.textContent !== nextCancelLabel) els.cancelEdit.textContent = nextCancelLabel;
  }

  function submitActivity() {
    invalidateActionFeedback();
    if (!trackerState || !guardStartingDetails()) return;
    var check = validateActivity();
    if (check.errors.length) { showErrors(check.errors); return; }
    var activity = {
      id: editingActivityId || "activity-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      type: check.type,
      date: check.date,
      amountCents: check.amountCents,
      note: cleanText(els.activityNote.value, 240),
      order: editingActivityId ? trackerState.activities.find(function (item) { return item.id === editingActivityId; }).order : (trackerState.activities.reduce(function (max, item) { return Math.max(max, item.order || 0); }, -1) + 1),
    };
    var wasEditing = !!editingActivityId;
    var nextState = Object.assign({}, trackerState, { activities: wasEditing
      ? trackerState.activities.map(function (item) { return item.id === activity.id ? activity : item; })
      : trackerState.activities.concat(activity) });
    var errors = validateCandidate(nextState, "activity-amount");
    if (errors.length) { showErrors(errors); return; }
    clearErrors();
    trackerState = nextState;
    resetActivityForm();
    renderTracker(m(wasEditing ? "D0155" : activity.type === "borrowing" ? "D0156" : "D0157",{currentBalanceMessage:currentBalanceMessage(calculateTracker(trackerState),trackerState)}));
  }

  function editActivity(id) {
    invalidateActionFeedback();
    if (!guardStartingDetails() || !guardActivityDraft()) return;
    clearErrors();
    var activity = trackerState.activities.find(function (item) { return item.id === id; });
    if (!activity) return;
    editingActivityId = id;
    els.activityType.value = activity.type;
    els.activityDate.value = activity.date;
    els.activityAmount.value = centsToInput(activity.amountCents,trackerState.currency);
    els.activityNote.value = activity.note;
    els.cancelEdit.hidden = false;
    updateActivityHelper();
    invalidateActionFeedback();
    els.activityForm.scrollIntoView({ behavior: root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    els.activityType.focus();
  }

  function openDialog(dialog, trigger) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    dialog._trigger = trigger || root.document.activeElement;
    dialog.showModal();
    var safeAction=dialog.querySelector("[data-dialog-cancel]");
    if(safeAction)safeAction.focus();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    dialog.close();
    if (dialog._trigger && typeof dialog._trigger.focus === "function") dialog._trigger.focus();
  }

  function deleteActivity(id,trigger) {
    els.deleteDialog.dataset.id = id;
    openDialog(els.deleteDialog, trigger || root.document.activeElement);
  }

  function confirmDeleteActivity() {
    var id = els.deleteDialog.dataset.id;
    var nextState = Object.assign({}, trackerState, { activities: trackerState.activities.filter(function (item) { return item.id !== id; }) });
    var errors = validateCandidate(nextState, "regular-payment");
    if (errors.length) {
      closeDialog(els.deleteDialog);
      showErrors(errors);
      setText("plpt-live-status", m("D0159",{error:errors[0].message}));
      return;
    }
    clearErrors();
    trackerState = nextState;
    if (editingActivityId === id) resetActivityForm();
    closeDialog(els.deleteDialog);
    renderTracker(m("D0160",{currentBalanceMessage:currentBalanceMessage(calculateTracker(trackerState),trackerState)}));
    els.addActivity.focus();
  }

  function loadExample() {
    if (!confirmTabReplacement()) return;
    var today = localToday();
    var start = addDays(today, -30);
    var firstDue = addDays(today, -20);
    root.document.querySelector('input[name="perspective"][value="borrowed"]').checked = true;
    root.document.querySelector('input[name="loan-stage"][value="new"]').checked = true;
    root.document.querySelector('input[name="plan-mode"][value="regular"]').checked = true;
    els.personName.value = m("D0161");
    els.loanName.value = m("D0162");
    els.currency.value = locale.defaultCurrency;
    els.startBalance.value = locale.code === "ja" ? "120000" : "1200";
    els.trackingStart.value = start;
    els.paidBefore.value = "";
    els.regularPayment.value = locale.code === "ja" ? "20000" : "200";
    els.frequency.value = "monthly";
    els.firstDue.value = firstDue;
    updateDynamicFields();
    trackerState = collectStartingState();
    trackerState.activities = [
      { id: "example-payment-one", type: "payment", date: addDays(today, -20), amountCents: locale.code === "ja" ? 1500000 : 15000, note: "", order: 0 },
      { id: "example-payment-two", type: "payment", date: addDays(today, -10), amountCents: locale.code === "ja" ? 3000000 : 30000, note: "", order: 1 },
      { id: "example-borrowing", type: "borrowing", date: addDays(today, -5), amountCents: locale.code === "ja" ? 1000000 : 10000, note: "", order: 2 },
    ];
    editingActivityId = null;
    clearErrors();
    clearStartingGuard();
    els.createTracker.textContent = m("D0136");
    resetActivityForm();
    renderTracker(m("D0164",{currentBalanceMessage:currentBalanceMessage(calculateTracker(trackerState),trackerState)}));
    updateSavedControls();
    replacementBaseline = tabSnapshot();
    var target = byId("current-loan-snapshot");
    if (target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }

  async function copyText(text, sourceButton, isCurrent) {
    try {
      var clipboard = root.navigator && root.navigator.clipboard;
      if (!clipboard || typeof clipboard.writeText !== "function") throw new Error("clipboard unavailable");
      await clipboard.writeText(text);
      return isCurrent();
    } catch (error) {
      if (!isCurrent()) return false;
      var previousFocus = root.document.activeElement;
      var textarea = root.document.createElement("textarea");
      try {
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        root.document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        if (!root.document.execCommand || !root.document.execCommand("copy")) throw new Error("copy failed");
        return isCurrent();
      } finally {
        var restoreFocus = root.document.activeElement === textarea;
        if (textarea.parentNode) textarea.parentNode.removeChild(textarea);
        var focusTarget = previousFocus && previousFocus !== root.document.body && previousFocus !== root.document.documentElement && previousFocus.isConnected !== false && typeof previousFocus.focus === "function" ? previousFocus : sourceButton;
        if (isCurrent() && restoreFocus && focusTarget && typeof focusTarget.focus === "function") {
          try { focusTarget.focus({ preventScroll: true }); } catch (focusError) { focusTarget.focus(); }
        }
      }
    }
  }

  function copySummary() {
    if (!guardCompleteSnapshot()) return;
    var invocation = {};
    latestSummaryCopy = invocation;
    var isCurrent = function () { return latestSummaryCopy === invocation; };
    copyText(els.summary.textContent, byId("plpt-copy-summary"), isCurrent).then(function (copied) {
      if (copied && isCurrent()) outputFeedback(m("D0167"));
    }).catch(function () {
      if (isCurrent()) outputFeedback(m("D0168"));
    });
  }

  function csvValue(value) {
    var text = String(value === null || typeof value === "undefined" ? "" : value);
    if (/^\s*[=+\-@]|^[\t\r\n]/.test(text)) text = "'" + text;
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function csvRow(values) { return values.map(csvValue).join(","); }

  function downloadCsv() {
    if (!trackerState || !resultState) { setText("plpt-output-status", m("D0169")); return; }
    if (!guardCompleteSnapshot()) return;
    var regularPlan = trackerState.planEnabled ? m("D0170") : m("D0023");
    var lines = [
      csvRow([m("D0172"), m("D0173")]),
      csvRow([m("D0174"), trackerState.perspective === "lent" ? m("D0052") : m("D0051")]),
      csvRow([m("D0177"), trackerState.personName]),
      csvRow([m("D0178"), trackerState.loanName]),
      csvRow([m("D0179"), trackerState.currency]),
      csvRow([m("D0180"), trackerState.trackingStartDate]),
      csvRow([m("D0181"), formatMoney(trackerState.startBalanceCents, trackerState.currency)]),
      csvRow([m("D0182"), trackerState.inProgress ? formatMoney(trackerState.paidBeforeCents, trackerState.currency) : ""]),
      csvRow([m("D0183"), regularPlan]),
      csvRow([m("D0184"), trackerState.planEnabled ? formatMoney(trackerState.regularPaymentCents, trackerState.currency) : ""]),
      csvRow([m("D0185"), trackerState.planEnabled ? frequencyPhrase(trackerState.frequency) : ""]),
      csvRow([m("D0186"), trackerState.planEnabled ? trackerState.firstDueDate : ""]),
      csvRow([m("D0187"), formatMoney(resultState.remainingBalanceCents, trackerState.currency)]),
      csvRow([m("D0188"), formatMoney(resultState.paidSinceCents, trackerState.currency)]),
      csvRow([m("D0189"), formatMoney(resultState.additionalBorrowingCents, trackerState.currency)]),
      csvRow([m("D0190"), planLabel(resultState.planStatus)]),
      csvRow([m("D0191"), nextPaymentText(resultState, trackerState, true)]),
      csvRow([m("D0192"), projectedPayoffText(resultState, trackerState, true)]),
      "",
      csvRow([m("D0102"), m("D0103"), m("D0104"), m("D0105"), m("D0114"), m("D0106")]),
    ];
    resultState.history.forEach(function (activity) {
      lines.push(csvRow([activity.date, activityLabel(activity.type, trackerState.perspective), formatMoney(activity.amountCents, trackerState.currency), activity.note, activity.type === "payment" && trackerState.planEnabled ? allocationText(activity.allocations, trackerState.currency, true) : activity.appliedToText, balanceAfterText(activity.balanceAfterCents, trackerState.currency)]));
    });
    if (trackerState.planEnabled) {
      lines.push("", csvRow([m("D0094"), m("D0095"), m("D0096"), m("D0097"), m("D0098"), m("D0099")]));
      resultState.schedule.forEach(function (row) {
        lines.push(csvRow([row.number, row.dueDate, formatMoney(row.plannedCents, trackerState.currency), formatMoney(row.appliedCents, trackerState.currency), formatMoney(Math.max(0, row.plannedCents - row.appliedCents), trackerState.currency), installmentLabel(row.status)]));
      });
    }
    var blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var anchor = root.document.createElement("a");
    anchor.href = URL.createObjectURL(blob);
    anchor.download = locale.filename + localToday() + ".csv";
    root.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    root.setTimeout(function () { URL.revokeObjectURL(anchor.href); }, 1000);
    setText("plpt-output-status", "");
  }

  function canUseStorage() {
    if (storageAvailable !== null) return storageAvailable;
    try {
      var probe = STORAGE_KEY + "_probe";
      root.localStorage.setItem(probe, "1");
      root.localStorage.removeItem(probe);
      storageAvailable = true;
    } catch (error) { storageAvailable = false; }
    return storageAvailable;
  }

  function savedPayload() {
    return { version: STORAGE_VERSION, data: trackerState };
  }

  function readSaved() {
    try {
      var saved = root.localStorage.getItem(STORAGE_KEY);
      if (saved === null) return { exists: false, state: null, error: "" };
      var payload = JSON.parse(saved);
      if (!payload || payload.version !== STORAGE_VERSION || !payload.data) return { exists: true, state: null, error: m("D0205") };
      var state = normalizeSavedState(payload.data);
      if (!state) return { exists: true, state: null, error: m("D0206") };
      var errors = validateCandidate(state);
      return errors.length ? { exists: true, state: null, error: m("D0207",{validationError:errors[0].message}) }
        : { exists: true, state: state, error: "" };
    } catch (error) {
      return { exists: typeof saved === "string" ? true : null, state: null, error: typeof saved === "string"
        ? m("D0208")
        : m("D0209") };
    }
  }

  function normalizeSavedState(data) {
    if (data && (typeof data.currency !== "string" || data.currency.length > 8)) return null;
    if (!data || ["lent", "borrowed"].indexOf(data.perspective) < 0 || typeof data.inProgress !== "boolean" || typeof data.planEnabled !== "boolean" || !cleanText(data.currency, 8) || !Number.isSafeInteger(data.startBalanceCents) || data.startBalanceCents <= 0 || !parseDate(data.trackingStartDate) || !Array.isArray(data.activities)) return null;
    if (data.planEnabled && (!Number.isSafeInteger(data.regularPaymentCents) || data.regularPaymentCents <= 0 || !parseDate(data.firstDueDate))) return null;
    if (data.paidBeforeCents != null && (!Number.isSafeInteger(data.paidBeforeCents) || data.paidBeforeCents < 0)) return null;
    if (data.planEnabled && ["weekly", "biweekly", "monthly"].indexOf(data.frequency) < 0) return null;
    if (data.activities.some(function (item) {
      return !item || typeof item.id !== "string" || !item.id || ["payment", "borrowing"].indexOf(item.type) < 0 || !parseDate(item.date) || !Number.isSafeInteger(item.amountCents) || item.amountCents <= 0 || !Number.isSafeInteger(item.order) || item.order < 0;
    })) return null;
    var safe = {
      perspective: data.perspective === "borrowed" ? "borrowed" : "lent",
      personName: cleanText(data.personName, 60),
      loanName: cleanText(data.loanName, 120),
      currency: cleanText(data.currency, 8) || locale.defaultCurrency,
      inProgress: !!data.inProgress,
      startBalanceCents: data.startBalanceCents,
      trackingStartDate: data.trackingStartDate,
      paidBeforeCents: Number.isSafeInteger(data.paidBeforeCents) && data.paidBeforeCents >= 0 ? data.paidBeforeCents : 0,
      planEnabled: !!data.planEnabled,
      regularPaymentCents: Number.isSafeInteger(data.regularPaymentCents) ? data.regularPaymentCents : 0,
      frequency: ["weekly", "biweekly", "monthly"].indexOf(data.frequency) >= 0 ? data.frequency : "monthly",
      firstDueDate: parseDate(data.firstDueDate) ? data.firstDueDate : "",
      activities: data.activities.map(cloneActivity),
    };
    return safe;
  }

  function syncFormFromState(state) {
    moneyCurrency = state.currency;
    root.document.querySelector('input[name="perspective"][value="' + state.perspective + '"]').checked = true;
    root.document.querySelector('input[name="loan-stage"][value="' + (state.inProgress ? "in-progress" : "new") + '"]').checked = true;
    root.document.querySelector('input[name="plan-mode"][value="' + (state.planEnabled ? "regular" : "none") + '"]').checked = true;
    els.personName.value = state.personName;
    els.loanName.value = state.loanName;
    els.currency.value = state.currency;
    els.startBalance.value = centsToInput(state.startBalanceCents,state.currency);
    els.trackingStart.value = state.trackingStartDate;
    els.paidBefore.value = state.inProgress ? centsToInput(state.paidBeforeCents,state.currency) : "";
    els.regularPayment.value = state.planEnabled ? centsToInput(state.regularPaymentCents,state.currency) : "";
    els.frequency.value = state.frequency;
    els.firstDue.value = state.firstDueDate;
    updateDynamicFields();
  }

  function updateSavedControls() {
    var saved = readSaved();
    savedCopyExists = saved.exists === true;
    savedStateSignature = saved.state ? stateSignature(saved.state) : null;
    savedReadMessage = saved.error;
    setHidden(els.savedFound, (!saved.exists && !saved.error) || !!trackerState);
    setHidden(els.removeSaved, saved.exists !== true || !trackerState);
    setHidden(byId("plpt-delete-saved-from-notice"), saved.exists !== true);
    byId("plpt-restore-saved").disabled = saved.exists === true && !saved.state;
    setText("plpt-saved-status", saved.error);
    els.saveTracker.textContent = saved.exists ? m("D0210") : m("D0211");
    els.saveTracker.disabled = !canUseStorage();
    setHidden(els.storageUnavailable, canUseStorage());
    if (hasUnsavedChanges()) setText("plpt-output-status", UNSAVED_MESSAGE);
    else if (byId("plpt-output-status").textContent === UNSAVED_MESSAGE) setText("plpt-output-status", "");
    if (!canUseStorage()) {
      setHidden(els.storageUnavailable, false);
      els.saveTracker.disabled = true;
    }
  }

  function saveTracker(event) {
    if (!guardCompleteSnapshot() || !canUseStorage()) return;
    var existing = readSaved();
    if (existing.exists === null) { storageMessage(existing.error); return; }
    if (existing.exists) { openDialog(els.replaceDialog, event && event.currentTarget || root.document.activeElement); return; }
    persistTracker();
  }

  function storageMessage(message) {
    setText("plpt-output-status", message);
    setText("plpt-saved-status", message);
    setText("plpt-live-status", message);
  }

  function persistTracker() {
    if (!guardCompleteSnapshot()) return;
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPayload()));
      closeDialog(els.replaceDialog);
      updateSavedControls();
      storageMessage(m("D0212"));
    } catch (error) {
      storageAvailable = false;
      closeDialog(els.replaceDialog);
      updateSavedControls();
      storageMessage(m("D0213"));
    }
  }

  function restoreSaved() {
    var record = readSaved();
    if (!record.state) { updateSavedControls(); storageMessage(record.error || m("D0214")); return; }
    if (!confirmTabReplacement()) return;
    var saved = record.state;
    trackerState = saved;
    clearErrors();
    syncFormFromState(saved);
    els.createTracker.textContent = m("D0136");
    resetActivityForm();
    clearStartingGuard();
    renderTracker(m("D0216",{currentBalanceMessage:currentBalanceMessage(calculateTracker(saved),saved)}));
    updateSavedControls();
  }

  function removeSaved(event) { openDialog(els.removeSavedDialog, event && event.currentTarget || root.document.activeElement); }

  function confirmRemoveSaved() {
    try { root.localStorage.removeItem(STORAGE_KEY); } catch (error) {
      closeDialog(els.removeSavedDialog);
      updateSavedControls();
      storageMessage(m("D0217"));
      return;
    }
    closeDialog(els.removeSavedDialog);
    storageAvailable = null;
    updateSavedControls();
    storageMessage(m("D0218"));
    (trackerState ? els.saveTracker : els.startBalance).focus();
  }

  function startOver(event) { openDialog(els.startOverDialog, event && event.currentTarget || root.document.activeElement); }

  function confirmStartOver() {
    closeDialog(els.startOverDialog);
    trackerState = null;
    resultState = null;
    els.startingForm.reset();
    els.currency.value = locale.defaultCurrency;
    els.trackingStart.value = localToday();
    els.firstDue.value = "";
    root.document.querySelector('input[name="perspective"][value="lent"]').checked = true;
    root.document.querySelector('input[name="loan-stage"][value="new"]').checked = true;
    root.document.querySelector('input[name="plan-mode"][value="none"]').checked = true;
    els.createTracker.textContent = m("D0219");
    clearStartingGuard();
    resetActivityForm();
    updateDynamicFields();
    renderPlaceholder();
    clearErrors();
    updateSavedControls();
    replacementBaseline = tabSnapshot();
    setText("plpt-live-status", m("D0220"));
    els.startBalance.focus();
  }

  var tableHintFrame = false;
  function updateTableHints() {
    tableHintFrame = false;
    root.document.querySelectorAll(".plpt-table-wrap").forEach(function (region) {
      var hint = region.previousElementSibling;
      if (!hint || !hint.classList.contains("plpt-table-scroll-hint")) return;
      var overflowing = region.clientWidth > 0 && region.scrollWidth > region.clientWidth + 1;
      hint.hidden = !overflowing;
      if (overflowing) region.setAttribute("aria-describedby", hint.id);
      else region.removeAttribute("aria-describedby");
    });
  }
  function queueTableHints() {
    if (tableHintFrame) return;
    tableHintFrame = true;
    if (typeof root.requestAnimationFrame === "function") root.requestAnimationFrame(updateTableHints);
    else updateTableHints();
  }

  function keyboardTableScroll(event) {
    var region = event.currentTarget;
    if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    var maximum = region.scrollWidth - region.clientWidth;
    if (maximum <= 1) return;
    var next;
    if (event.key === "ArrowLeft") next = region.scrollLeft - 64;
    else if (event.key === "ArrowRight") next = region.scrollLeft + 64;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = maximum;
    else return;
    event.preventDefault();
    region.scrollLeft = Math.max(0, Math.min(maximum, next));
  }

  function init() {
    ready(function () {
      els = {
        startingForm: byId("plpt-starting-form"), errorSummary: byId("plpt-error-summary"), personName: byId("plpt-person-name"), loanName: byId("plpt-loan-name"), currency: byId("plpt-currency"), startBalance: byId("plpt-start-balance"), trackingStart: byId("plpt-tracking-start"), paidBefore: byId("plpt-paid-before"), regularPayment: byId("plpt-regular-payment"), frequency: byId("plpt-frequency"), firstDue: byId("plpt-first-due"), paidBeforeField: byId("plpt-paid-before-field"), planFields: byId("plpt-plan-fields"), createTracker: byId("plpt-create-tracker"), startOver: byId("plpt-start-over"), updateWarning: byId("plpt-update-warning"), activitySection: byId("plpt-activity-section"), activityForm: byId("plpt-activity-form"), activityType: byId("plpt-activity-type"), activityDate: byId("plpt-activity-date"), activityAmount: byId("plpt-activity-amount"), activityNote: byId("plpt-activity-note"), addActivity: byId("plpt-add-activity"), cancelEdit: byId("plpt-cancel-edit"), activityBody: byId("plpt-activity-body"), activityEmpty: byId("plpt-activity-empty"), resultContent: byId("plpt-result-content"), snapshotEmpty: byId("plpt-snapshot-empty"), snapshotData: byId("plpt-snapshot-data"), noActivityNotice: byId("plpt-no-activity-notice"), noPlanNotice: byId("plpt-no-plan-notice"), paidNotice: byId("plpt-paid-notice"), overpaymentNotice: byId("plpt-overpayment-notice"), scheduleBody: byId("plpt-schedule-body"), scheduleTableWrap: byId("plpt-schedule-table-wrap"), noPlanSchedule: byId("plpt-no-plan-schedule"), showSchedule: byId("plpt-show-schedule"), historyBody: byId("plpt-history-body"), historyEmpty: byId("plpt-history-empty"), summary: byId("plpt-summary"), simpleNextStep: byId("plpt-simple-next-step"), ongoingNextStep: byId("plpt-ongoing-next-step"), saveTracker: byId("plpt-save-tracker"), removeSaved: byId("plpt-remove-saved"), savedFound: byId("plpt-saved-found"), storageUnavailable: byId("plpt-storage-unavailable"), replaceDialog: byId("plpt-replace-dialog"), removeSavedDialog: byId("plpt-remove-saved-dialog"), startOverDialog: byId("plpt-start-over-dialog"), deleteDialog: byId("plpt-delete-dialog")
      };
      els.trackingStart.value = localToday();
      els.activityDate.value = localToday();
      updateDynamicFields();
      renderPlaceholder();
      updateSavedControls();
      replacementBaseline = tabSnapshot();
      els.startingForm.addEventListener("submit", function (event) { event.preventDefault(); createOrUpdateTracker(); });
      els.startingForm.addEventListener("input", onStartingInput);
      els.startingForm.addEventListener("change", onStartingInput);
      els.activityForm.addEventListener("submit", function (event) { event.preventDefault(); submitActivity(); });
      els.activityForm.addEventListener("input", onActivityInput);
      els.activityForm.addEventListener("change", onActivityInput);
      els.cancelEdit.addEventListener("click", resetActivityForm);
      els.activityBody.addEventListener("click", function (event) {
        var button = event.target.closest("button[data-action]");
        if (!button) return;
        if (button.dataset.action === "edit-activity") editActivity(button.dataset.id);
        if (button.dataset.action === "delete-activity") deleteActivity(button.dataset.id,button);
      });
      els.showSchedule.addEventListener("click", function () { els.showSchedule.dataset.expanded = els.showSchedule.dataset.expanded === "true" ? "false" : "true"; renderSchedule(resultState, trackerState); });
      root.document.querySelectorAll('[data-action="load-example"]').forEach(function (button) { button.addEventListener("click", loadExample); button.hidden = false; });
      byId("plpt-copy-summary").addEventListener("click", copySummary);
      byId("plpt-print").addEventListener("click", function () { if (guardCompleteSnapshot()) root.print(); });
      byId("plpt-export").addEventListener("click", downloadCsv);
      els.saveTracker.addEventListener("click", saveTracker);
      els.removeSaved.addEventListener("click", removeSaved);
      byId("plpt-restore-saved").addEventListener("click", restoreSaved);
      byId("plpt-delete-saved-from-notice").addEventListener("click", removeSaved);
      els.startOver.addEventListener("click", startOver);
      byId("plpt-confirm-delete-activity").addEventListener("click", confirmDeleteActivity);
      byId("plpt-confirm-start-over").addEventListener("click", confirmStartOver);
      byId("plpt-confirm-replace").addEventListener("click", persistTracker);
      byId("plpt-confirm-remove-saved").addEventListener("click", confirmRemoveSaved);
      root.document.querySelectorAll("[data-dialog-cancel]").forEach(function (button) { button.addEventListener("click", function () { closeDialog(button.closest("dialog")); }); });
      root.document.querySelectorAll(".plpt-dialog").forEach(function(dialog){dialog.addEventListener("cancel",function(event){event.preventDefault();closeDialog(dialog);});});
      root.document.querySelector(".plpt-workspace").hidden = false;
      root.document.querySelectorAll(".plpt-table-wrap").forEach(function(region){region.addEventListener("keydown",keyboardTableScroll);});
      root.addEventListener("resize", queueTableHints);
      if (typeof root.ResizeObserver === "function") {
        var tableObserver = new root.ResizeObserver(queueTableHints);
        root.document.querySelectorAll(".plpt-table-wrap").forEach(function (region) { tableObserver.observe(region); });
      }
      queueTableHints();
      root.addEventListener("beforeprint", function () {
        if (trackerState && resultState && trackerState.planEnabled) {
          els.showSchedule.dataset.expanded = "true";
          renderSchedule(resultState, trackerState);
        }
      });
    });
  }

  return {
    STORAGE_KEY: STORAGE_KEY,
    STORAGE_VERSION: STORAGE_VERSION,
    parseMoney: parseMoney,
    parseDate: parseDate,
    addDays: addDays,
    addMonthsFromAnchor: addMonthsFromAnchor,
    addFrequencyFromAnchor: addFrequencyFromAnchor,
    nextDueAfter: nextDueAfter,
    calculateTracker: calculateTracker,
    formatMoney: formatMoney,
    formatDate: formatDate,
    currentInstallmentText: currentInstallmentText,
    nextPaymentText: nextPaymentText,
    projectedPayoffText: projectedPayoffText,
    summaryText: summaryText,
    init: init,
  };
});
