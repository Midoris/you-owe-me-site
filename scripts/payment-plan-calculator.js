(function () {
  "use strict";

  var maxRenderedRows = 480;
  var maxPlanPayments = 5000;
  var frequencyLabels = {
    weekly: "weekly",
    biweekly: "every 2 weeks",
    monthly: "monthly",
  };
  var PAYMENT_PLAN_TOOL_EVENT = "youoweme:payment-plan-tool-event";

  var els = {};
  var lastOutput = {
    message: "",
    summary: "",
    record: "",
  };
  var toolStartTracked = false;
  var outputRevision = 0;
  var copyOperation = 0;
  var baselineForm = "";
  var validationAttempted = false;
  var exampleLoaded = false;
  var exampleEdited = false;
  var copyStates = new WeakMap();
  var feedbackOwners = new WeakMap();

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

  function parseMoney(value) {
    if (value === null || value === undefined || String(value).trim() === "") return null;
    var text = String(value).trim();
    if (text.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) return NaN;
    text = text.replace(/,/g, "");
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    var parts = text.split(".");
    var cents = BigInt(parts[0] || "0") * 100n + BigInt((parts[1] || "").padEnd(2, "0"));
    return cents <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(cents) : NaN;
  }

  function ceilDivide(amount, divisor) {
    return Number((BigInt(amount) + BigInt(divisor) - 1n) / BigInt(divisor));
  }

  function supportedDate(date) {
    return date && Number.isFinite(date.getTime()) && date.getFullYear() >= 100 && date.getFullYear() <= 9999;
  }

  function todayDate() {
    var now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function inputValueFromDate(date) {
    var year = String(date.getFullYear()).padStart(4, "0");
    var month = String(date.getMonth() + 1).padStart(2, "0");
    var day = String(date.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function parseInputDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return null;
    var parts = String(value).split("-");

    var year = Number(parts[0]);
    var month = Number(parts[1]) - 1;
    var day = Number(parts[2]);
    var date = new Date(year, month, day);

    if (
      year < 100 || year > 9999 || !Number.isFinite(year) ||
      !Number.isFinite(month) ||
      !Number.isFinite(day) ||
      Number.isNaN(date.getTime()) ||
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) {
      return null;
    }

    return date;
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  function addMonthsClamped(date, months) {
    var targetMonth = date.getMonth() + months;
    var targetYear = date.getFullYear() + Math.floor(targetMonth / 12);
    var normalizedMonth = ((targetMonth % 12) + 12) % 12;
    var day = Math.min(date.getDate(), daysInMonth(targetYear, normalizedMonth));
    return new Date(targetYear, normalizedMonth, day);
  }

  function addDays(date, days) {
    var next = new Date(date.getTime());
    next.setDate(next.getDate() + days);
    return next;
  }

  function advanceByFrequency(firstDate, frequency, steps) {
    if (frequency === "weekly") return addDays(firstDate, steps * 7);
    if (frequency === "biweekly") return addDays(firstDate, steps * 14);
    return addMonthsClamped(firstDate, steps);
  }

  function defaultFirstPaymentDate() {
    var today = todayDate();
    return new Date(today.getFullYear(), today.getMonth() + 1, 1);
  }

  function formatDate(date) {
    if (!date || Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  function formatMoneyFromCents(cents, currency) {
    if (!Number.isSafeInteger(cents)) return "";
    var symbol = cleanText(currency, 6) || "$";
    var value = BigInt(Math.abs(cents));
    return symbol + (value / 100n).toLocaleString("en-US") + "." + (value % 100n).toString().padStart(2, "0");
  }

  function frequencyLabel(frequency) {
    return frequencyLabels[frequency] || "monthly";
  }

  function dispatchToolEvent(eventName, values, extra) {
    if (!eventName || typeof window.CustomEvent !== "function") return;

    window.dispatchEvent(new CustomEvent(PAYMENT_PLAN_TOOL_EVENT, {
      detail: Object.assign({
        eventName: eventName,
        mode: values && values.mode ? values.mode : getMode(),
        frequency: values ? activeFrequency(values) : "",
        perspective: values && values.perspective ? values.perspective : "",
      }, extra || {}),
    }));
  }

  function trackToolStart(values) {
    if (toolStartTracked) return;
    toolStartTracked = true;
    dispatchToolEvent("payment_plan_tool_start", values);
  }

  function getMode() {
    var checked = document.querySelector("input[name='pp-mode']:checked");
    return checked ? checked.value : "amount";
  }

  function activeFrequency(values) {
    return values.mode === "date" ? values.frequencyDate : values.frequencyAmount;
  }

  function activeFirstDate(values) {
    return values.mode === "date" ? values.firstPaymentDate : values.firstPaymentAmount;
  }

  function normalizeValues(raw) {
    raw = raw || {};
    function money(name, optional) {
      var value = raw[name + "Raw"] !== undefined ? raw[name + "Raw"] : raw[name];
      var parsed = parseMoney(value);
      return optional && parsed === null ? 0 : parsed;
    }
    function date(name) { return parseInputDate(raw[name + "Raw"] !== undefined ? raw[name + "Raw"] : raw[name]); }
    return {
      mode: raw.mode || "amount", currency: cleanText(raw.currency, 6) || "$",
      total: money("total"), repaid: money("repaid", true), extra: money("extra", true), regularPayment: money("regularPayment"),
      purpose: cleanText(raw.purpose, 120), repayingPerson: cleanText(raw.repayingPerson, 60), receivingPerson: cleanText(raw.receivingPerson, 60),
      perspective: raw.perspective || "repaying", frequencyAmount: raw.frequencyAmount || "monthly", frequencyDate: raw.frequencyDate || "monthly",
      firstPaymentAmount: date("firstPaymentAmount"), firstPaymentDate: date("firstPaymentDate"), targetDate: date("targetDate")
    };
  }

  function getValues() {
    return normalizeValues({
      mode: getMode(), currency: els.currency.value, total: els.total.value, repaid: els.repaid.value, extra: els.extra.value,
      purpose: els.purpose.value, repayingPerson: els.repayingPerson.value, receivingPerson: els.receivingPerson.value,
      perspective: els.perspective.value, regularPayment: els.regularPayment.value,
      frequencyAmount: els.frequencyAmount.value, frequencyDate: els.frequencyDate.value,
      firstPaymentAmount: els.firstPaymentAmount.value, firstPaymentDate: els.firstPaymentDate.value, targetDate: els.targetDate.value
    });
  }

  function errorField(key) {
    return { total: els.total, repaid: els.repaid, extra: els.extra, regular: els.regularPayment,
      firstAmount: els.firstPaymentAmount, firstDate: els.firstPaymentDate, target: els.targetDate,
      frequencyAmount: els.frequencyAmount, frequencyDate: els.frequencyDate }[key];
  }

  function setError(key, message) {
    if (els.errors[key]) els.errors[key].textContent = message || "";
    else if (message && els.formStatus) els.formStatus.textContent = message;
    var field = errorField(key);
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearErrors() {
    Object.keys(els.errors).forEach(function (key) {
      setError(key, "");
    });

    setError("frequencyAmount", "");
    setError("frequencyDate", "");
    if (els.formStatus) els.formStatus.textContent = "";
  }

  function validationErrors(values) {
    var errors = [];
    var moneyError = "Use at most two decimal places and an amount no greater than 90,071,992,547,409.91.";
    if (values.total === null) errors.push({ field: "total", message: "Enter the amount before the actual repayments listed here." });
    else if (!Number.isSafeInteger(values.total) || values.total <= 0) errors.push({ field: "total", message: "Enter an amount greater than zero. " + moneyError });
    if (!Number.isSafeInteger(values.repaid) || values.repaid < 0) errors.push({ field: "repaid", message: "Already repaid must be zero or positive. " + moneyError });
    if (!Number.isSafeInteger(values.extra) || values.extra < 0) errors.push({ field: "extra", message: "Planned upfront payment must be zero or positive. " + moneyError });
    if (["amount", "date"].indexOf(values.mode) < 0) errors.push({ field: "total", message: "Choose a supported calculation mode." });
    if (["repaying", "receiving"].indexOf(values.perspective) < 0) errors.push({ field: "total", message: "Choose whether you are repaying or receiving." });
    if (errors.length) return errors;
    var actual = values.total - values.repaid;
    if (values.extra > Math.max(0, actual)) errors.push({ field: "extra", message: actual <= 0
      ? "Clear the planned upfront payment; the entered actual repayments leave no outstanding balance."
      : "The planned upfront payment cannot exceed the amount still owed." });
    if (errors.length || actual <= 0 || values.extra === actual) return errors;
    if (["weekly", "biweekly", "monthly"].indexOf(activeFrequency(values)) < 0) errors.push({ field: values.mode === "date" ? "frequencyDate" : "frequencyAmount", message: "Choose weekly, every two weeks, or monthly payments." });
    if (values.mode === "amount") {
      if (values.regularPayment === null) errors.push({ field: "regular", message: "Enter the amount that could be paid each time." });
      else if (!Number.isSafeInteger(values.regularPayment) || values.regularPayment <= 0) errors.push({ field: "regular", message: "Enter a payment greater than zero. " + moneyError });
      if (!supportedDate(values.firstPaymentAmount)) errors.push({ field: "firstAmount", message: "Choose a valid first payment date from year 0100 through 9999." });
    } else {
      if (!supportedDate(values.firstPaymentDate)) errors.push({ field: "firstDate", message: "Choose a valid first payment date from year 0100 through 9999." });
      if (!supportedDate(values.targetDate)) errors.push({ field: "target", message: "Choose a valid target date from year 0100 through 9999." });
      if (values.targetDate && values.firstPaymentDate && calendarDayKey(values.targetDate) < calendarDayKey(values.firstPaymentDate)) errors.push({ field: "target", message: "Choose a target date on or after the first payment date." });
    }
    return errors;
  }

  function buildBaseAmounts(values) {
    return {
      totalCents: values.total, repaidCents: values.repaid, extraCents: values.extra,
      remainingBeforeExtraCents: values.total - values.repaid,
      remainingAfterExtraCents: values.total - values.repaid - values.extra
    };
  }

  var planLimitMessage = "This calculator supports up to 5,000 regular payments. Use a different schedule only if it is realistic and agreed.";
  var dateRangeMessage = "The projected payment dates are outside the supported years 0100 through 9999. Change the dates or review the proposed schedule.";

  function calendarDayKey(date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  }

  function buildDatesThroughTarget(firstDate, targetDate, frequency) {
    var dates = [], count = 0, current = firstDate;
    var targetDay = calendarDayKey(targetDate);
    while (calendarDayKey(current) <= targetDay && count < maxPlanPayments) {
      if (dates.length < maxRenderedRows) dates.push(current);
      count += 1;
      current = advanceByFrequency(firstDate, frequency, count);
    }
    return { dates: dates, numberOfPayments: count, beyondLimit: calendarDayKey(current) <= targetDay };
  }

  function buildRegularPlan(values, amounts, regularCents, count, frequency, firstDate) {
    if (count > maxPlanPayments) return { error: planLimitMessage, field: values.mode === "date" ? "target" : "regular" };
    var finalDate = advanceByFrequency(firstDate, frequency, count - 1);
    if (!supportedDate(finalDate)) return { error: dateRangeMessage, field: values.mode === "date" ? "target" : "firstAmount" };
    var finalCents = Number(BigInt(amounts.remainingAfterExtraCents) - BigInt(regularCents) * BigInt(count - 1));
    var schedule = [], balance = amounts.remainingAfterExtraCents;
    for (var i = 0; i < Math.min(count, maxRenderedRows); i += 1) {
      var payment = i === count - 1 ? finalCents : regularCents;
      balance -= payment;
      schedule.push({ label: String(i + 1), date: advanceByFrequency(firstDate, frequency, i), paymentCents: payment, balanceCents: balance });
    }
    return { mode: values.mode, paymentCents: regularCents, regularCents: regularCents,
      finalPaymentCents: finalCents, finalSmallCents: finalCents < regularCents ? finalCents : null,
      numberOfPayments: count, finalDate: finalDate, firstDate: firstDate, frequency: frequency,
      schedule: schedule, truncated: count > maxRenderedRows };
  }

  function calculateAmountMode(values, amounts) {
    return buildRegularPlan(values, amounts, values.regularPayment,
      ceilDivide(amounts.remainingAfterExtraCents, values.regularPayment), values.frequencyAmount, values.firstPaymentAmount);
  }

  function calculateDateMode(values, amounts) {
    var dates = buildDatesThroughTarget(values.firstPaymentDate, values.targetDate, values.frequencyDate);
    if (dates.beyondLimit) return { error: planLimitMessage, field: "target" };
    var regular = ceilDivide(amounts.remainingAfterExtraCents, dates.numberOfPayments);
    return buildRegularPlan(values, amounts, regular, ceilDivide(amounts.remainingAfterExtraCents, regular), values.frequencyDate, values.firstPaymentDate);
  }

  function calculate(values) {
    var errors = validationErrors(values);
    if (errors.length) return { state: "invalid", errors: errors, error: errors[0].message, schedule: [] };
    var amounts = buildBaseAmounts(values);
    if (amounts.remainingBeforeExtraCents <= 0) return { state: amounts.remainingBeforeExtraCents < 0 ? "overpaid" : "settled", amounts: amounts, schedule: [] };
    var plan;
    if (amounts.remainingAfterExtraCents === 0) {
      plan = { mode: values.mode, upfrontOnly: true, paymentCents: 0, regularCents: 0, finalPaymentCents: 0, finalSmallCents: null,
        numberOfPayments: 0, firstDate: null, finalDate: null, frequency: "", schedule: [], truncated: false };
    } else plan = values.mode === "date" ? calculateDateMode(values, amounts) : calculateAmountMode(values, amounts);
    if (plan.error) return { state: "invalid", error: plan.error, errors: [{ field: plan.field, message: plan.error }], schedule: [] };
    return { state: "plan", amounts: amounts, plan: plan, schedule: buildScheduleWithExtra(values, amounts, plan.schedule) };
  }

  function buildScheduleWithExtra(values, amounts, regularRows) {
    var rows = [];

    if (amounts.extraCents > 0) {
      rows.push({
        label: "Planned upfront payment",
        dateText: "Before regular payments",
        paymentCents: amounts.extraCents,
        balanceCents: Math.max(0, amounts.remainingAfterExtraCents),
      });
    }

    return rows.concat(regularRows);
  }

  function purposePhrase(values) {
    return values.purpose ? " for " + values.purpose : "";
  }

  function buildPeoplePhrase(values) {
    if (values.repayingPerson && values.receivingPerson) {
      return values.repayingPerson + " to " + values.receivingPerson;
    }

    if (values.repayingPerson) {
      return values.repayingPerson;
    }

    if (values.receivingPerson) {
      return "the person repaying " + values.receivingPerson;
    }

    return "";
  }

  function upfrontCondition(values, result) {
    return result.amounts.extraCents > 0
      ? "If the planned upfront payment of " + formatMoneyFromCents(result.amounts.extraCents, values.currency) + " is paid, " + formatMoneyFromCents(result.amounts.remainingAfterExtraCents, values.currency) + " would remain for regular payments. "
      : "";
  }

  function buildMessage(values, result) {
    if (result.state === "invalid") return "Check the fields before using a payment plan.";
    if (result.state === "settled") return "The entered actual repayments leave a zero balance. No regular payment plan is needed.";
    if (result.state === "overpaid") return "The entered actual repayments exceed the total by " + formatMoneyFromCents(-result.amounts.remainingBeforeExtraCents, values.currency) + ". Check the amounts before proposing a plan.";
    if (result.plan.upfrontOnly) return "A planned upfront payment of " + formatMoneyFromCents(result.amounts.extraCents, values.currency) + " would clear the " + formatMoneyFromCents(result.amounts.remainingBeforeExtraCents, values.currency) + " still owed if it is paid. This is a proposal, not a record of payment.";
    var plan = result.plan;
    var details = formatMoneyFromCents(plan.paymentCents, values.currency) + " " + frequencyLabel(plan.frequency) + " starting " + formatDate(plan.firstDate);
    if (plan.numberOfPayments === 1) details = formatMoneyFromCents(plan.finalPaymentCents, values.currency) + " in one payment on " + formatDate(plan.finalDate);
    var final = plan.numberOfPayments > 1 && plan.finalSmallCents ? ", with a final payment of " + formatMoneyFromCents(plan.finalSmallCents, values.currency) : "";
    var opener = values.perspective === "receiving"
      ? "A proposed repayment plan" + (buildPeoplePhrase(values) ? " for " + buildPeoplePhrase(values) : "") + ": "
      : "I could repay ";
    return upfrontCondition(values, result) + opener + details + purposePhrase(values) + final + ". That would clear the balance on " + formatDate(plan.finalDate) + ". Would that work for you?";
  }

  function buildSummary(values, result) {
    if (result.state === "invalid") return "Check the fields before using a payment plan.";
    var amounts = result.amounts;
    var lines = ["Repayment plan proposal:",
      "Total before actual repayments: " + formatMoneyFromCents(amounts.totalCents, values.currency),
      "Already repaid: " + formatMoneyFromCents(amounts.repaidCents, values.currency),
      "Still owed from recorded payments: " + formatMoneyFromCents(Math.max(0, amounts.remainingBeforeExtraCents), values.currency)];
    if (result.state === "settled") lines.push("Recorded balance is zero; no regular plan needed.");
    else if (result.state === "overpaid") lines.push("Entered actual repayments exceed the total by " + formatMoneyFromCents(-amounts.remainingBeforeExtraCents, values.currency) + ". Check the amounts.");
    else {
      if (amounts.extraCents > 0) lines.push("Planned upfront payment: " + formatMoneyFromCents(amounts.extraCents, values.currency) + " (not recorded as paid)", upfrontCondition(values, result).trim());
      if (result.plan.upfrontOnly) lines.push("No regular payments would be needed if the upfront payment is made.");
      else {
        lines.push(result.plan.numberOfPayments === 1 ? "Single payment: " + formatMoneyFromCents(result.plan.finalPaymentCents, values.currency) : "Regular payment: " + formatMoneyFromCents(result.plan.paymentCents, values.currency) + " " + frequencyLabel(result.plan.frequency),
          "Regular payments: " + result.plan.numberOfPayments);
        if (result.plan.numberOfPayments === 1) lines.push("Payment date: " + formatDate(result.plan.finalDate));
        else lines.push("First payment: " + formatDate(result.plan.firstDate), "Final payment date: " + formatDate(result.plan.finalDate));
        if (result.plan.numberOfPayments > 1 && result.plan.finalSmallCents) lines.push("Final smaller payment: " + formatMoneyFromCents(result.plan.finalSmallCents, values.currency));
      }
      lines.push("Proposed terms; no payment is recorded by this calculator.");
    }
    return lines.join("\n");
  }

  function buildRecord(values, result) {
    if (result.state === "invalid") return "Check the fields before using a payment plan.";
    return (values.purpose ? "Purpose: " + values.purpose + ".\n" : "") + buildSummary(values, result);
  }

  function setText(selectorKey, value) {
    if (els.summary[selectorKey]) els.summary[selectorKey].textContent = value;
  }

  function renderSummary(values, result) {
    setText("remaining", formatMoneyFromCents(Math.max(0, result.amounts.remainingBeforeExtraCents), values.currency));
    if (els.planLabel) els.planLabel.textContent = result.plan && result.plan.mode === "date" ? "Required payment" : "Payment plan";
    setText("count", result.plan ? String(result.plan.numberOfPayments) : "0");
    setText("plan", result.state === "settled" ? "No regular plan needed" : result.state === "overpaid" ? "Check numbers" : result.plan.upfrontOnly ? "Upfront payment only" : result.plan.numberOfPayments === 1 ? formatMoneyFromCents(result.plan.finalPaymentCents, values.currency) + " one payment" : formatMoneyFromCents(result.plan.paymentCents, values.currency) + " " + frequencyLabel(result.plan.frequency));
    setText("finalDate", result.state === "settled" ? "Recorded balance is zero" : result.state === "overpaid" ? "Check amounts" : result.plan.upfrontOnly ? "If upfront payment is made" : formatDate(result.plan.finalDate));
    var smaller = result.plan && result.plan.numberOfPayments > 1 && result.plan.finalSmallCents;
    if (els.finalSmallCard) els.finalSmallCard.hidden = !smaller;
    setText("finalSmall", smaller ? formatMoneyFromCents(smaller, values.currency) : "");
  }

  function renderSchedule(values, result) {
    if (!els.scheduleBody) return;

    els.scheduleBody.textContent = "";

    result.schedule.forEach(function (row) {
      var tr = document.createElement("tr");
      var dateText = row.dateText || formatDate(row.date);
      var cells = [
        { label: "Payment", value: row.label },
        { label: "Date", value: dateText },
        { label: "Planned payment", value: formatMoneyFromCents(row.paymentCents, values.currency) },
        { label: "Balance after", value: formatMoneyFromCents(row.balanceCents, values.currency) },
      ];

      cells.forEach(function (cell) {
        var td = document.createElement("td");
        td.setAttribute("data-label", cell.label);
        td.textContent = cell.value;
        tr.appendChild(td);
      });

      els.scheduleBody.appendChild(tr);
    });

    if (!result.schedule.length) {
      var tr = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = 4;
      td.setAttribute("data-label", "Schedule");
      td.textContent = "No regular payment schedule is needed for these numbers.";
      tr.appendChild(td);
      els.scheduleBody.appendChild(tr);
    }
  }

  function renderNote(values, result) {
    var note;
    if (result.state !== "plan") note = buildMessage(values, result);
    else {
      note = upfrontCondition(values, result);
      if (result.plan.upfrontOnly) note += "The upfront payment is planned, not recorded as paid.";
      else if (result.plan.numberOfPayments === 1) note += "One regular payment of " + formatMoneyFromCents(result.plan.finalPaymentCents, values.currency) + " would be needed.";
      else note += "These are proposed payments, not a payment history.";
      if (result.plan.truncated) note += " The table shows the first " + maxRenderedRows + " regular payments; the payment count and final date use the full schedule.";
    }
    if (els.resultNote) els.resultNote.textContent = note;
  }

  function renderOutputs(values, result) {
    lastOutput.message = buildMessage(values, result);
    lastOutput.summary = buildSummary(values, result);
    lastOutput.record = buildRecord(values, result);

    if (els.outputs.message) els.outputs.message.textContent = lastOutput.message;
    if (els.outputs.summary) els.outputs.summary.textContent = lastOutput.summary;
    if (els.outputs.record) els.outputs.record.textContent = lastOutput.record;
    setCopyButtonsDisabled(false);
  }

  function render(values, result) {
    if (els.results) els.results.hidden = false;
    if (els.resultIntro) {
      els.resultIntro.hidden = !exampleLoaded;
      els.resultIntro.textContent = exampleLoaded ? (exampleEdited ? "Editing the example. Clear fields to start your own plan." : "Example proposal: July–September 2026. These are not recorded payments.") : "";
    }
    if (els.exampleEditNote) els.exampleEditNote.hidden = true;
    if (els.resultStatus) {
      if (result.state === "settled") els.resultStatus.textContent = "Recorded balance is zero";
      else if (result.state === "overpaid") els.resultStatus.textContent = "Check numbers";
      else els.resultStatus.textContent = result.plan.upfrontOnly ? "Planned upfront payment" : result.plan.mode === "date" ? "Target-date plan" : "Payment-amount plan";
    }

    renderSummary(values, result);
    renderNote(values, result);
    renderSchedule(values, result);
    renderOutputs(values, result);
  }

  function renderInvalid(message, showErrors) {
    var safeMessage = showErrors ? (message || "Check the highlighted fields.") : "";
    if (els.results) els.results.hidden = true;
    if (els.exampleEditNote) els.exampleEditNote.hidden = !(exampleLoaded && exampleEdited);

    if (els.formStatus) els.formStatus.textContent = safeMessage;
    if (els.resultStatus) els.resultStatus.textContent = showErrors ? "Check fields" : "";
    if (els.resultNote) els.resultNote.textContent = safeMessage;
    if (els.planLabel) els.planLabel.textContent = "Payment plan";

    setText("remaining", "");
    setText("plan", "");
    setText("count", "");
    setText("finalDate", "");

    if (els.finalSmallCard) els.finalSmallCard.hidden = true;
    setText("finalSmall", "");
    if (els.scheduleBody) {
      els.scheduleBody.textContent = "";
      var tr = document.createElement("tr");
      var td = document.createElement("td");
      td.colSpan = 4;
      td.setAttribute("data-label", "Schedule");
      td.textContent = safeMessage;
      tr.appendChild(td);
      els.scheduleBody.appendChild(tr);
    }

    lastOutput.message = "";
    lastOutput.summary = "";
    lastOutput.record = "";
    if (els.outputs.message) els.outputs.message.textContent = "";
    if (els.outputs.summary) els.outputs.summary.textContent = "";
    if (els.outputs.record) els.outputs.record.textContent = "";
    setCopyButtonsDisabled(true);
  }

  function setCopyButtonsDisabled(isDisabled) {
    if (!els.outputButtons) return;

    els.outputButtons.forEach(function (button) {
      button.disabled = Boolean(isDisabled);
      button.setAttribute("aria-disabled", isDisabled ? "true" : "false");
    });
  }

  function focusFirstError(errors) {
    var field = errors[0] && errorField(errors[0].field);
    if (field) field.focus();
  }

  function generate(options) {
    if (options && options.validate) validationAttempted = true;
    (els.outputButtons || []).forEach(resetCopyState);
    outputRevision += 1;
    var values = getValues();
    syncModePanels(values.mode);
    if (!(options && options.silent)) trackToolStart(values);
    clearErrors();
    var result = calculate(values);
    if (result.state === "invalid") {
      if (validationAttempted) result.errors.forEach(function (error) { setError(error.field, error.message); });
      renderInvalid(result.error, validationAttempted);
      if (options && options.scroll) focusFirstError(result.errors);
      return false;
    }
    render(values, result);
    if (!(options && options.silent)) dispatchToolEvent("payment_plan_calculate", values, {
      result_state: result.state, payment_count: result.plan ? result.plan.numberOfPayments : 0
    });
    if (options && options.scroll && els.results) {
      focusSafely(els.results);
      var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      els.results.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
    return true;
  }

  function formSnapshot() {
    return JSON.stringify(Array.prototype.map.call(els.form.querySelectorAll("input, select"), function (field) {
      return [field.id, field.getAttribute("type") === "radio" ? field.checked : field.value];
    }));
  }

  function confirmReplacement() {
    return formSnapshot() === baselineForm || window.confirm("Replace the entries currently in this calculator? This cannot be undone.");
  }

  function syncModePanels(mode) {
    if (els.amountPanel) {
      els.amountPanel.hidden = mode !== "amount";
      els.amountPanel.setAttribute("aria-hidden", mode !== "amount" ? "true" : "false");
    }

    if (els.datePanel) {
      els.datePanel.hidden = mode !== "date";
      els.datePanel.setAttribute("aria-hidden", mode !== "date" ? "true" : "false");
    }
  }

  function setDefaultDates() {
    var first = defaultFirstPaymentDate();
    var firstValue = inputValueFromDate(first);
    var targetValue = inputValueFromDate(addMonthsClamped(first, 2));

    if (els.firstPaymentAmount && !els.firstPaymentAmount.value) els.firstPaymentAmount.value = firstValue;
    if (els.firstPaymentDate && !els.firstPaymentDate.value) els.firstPaymentDate.value = firstValue;
    if (els.targetDate && !els.targetDate.value) els.targetDate.value = targetValue;
  }

  function loadExample() {
    exampleLoaded = true;
    exampleEdited = false;
    var first = new Date(2026, 6, 1);
    var target = new Date(2026, 8, 1);

    if (els.currency) els.currency.value = "$";
    if (els.total) els.total.value = "720";
    if (els.repaid) els.repaid.value = "200";
    if (els.extra) els.extra.value = "0";
    if (els.purpose) els.purpose.value = "rent and groceries";
    if (els.repayingPerson) els.repayingPerson.value = "Maya";
    if (els.receivingPerson) els.receivingPerson.value = "Sam";
    if (els.perspective) els.perspective.value = "repaying";
    if (els.regularPayment) els.regularPayment.value = "200";
    if (els.frequencyAmount) els.frequencyAmount.value = "monthly";
    if (els.frequencyDate) els.frequencyDate.value = "monthly";
    if (els.firstPaymentAmount) els.firstPaymentAmount.value = inputValueFromDate(first);
    if (els.firstPaymentDate) els.firstPaymentDate.value = inputValueFromDate(first);
    if (els.targetDate) els.targetDate.value = inputValueFromDate(target);

    var amountMode = document.querySelector("input[name='pp-mode'][value='amount']");
    if (amountMode) amountMode.checked = true;
    syncModePanels("amount");
    generate({ scroll: true, validate: true });
    baselineForm = formSnapshot();
  }

  function clearFields() {
    var first = defaultFirstPaymentDate();

    if (els.currency) els.currency.value = "$";
    if (els.total) els.total.value = "";
    if (els.repaid) els.repaid.value = "0";
    if (els.extra) els.extra.value = "0";
    if (els.purpose) els.purpose.value = "";
    if (els.repayingPerson) els.repayingPerson.value = "";
    if (els.receivingPerson) els.receivingPerson.value = "";
    if (els.perspective) els.perspective.value = "repaying";
    if (els.regularPayment) els.regularPayment.value = "";
    if (els.frequencyAmount) els.frequencyAmount.value = "monthly";
    if (els.frequencyDate) els.frequencyDate.value = "monthly";
    if (els.firstPaymentAmount) els.firstPaymentAmount.value = inputValueFromDate(first);
    if (els.firstPaymentDate) els.firstPaymentDate.value = inputValueFromDate(first);
    if (els.targetDate) els.targetDate.value = inputValueFromDate(addMonthsClamped(first, 2));

    var amountMode = document.querySelector("input[name='pp-mode'][value='amount']");
    if (amountMode) amountMode.checked = true;
    syncModePanels("amount");
    validationAttempted = false;
    exampleLoaded = false;
    exampleEdited = false;
    [els.form, els.results].forEach(function (container) {
      if (container) container.querySelectorAll("details").forEach(function (details) { details.removeAttribute("open"); });
    });
    (els.outputButtons || []).forEach(resetCopyState);
    outputRevision += 1;
    clearErrors();
    renderInvalid("", false);
    baselineForm = formSnapshot();
    if (els.total) els.total.focus();
  }

  function focusSafely(element) {
    if (!element || !element.isConnected || typeof element.focus !== "function") return;
    try { element.focus({ preventScroll: true }); } catch (error) { element.focus(); }
  }

  function legacyCopy(text, button, current) {
    if (!current()) return Promise.resolve(false);
    var previous = document.activeElement;
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    try {
      textarea.focus();
      textarea.select();
      if (!document.execCommand("copy")) throw new Error("Copy was not available");
      return Promise.resolve(true);
    } catch (error) {
      return Promise.reject(error);
    } finally {
      var ownsFocus = document.activeElement === textarea;
      document.body.removeChild(textarea);
      if (ownsFocus) focusSafely(previous && previous.isConnected && typeof previous.focus === "function" ? previous : button);
    }
  }

  function copyText(text, button, current) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return Promise.resolve().then(function () {
        if (!current()) return false;
        return navigator.clipboard.writeText(text).then(function () { return true; }, function (error) {
          if (!current()) return false;
          return legacyCopy(text, button, current);
        });
      });
    }
    return legacyCopy(text, button, current);
  }

  function resetCopyState(button) {
    var state = copyStates.get(button);
    if (!state) return;
    window.clearTimeout(state.timer);
    button.textContent = state.label;
    if (state.feedback && feedbackOwners.get(state.feedback) === state.operation) {
      state.feedback.textContent = "";
      feedbackOwners.delete(state.feedback);
    }
  }

  function copyFeedback(button, text, eventName, values, target, dynamic) {
    var operation = ++copyOperation;
    var revision = outputRevision;
    var state = copyStates.get(button);
    if (!state) { state = { label: button.textContent, timer: null }; copyStates.set(button, state); }
    resetCopyState(button);
    var card = button.closest(".pp-output-card, .pp-template-card");
    var feedback = card && card.querySelector("[data-copy-feedback]") || els.copyStatus;
    state.feedback = feedback;
    state.operation = operation;
    if (feedback) { feedback.textContent = ""; feedbackOwners.set(feedback, operation); }
    function current() { return operation === copyOperation && (!dynamic || revision === outputRevision); }
    function finish(success) {
      if (!current()) return;
      button.textContent = success ? "Copied" : "Select and copy";
      if (feedback) {
        feedbackOwners.set(feedback, operation);
        feedback.textContent = success ? "Copied" : "Copy was not available. Select the visible text and copy it manually.";
      }
      state.timer = window.setTimeout(function () {
        if (state.operation !== operation) return;
        button.textContent = state.label;
        if (feedback && feedbackOwners.get(feedback) === operation) feedback.textContent = "";
      }, 1800);
      if (success && eventName) dispatchToolEvent(eventName, values, { copy_target: target });
    }
    return copyText(text, button, current).then(function (success) { if (success) finish(true); }, function () { finish(false); });
  }

  function copyOutput(target, button) {
    var text = lastOutput[target] || "";
    if (!text) return;
    var eventName = target === "summary" ? "payment_plan_copy_summary" : target === "record" ? "payment_plan_copy_record_note" : "payment_plan_copy_message";
    return copyFeedback(button, text, eventName, getValues(), target, true);
  }

  function copyTemplate(button) {
    var card = button.closest(".pp-template-card");
    var textEl = card && card.querySelector("[data-template-text]");
    if (textEl && textEl.textContent) return copyFeedback(button, textEl.textContent, null, null, null, false);
  }

  function bindEvents() {
    if (!els.form) return;

    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      generate({ scroll: true, validate: true });
    });

    els.form.addEventListener("input", function () {
      if (exampleLoaded) exampleEdited = true;
      generate();
    });

    els.form.addEventListener("change", function (event) {
      if (exampleLoaded) exampleEdited = true;
      if (event.target && event.target.name === "pp-mode") {
        syncModePanels(getMode());
      }
      generate();
    });

    document.addEventListener("click", function (event) {
      var actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        var action = actionButton.getAttribute("data-action");
        if (action === "load-example" && confirmReplacement()) loadExample();
        if (action === "clear-fields" && confirmReplacement()) clearFields();
        return;
      }

      var copyButton = event.target.closest("[data-copy-output]");
      if (copyButton) {
        copyOutput(copyButton.getAttribute("data-copy-output"), copyButton);
        return;
      }

      var templateButton = event.target.closest("[data-copy-template]");
      if (templateButton) {
        copyTemplate(templateButton);
      }
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { parseMoney: parseMoney, parseInputDate: parseInputDate, inputValueFromDate: inputValueFromDate,
      advanceByFrequency: advanceByFrequency, formatMoneyFromCents: formatMoneyFromCents,
      calculate: function (raw) { var values = normalizeValues(raw); var result = calculate(values); result.values = values; return result; },
      buildMessage: buildMessage, buildSummary: buildSummary, buildRecord: buildRecord };
  }
  if (typeof document === "undefined") return;

  ready(function () {
    els = {
      form: byId("payment-plan-form"),
      results: byId("payment-plan-results"),
      currency: byId("pp-currency"),
      total: byId("pp-total"),
      repaid: byId("pp-repaid"),
      extra: byId("pp-extra"),
      purpose: byId("pp-purpose"),
      repayingPerson: byId("pp-repaying-person"),
      receivingPerson: byId("pp-receiving-person"),
      perspective: byId("pp-perspective"),
      regularPayment: byId("pp-regular-payment"),
      frequencyAmount: byId("pp-frequency-amount"),
      frequencyDate: byId("pp-frequency-date"),
      firstPaymentAmount: byId("pp-first-payment-amount"),
      firstPaymentDate: byId("pp-first-payment-date"),
      targetDate: byId("pp-target-date"),
      amountPanel: document.querySelector("[data-mode-panel='amount']"),
      datePanel: document.querySelector("[data-mode-panel='date']"),
      formStatus: document.querySelector("[data-form-status]"),
      resultStatus: document.querySelector("[data-result-status]"),
      resultIntro: document.querySelector("[data-result-intro]"),
      exampleEditNote: document.querySelector("[data-example-edit-note]"),
      resultNote: document.querySelector("[data-result-note]"),
      scheduleBody: document.querySelector("[data-schedule-body]"),
      copyStatus: document.querySelector("[data-copy-status]"),
      finalSmallCard: document.querySelector("[data-final-small-card]"),
      planLabel: document.querySelector("[data-summary='plan']") ? document.querySelector("[data-summary='plan']").previousElementSibling : null,
      errors: {
        total: byId("pp-total-error"),
        repaid: byId("pp-repaid-error"),
        extra: byId("pp-extra-error"),
        regular: byId("pp-regular-error"),
        firstAmount: byId("pp-first-amount-error"),
        target: byId("pp-target-error"),
        firstDate: byId("pp-first-date-error"),
      },
      summary: {
        remaining: document.querySelector("[data-summary='remaining']"),
        plan: document.querySelector("[data-summary='plan']"),
        count: document.querySelector("[data-summary='count']"),
        finalDate: document.querySelector("[data-summary='finalDate']"),
        finalSmall: document.querySelector("[data-summary='finalSmall']"),
      },
      outputs: {
        message: document.querySelector("[data-output='message']"),
        summary: document.querySelector("[data-output='summary']"),
        record: document.querySelector("[data-output='record']"),
      },
      outputButtons: Array.prototype.slice.call(document.querySelectorAll("[data-copy-output]")),
    };

    setDefaultDates();
    syncModePanels(getMode());
    bindEvents();
    clearErrors();
    renderInvalid("", false);
    baselineForm = formSnapshot();
  });
})();
