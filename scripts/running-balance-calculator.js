(function () {
  "use strict";

  const MAX_TRANSACTIONS = 40;

  const state = {
    currency: "$",
    person1: "You",
    person2: "Alex",
    startingDirection: "none",
    startingAmount: "",
    transactions: []
  };

  const els = {};
  let baselineSnapshot = "";
  let resultRevision = 0;
  let copyOperation = 0;
  const copyState = {};
  const moneyError = "Enter an amount greater than zero with at most two decimal places, up to 90,071,992,547,409.91.";
  const maxCents = BigInt(Number.MAX_SAFE_INTEGER);

  function makeId() {
    return `rb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function sanitizeCurrency(value) {
    const trimmed = String(value || "").trim().slice(0, 6);
    return trimmed || "$";
  }

  function cleanName(value, fallback) {
    const trimmed = String(value || "").trim();
    return trimmed || fallback;
  }

  function getName(personKey) {
    return personKey === "p1" ? cleanName(state.person1, "You") : cleanName(state.person2, "Alex");
  }

  function isYou(personKey) {
    return getName(personKey).toLowerCase() === "you";
  }

  function subjectName(personKey) {
    return isYou(personKey) ? "You" : getName(personKey);
  }

  function objectName(personKey) {
    return isYou(personKey) ? "you" : getName(personKey);
  }

  function possessiveName(personKey) {
    if (isYou(personKey)) return "Your";
    const name = getName(personKey);
    return name.endsWith("s") ? `${name}'` : `${name}'s`;
  }

  function lowerPossessiveName(personKey) {
    if (isYou(personKey)) return "your";
    const name = getName(personKey);
    return name.endsWith("s") ? `${name}'` : `${name}'s`;
  }

  function owesVerb(personKey) {
    return isYou(personKey) ? "owe" : "owes";
  }

  function otherPerson(personKey) {
    return personKey === "p1" ? "p2" : "p1";
  }

  function parseAmountToCents(value) {
    let text = String(value ?? "").trim();
    if (!text) return null;
    if (text.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) return NaN;
    text = text.replace(/,/g, "");
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    const parts = text.split(".");
    const cents = BigInt(parts[0] || "0") * 100n + BigInt((parts[1] || "").padEnd(2, "0"));
    return cents <= maxCents ? Number(cents) : NaN;
  }

  function parsePercent(value) {
    const text = String(value ?? "").trim();
    if (!text) return null;
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    const parts = text.split(".");
    const bps = BigInt(parts[0] || "0") * 100n + BigInt((parts[1] || "").padEnd(2, "0"));
    return bps <= 10000n ? Number(bps) : NaN;
  }

  function formatMoney(cents) {
    if (!Number.isSafeInteger(cents)) return "";
    const symbol = sanitizeCurrency(state.currency);
    const space = symbol.length > 1 ? " " : "";
    const value = BigInt(Math.abs(cents));
    return `${symbol}${space}${value / 100n}.${String(value % 100n).padStart(2,"0")}`;
  }

  function signedMoney(cents) {
    if (cents === 0) return formatMoney(0);
    return `${cents > 0 ? "+" : "-"}${formatMoney(Math.abs(cents))}`;
  }

  function formatBalance(balanceCents) {
    if (balanceCents > 0) {
      return `${subjectName("p2")} ${owesVerb("p2")} ${objectName("p1")} ${formatMoney(balanceCents)}`;
    }
    if (balanceCents < 0) {
      return `${subjectName("p1")} ${owesVerb("p1")} ${objectName("p2")} ${formatMoney(balanceCents)}`;
    }
    return "All settled";
  }

  function validCalendarDate(value) {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return year >= 100 && year <= 9999 && date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  }

  function formatDate(value) {
    return value || "No date";
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function notePhrase(note) {
    const clean = String(note || "").trim();
    return clean ? ` for ${clean}` : "";
  }

  function createTransaction(type) {
    return {
      id: makeId(),
      type: type || "shared",
      date: "",
      person: type === "repayment" ? "p2" : "p1",
      amount: "",
      split: "equal",
      p1Share: "50",
      p2Share: "50",
      note: "",
      touchedAmount: false,
      touchedShares: false,
      dateInvalid: false
    };
  }

  function setStarterRows() {
    state.transactions = [createTransaction("shared"), createTransaction("repayment")];
  }

  function startingErrors() {
    if (state.startingDirection === "none") return [];
    if (!["p2-owes-p1","p1-owes-p2"].includes(state.startingDirection)) return [{ field:"startingDirection", message:"Choose a supported starting-balance direction." }];
    const amount = parseAmountToCents(state.startingAmount);
    return Number.isSafeInteger(amount) && amount > 0 ? [] : [{field:"startingAmount",message:`Starting balance: ${moneyError}`}];
  }

  function getStartingBalanceCents() {
    if (state.startingDirection === "none") return 0;
    const amount = parseAmountToCents(state.startingAmount);
    return state.startingDirection === "p2-owes-p1" ? amount : -amount;
  }

  function getShareData(transaction) {
    const amountCents = parseAmountToCents(transaction.amount);
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) return {valid:false,field:"amount",message:moneyError};
    let p1Bps = 5000;
    if (transaction.split === "custom") {
      p1Bps = parsePercent(transaction.p1Share);
      const p2Bps = parsePercent(transaction.p2Share);
      if (!Number.isInteger(p1Bps) || !Number.isInteger(p2Bps)) return {valid:false,field:"shares",message:"Use percentages from 0 to 100 with at most two decimal places."};
      if (p1Bps + p2Bps !== 10000) return {valid:false,field:"shares",message:"Both shares must add up to exactly 100%."};
    }
    const p1ShareCents = Number((BigInt(amountCents) * BigInt(p1Bps) + 5000n) / 10000n);
    return {valid:true,amountCents,p1ShareCents,p2ShareCents:amountCents-p1ShareCents};
  }

  function transactionHasUserInput(transaction) {
    return Boolean(String(transaction.amount || "").trim() || String(transaction.date || "").trim() || String(transaction.note || "").trim() || transaction.touchedAmount || transaction.touchedShares || transaction.dateInvalid);
  }

  function transactionErrors(transaction) {
    const errors = [];
    if (!["shared","direct","repayment"].includes(transaction.type)) errors.push({field:"type",message:"Choose shared expense, direct expense, or repayment."});
    if (!["p1","p2"].includes(transaction.person)) errors.push({field:"person",message:"Choose which person paid."});
    if (transaction.type === "shared" && !["equal","custom"].includes(transaction.split)) errors.push({field:"split",message:"Choose equal or custom percentage shares."});
    if (!transactionHasUserInput(transaction)) return errors;
    const amount = parseAmountToCents(transaction.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) errors.push({field:"amount",message:moneyError});
    if (transaction.dateInvalid || !validCalendarDate(transaction.date)) errors.push({field:"date",message:"Use a valid date in YYYY-MM-DD format, from year 0100 through 9999."});
    if (transaction.type === "shared" && transaction.split === "custom" && Number.isSafeInteger(amount) && amount > 0) {
      const share = getShareData(transaction);
      if (!share.valid) errors.push({field:share.field,message:share.message});
    }
    return errors;
  }

  function getTransactionEffect(transaction) {
    const errors = transactionErrors(transaction);
    if (errors.length) return {valid:false,errors};
    if (!transactionHasUserInput(transaction)) return {valid:false,errors:[],empty:true};
    const amountCents = parseAmountToCents(transaction.amount);

    const note = String(transaction.note || "").trim();
    const paidBy = transaction.person === "p2" ? "p2" : "p1";
    const other = otherPerson(paidBy);

    if (transaction.type === "shared") {
      const share = getShareData(transaction);
      if (!share.valid) {
        return { valid: false, errors: [{field:share.field,message:share.message}] };
      }
      const changeCents = paidBy === "p1" ? share.p2ShareCents : -share.p1ShareCents;
      const shareCents = paidBy === "p1" ? share.p2ShareCents : share.p1ShareCents;
      const owedBy = paidBy === "p1" ? "p2" : "p1";
      return {
        valid: true,
        type: "shared",
        amountCents,
        changeCents,
        date: transaction.date,
        what: `${subjectName(paidBy)} paid ${formatMoney(amountCents)}${notePhrase(note) || " for a shared expense"}`,
        changeText: signedMoney(changeCents),
        changeClass: changeCents > 0 ? "rb-changePositive" : changeCents < 0 ? "rb-changeNegative" : "rb-changeNeutral",
        copyLine: `${subjectName(paidBy)} paid ${formatMoney(amountCents)}${notePhrase(note) || " for a shared expense"}. ${possessiveName(owedBy)} share was ${formatMoney(shareCents)}.`
      };
    }

    if (transaction.type === "direct") {
      const changeCents = paidBy === "p1" ? amountCents : -amountCents;
      return {
        valid: true,
        type: "direct",
        amountCents,
        changeCents,
        date: transaction.date,
        what: `${subjectName(paidBy)} paid ${formatMoney(amountCents)} directly for ${objectName(other)}${note ? ` (${note})` : ""}`,
        changeText: signedMoney(changeCents),
        changeClass: changeCents > 0 ? "rb-changePositive" : changeCents < 0 ? "rb-changeNegative" : "rb-changeNeutral",
        copyLine: `${subjectName(paidBy)} paid ${formatMoney(amountCents)} directly for ${objectName(other)}${note ? ` (${note})` : ""}.`
      };
    }

    const changeCents = paidBy === "p2" ? -amountCents : amountCents;
    return {
      valid: true,
      type: "repayment",
      amountCents,
      changeCents,
      date: transaction.date,
      what: `${subjectName(paidBy)} repaid ${formatMoney(amountCents)}${note ? ` (${note})` : ""}`,
      changeText: signedMoney(changeCents),
      changeClass: changeCents > 0 ? "rb-changePositive" : changeCents < 0 ? "rb-changeNegative" : "rb-changeNeutral",
      copyLine: `${subjectName(paidBy)} repaid ${formatMoney(amountCents)}${note ? ` (${note})` : ""}.`
    };
  }

  function calculate() {
    const errors = startingErrors();
    let balance = errors.length ? 0n : BigInt(getStartingBalanceCents());
    let shared = 0n, repayments = 0n, validTransactions = 0;
    const rows = [];
    let hasExpense = false;
    if (balance !== 0n) rows.push({date:"Start",what:"Starting balance",changeText:formatBalance(Number(balance)),changeClass:"rb-changeNeutral",balanceAfter:formatBalance(Number(balance)),copyLine:`Starting balance: ${formatBalance(Number(balance))}.`});
    if (state.transactions.length > MAX_TRANSACTIONS) errors.push({field:"transactions",message:"This calculator supports up to 40 transactions."});
    state.transactions.forEach(transaction => {
      const effect = getTransactionEffect(transaction);
      if (!effect.valid) {
        errors.push(...effect.errors.map(error=>({...error,transactionId:transaction.id})));
        return;
      }
      validTransactions += 1;
      if (effect.type === "shared") shared += BigInt(effect.amountCents);
      if (effect.type === "repayment") repayments += BigInt(effect.amountCents);
      else hasExpense = true;
      balance += BigInt(effect.changeCents);
      if (shared > maxCents || repayments > maxCents || balance > maxCents || balance < -maxCents) {
        errors.push({field:"amount",transactionId:transaction.id,message:"The combined amounts exceed the supported limit of 90,071,992,547,409.91. Check the entries before using this calculation."});
        return;
      }
      rows.push({date:formatDate(effect.date),what:effect.what,changeText:effect.changeText,changeClass:effect.changeClass,balanceAfter:formatBalance(Number(balance)),copyLine:(effect.date ? `${effect.date}: ` : "")+effect.copyLine});
    });
    return {valid:errors.length===0,errors,balanceCents:errors.length?null:Number(balance),totalSharedCents:errors.length?null:Number(shared),totalRepaymentCents:errors.length?null:Number(repayments),validTransactions,rows:errors.length?[]:rows,repaymentOnly:!hasExpense && state.startingDirection==="none" && repayments>0n};
  }

  function renderStartingLabels() {
    const labelNone = document.querySelector('[data-starting-label="none"]');
    const labelP2 = document.querySelector('[data-starting-label="p2-owes-p1"]');
    const labelP1 = document.querySelector('[data-starting-label="p1-owes-p2"]');
    if (labelNone) labelNone.textContent = "No starting balance";
    if (labelP2) labelP2.textContent = `${subjectName("p2")} already ${owesVerb("p2")} ${objectName("p1")}`;
    if (labelP1) labelP1.textContent = `${subjectName("p1")} already ${owesVerb("p1")} ${objectName("p2")}`;
    const legend = document.querySelector("[data-sign-legend]");
    if (legend) legend.textContent = `Positive changes move the balance toward ${getName("p2")} owing ${getName("p1")}; negative changes move it the other way.`;
  }

  function renderStartingAmount(result) {
    els.startingAmountWrap.hidden = state.startingDirection === "none";
    const error = result.errors.find(error=>error.field === "startingAmount" || error.field === "startingDirection");
    els.startingValidation.textContent = error ? error.message : "";
    els.startingAmount.setAttribute("aria-invalid",error ? "true" : "false");
    els.startingAmount.setAttribute("aria-describedby","rb-starting-validation");
  }

  function renderTransactions() {
    els.transactionList.innerHTML = state.transactions.map((transaction, index) => transactionTemplate(transaction, index)).join("");
  }

  function transactionTemplate(transaction, index) {
    const id = escapeHtml(transaction.id);
    const typeLabel = getTypeLabel(transaction.type);
    const personLabel = transaction.type === "repayment" ? "Repaid by" : "Paid by";
    const notePlaceholder = transaction.type === "repayment" ? "Paid back part" : "Groceries, Uber, subscription...";
    const sharedFields = transaction.type === "shared" ? splitFieldsTemplate(transaction) : "";

    return `
      <article class="rb-transactionCard" data-transaction-id="${id}">
        <div class="rb-transactionTop">
          <div class="rb-transactionTitle">
            <h4>Transaction ${index + 1}</h4>
            <span class="rb-typePill">${escapeHtml(typeLabel)}</span>
          </div>
          <button type="button" class="rb-removeButton" data-action="remove-row">Remove row</button>
        </div>
        <div class="rb-transactionFields">
          <div class="rb-transactionField">
            <label for="rb-type-${id}">Type</label>
            <select id="rb-type-${id}" class="rb-select" data-field="type">
              <option value="shared"${transaction.type === "shared" ? " selected" : ""}>Shared expense</option>
              <option value="repayment"${transaction.type === "repayment" ? " selected" : ""}>Repayment</option>
              <option value="direct"${transaction.type === "direct" ? " selected" : ""}>Direct expense for the other person</option>
            </select>
          </div>
          <div class="rb-transactionField">
            <label for="rb-date-${id}">Date <span class="sr-only">(optional)</span></label>
            <input id="rb-date-${id}" class="rb-input" type="date" data-field="date" aria-describedby="rb-validation-${id}" value="${escapeHtml(transaction.date)}" />
          </div>
          <div class="rb-transactionField">
            <label for="rb-person-${id}">${escapeHtml(personLabel)}</label>
            <select id="rb-person-${id}" class="rb-select" data-field="person">
              <option value="p1"${transaction.person === "p1" ? " selected" : ""}>${escapeHtml(getName("p1"))}</option>
              <option value="p2"${transaction.person === "p2" ? " selected" : ""}>${escapeHtml(getName("p2"))}</option>
            </select>
          </div>
          <div class="rb-transactionField">
            <label for="rb-amount-${id}">Amount</label>
            <input id="rb-amount-${id}" class="rb-input" type="text" inputmode="decimal" data-field="amount" value="${escapeHtml(transaction.amount)}" aria-describedby="rb-validation-${id}" />
          </div>
          <div class="rb-transactionField">
            <label for="rb-note-${id}">Note <span class="sr-only">(optional)</span></label>
            <input id="rb-note-${id}" class="rb-input" type="text" maxlength="70" data-field="note" value="${escapeHtml(transaction.note)}" placeholder="${escapeHtml(notePlaceholder)}" />
          </div>
        </div>
        ${sharedFields}
        <p class="rb-rowValidation" id="rb-validation-${id}" aria-live="polite"></p>
      </article>
    `;
  }

  function splitFieldsTemplate(transaction) {
    const id = escapeHtml(transaction.id);
    return `
      <div class="rb-splitFields">
        <div class="rb-transactionField">
          <label for="rb-split-${id}">Split</label>
          <select id="rb-split-${id}" class="rb-select" data-field="split">
            <option value="equal"${transaction.split === "equal" ? " selected" : ""}>Split equally</option>
            <option value="custom"${transaction.split === "custom" ? " selected" : ""}>Custom shares</option>
          </select>
        </div>
        <div class="rb-shareGrid"${transaction.split === "custom" ? "" : " hidden"}>
          <div class="rb-transactionField">
            <label for="rb-p1-share-${id}">${escapeHtml(getName("p1"))} share %</label>
            <input id="rb-p1-share-${id}" class="rb-input" type="text" inputmode="decimal" data-field="p1Share" aria-describedby="rb-share-warning-${id}" value="${escapeHtml(transaction.p1Share)}" />
          </div>
          <div class="rb-transactionField">
            <label for="rb-p2-share-${id}">${escapeHtml(getName("p2"))} share %</label>
            <input id="rb-p2-share-${id}" class="rb-input" type="text" inputmode="decimal" data-field="p2Share" aria-describedby="rb-share-warning-${id}" value="${escapeHtml(transaction.p2Share)}" />
          </div>
        </div>
        <p class="rb-shareWarning" id="rb-share-warning-${id}" data-share-warning aria-live="polite"></p>
      </div>
    `;
  }

  function getTypeLabel(type) {
    if (type === "repayment") return "Repayment";
    if (type === "direct") return "Direct expense";
    return "Shared expense";
  }

  function renderTransactionValidation(transaction,result) {
    const row = Array.from(els.transactionList.querySelectorAll("[data-transaction-id]")).find(item=>item.getAttribute("data-transaction-id")===transaction.id);
    if (!row) return;
    const errors = result.errors.filter(error=>error.transactionId===transaction.id);
    row.querySelector(".rb-rowValidation").textContent = errors.filter(error=>error.field!=="shares").map(error=>error.message).join(" ");
    const warning = row.querySelector("[data-share-warning]");
    if (warning) warning.textContent = errors.filter(error=>error.field==="shares").map(error=>error.message).join(" ");
    Array.from(row.querySelectorAll("[data-field]")).forEach(input=>{
      const field = input.getAttribute("data-field");
      input.setAttribute("aria-invalid", errors.some(error=>error.field===field || error.field==="shares" && ["p1Share","p2Share"].includes(field)) ? "true" : "false");
    });
  }

  function renderResults(result) {
    const empty = result.valid && result.rows.length===0;
    els.resultText.textContent = !result.valid ? "Check fields" : empty ? "Add a transaction" : formatBalance(result.balanceCents);
    els.resultSupport.textContent = !result.valid ? result.errors[0].message : empty ? "Enter a shared expense, repayment, direct expense or starting balance." : result.repaymentOnly ? creditNote : result.balanceCents===0 ? "The entries currently balance to zero." : "This is the current balance after the entries below.";
    renderSummaryCards(result);
    renderTimeline(result);
    const text = buildSummaryText(result);
    if (els.copyPreview) els.copyPreview.textContent = text || (!result.valid ? "Check the highlighted fields before copying a summary." : "Add a transaction or starting balance to prepare a summary.");
    if (els.copyButton) {
      els.copyButton.disabled = !result.valid || empty;
      els.copyButton.setAttribute("aria-disabled",els.copyButton.disabled ? "true" : "false");
    }
    if (els.appContinuation) els.appContinuation.hidden = false;
  }

  const creditNote = "These repayments are shown without earlier expenses or a starting balance. The result does not establish whether an earlier debt existed.";

  function renderSummaryCards(result) {
    const currentValue = !result.valid ? "Check fields" : !result.rows.length ? "No entries yet" : result.balanceCents === 0 ? "All settled" : formatMoney(result.balanceCents);
    els.summaryCards.innerHTML = "";
    [
      ["Total shared expenses", result.valid ? formatMoney(result.totalSharedCents) : "Check fields"],
      ["Total repayments", result.valid ? formatMoney(result.totalRepaymentCents) : "Check fields"],
      ["Current balance", currentValue],
      ["Transactions", result.valid ? String(result.validTransactions) : "—"]
    ].forEach(([label, value]) => {
      const card = document.createElement("div");
      card.className = "rb-summaryCard";
      const labelEl = document.createElement("span");
      labelEl.textContent = label;
      const valueEl = document.createElement("strong");
      valueEl.textContent = value;
      card.append(labelEl, valueEl);
      els.summaryCards.appendChild(card);
    });
  }

  function renderTimeline(result) {
    els.timelineRows.innerHTML = "";
    if (result.rows.length === 0) {
      const empty = document.createElement("p");
      empty.className = "rb-emptyTimeline";
      empty.textContent = result.valid ? "Add a transaction or load an example to see the balance after each row." : "Check the highlighted fields before using a balance timeline.";
      els.timelineRows.appendChild(empty);
      return;
    }

    result.rows.forEach((row) => {
      const item = document.createElement("div");
      item.className = "rb-timelineRow";
      item.setAttribute("role", "row");
      item.append(
        timelineCell("Date", row.date),
        timelineCell("What happened", row.what, true),
        timelineCell("Balance change", row.changeText, false, row.changeClass),
        timelineCell("Balance after", row.balanceAfter, true)
      );
      els.timelineRows.appendChild(item);
    });
  }

  function timelineCell(label, text, strong, className) {
    const cell = document.createElement("span");
    cell.className = `rb-timelineCell${className ? ` ${className}` : ""}`;
    cell.setAttribute("role", "cell");
    cell.setAttribute("data-label", label);
    if (strong) {
      const value = document.createElement("strong");
      value.textContent = text;
      cell.appendChild(value);
    } else {
      cell.textContent = text;
    }
    return cell;
  }

  function renderAll() {
    resultRevision += 1;
    resetCopyState();
    const result = calculate();
    renderStartingLabels();
    renderStartingAmount(result);
    state.transactions.forEach(transaction=>renderTransactionValidation(transaction,result));
    renderResults(result);
    const atLimit = state.transactions.length >= MAX_TRANSACTIONS;
    document.querySelectorAll("[data-action='add-shared'], [data-action='add-repayment'], [data-action='add-direct']").forEach(button=>{ button.disabled=atLimit; button.setAttribute("aria-disabled",atLimit ? "true" : "false"); });
    if (els.rowLimitStatus) els.rowLimitStatus.textContent = atLimit ? "This calculator supports up to 40 transactions. Remove a row before adding another." : "";
    return result;
  }

  function snapshot() {
    return JSON.stringify({...state,transactions:state.transactions.map(({id,...transaction})=>transaction)});
  }

  function confirmReplacement() {
    return snapshot()===baselineSnapshot || window.confirm("Replace the entries in this calculator? This cannot be undone.");
  }

  function focusSafely(element) {
    if (!element || !element.isConnected || typeof element.focus!=="function") return;
    try { element.focus({preventScroll:true}); } catch(error) { element.focus(); }
  }

  function focusFirstError(result) {
    const error = result.errors[0];
    if (!error) return;
    if (!error.transactionId) { focusSafely(els.startingAmount); return; }
    const row = Array.from(els.transactionList.querySelectorAll("[data-transaction-id]")).find(item=>item.getAttribute("data-transaction-id")===error.transactionId);
    focusSafely(row && row.querySelector(`[data-field="${error.field==="shares" ? "p1Share" : error.field}"]`));
  }

  function syncSetupInputs() {
    els.currency.value = state.currency;
    els.person1.value = state.person1;
    els.person2.value = state.person2;
    els.startingAmount.value = state.startingAmount;
    document.querySelectorAll('input[name="rb-starting-direction"]').forEach((input) => {
      input.checked = input.value === state.startingDirection;
    });
  }

  function addTransaction(type) {
    if (state.transactions.length >= MAX_TRANSACTIONS) return;
    state.transactions.push(createTransaction(type));
    renderTransactions();
    renderAll();
  }

  function removeTransaction(id) {
    const transaction = state.transactions.find(item=>item.id===id);
    if (transaction && transactionHasUserInput(transaction) && !window.confirm("Remove this transaction? This cannot be undone.")) return;
    state.transactions = state.transactions.filter((transaction) => transaction.id !== id);
    if (state.transactions.length === 0) setStarterRows();
    renderTransactions();
    renderAll();
    focusSafely(document.querySelector("[data-action='add-shared']"));
  }

  function clearAll() {
    if (!confirmReplacement()) return false;
    state.currency = "$";
    state.person1 = "You";
    state.person2 = "Alex";
    state.startingDirection = "none";
    state.startingAmount = "";
    setStarterRows();
    syncSetupInputs();
    renderTransactions();
    renderAll();
    baselineSnapshot = snapshot();
    return true;
  }

  function loadScenario(scenario) {
    if (!confirmReplacement()) return false;
    state.currency = "$";
    state.startingDirection = "none";
    state.startingAmount = "";

    if (scenario === "couple") {
      state.person1 = "Maya";
      state.person2 = "Emma";
      state.transactions = [
        makeScenarioRow("shared", "p1", "64", "Groceries"),
        makeScenarioRow("shared", "p2", "22", "Taxi"),
        makeScenarioRow("shared", "p1", "14", "Subscription"),
        makeScenarioRow("repayment", "p2", "20", "Paid back part")
      ];
    } else if (scenario === "roommate") {
      state.person1 = "You";
      state.person2 = "Sam";
      state.transactions = [
        makeScenarioRow("shared", "p1", "90", "Utilities"),
        makeScenarioRow("shared", "p2", "35", "Household supplies"),
        makeScenarioRow("shared", "p1", "20", "Internet extra"),
        makeScenarioRow("repayment", "p2", "40", "Paid back part")
      ];
    } else {
      state.person1 = "You";
      state.person2 = "Alex";
      state.transactions = [
        makeScenarioRow("shared", "p1", "42", "Groceries"),
        makeScenarioRow("shared", "p2", "18", "Uber"),
        makeScenarioRow("shared", "p1", "12", "Family subscription"),
        makeScenarioRow("repayment", "p2", "10", "Paid back part")
      ];
    }

    syncSetupInputs();
    renderTransactions();
    renderAll();
    baselineSnapshot = snapshot();
    return true;
  }

  function makeScenarioRow(type, person, amount, note) {
    const transaction = createTransaction(type);
    transaction.person = person;
    transaction.amount = amount;
    transaction.note = note;
    return transaction;
  }

  function buildSummaryText(result) {
    if (!result.valid || !result.rows.length) return "";
    const balance = formatBalance(result.balanceCents);
    const lines = [`Current balance: ${balance}.`,"","Based on entries in the order entered:"];
    result.rows.forEach(row=>lines.push(`- ${row.copyLine}`));
    lines.push("",`Remaining balance: ${balance}.`);
    if (result.repaymentOnly) lines.push("",creditNote);
    return lines.join("\n");
  }

  function resetCopyState() {
    window.clearTimeout(copyState.timer);
    if (els.copyButton && copyState.label!==undefined && els.copyButton.textContent !== copyState.label) els.copyButton.textContent = copyState.label;
    if (els.copyStatus) els.copyStatus.textContent="";
  }

  function legacyCopy(text,current) {
    if (!current()) return Promise.resolve(false);
    const previous = document.activeElement;
    const textarea = document.createElement("textarea");
    textarea.value=text; textarea.setAttribute("readonly","");
    textarea.style.position="fixed"; textarea.style.top="-9999px";
    document.body.appendChild(textarea);
    try {
      textarea.focus(); textarea.select();
      if (!document.execCommand("copy")) throw new Error("Copy unavailable");
      return Promise.resolve(true);
    } catch(error) { return Promise.reject(error); }
    finally {
      const ownsFocus = document.activeElement===textarea;
      document.body.removeChild(textarea);
      if (ownsFocus) focusSafely(previous && previous!==document.body && previous!==document.documentElement && previous.isConnected && typeof previous.focus==="function" ? previous : els.copyButton);
    }
  }

  function copyText(text,current) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText==="function") {
      return Promise.resolve().then(()=>current() ? navigator.clipboard.writeText(text) : false).then(value=>value!==false,()=>current() ? legacyCopy(text,current) : false);
    }
    return legacyCopy(text,current);
  }

  function copySummary() {
    const result = calculate();
    if (!result.valid) { setCopyStatus("Check the highlighted fields before copying a summary."); focusFirstError(result); return; }
    const text = buildSummaryText(result);
    if (!text) { setCopyStatus("Add a transaction or starting balance before copying a summary."); return; }
    const operation=++copyOperation, revision=resultRevision;
    if (copyState.label===undefined) copyState.label=els.copyButton.textContent;
    resetCopyState();
    const current=()=>operation===copyOperation && revision===resultRevision;
    function finish(success) {
      if (!current()) return;
      els.copyButton.textContent=success ? "Copied" : copyState.label;
      setCopyStatus(success ? "Summary copied." : "Copy did not work. Select the visible summary and copy it manually.");
      if (success) window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy",{detail:{page:"running_balance_calculator",template_id:"balance_summary",tone:"neutral",category:"running_balance"}}));
      copyState.timer=window.setTimeout(()=>{ if(current()) { els.copyButton.textContent=copyState.label; els.copyStatus.textContent=""; } },2800);
    }
    return copyText(text,current).then(success=>{if(success)finish(true);},()=>finish(false));
  }

  function setCopyStatus(message) {
    els.copyStatus.textContent=message;
  }

  function scrollCalculatorIntoView() {
    const calculator = document.querySelector("#calculator");
    if (!calculator) return;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    calculator.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  function handleSetupInput(event) {
    const target = event.target;
    if (target === els.currency) state.currency = sanitizeCurrency(target.value);
    if (target === els.person1) state.person1 = target.value;
    if (target === els.person2) state.person2 = target.value;
    if (target === els.startingAmount) state.startingAmount = target.value;
    renderTransactions();
    renderAll();
  }

  function handleStartingDirection(event) {
    state.startingDirection = event.target.value;
    renderAll();
  }

  function handleTransactionInput(event) {
    const row = event.target.closest("[data-transaction-id]");
    if (!row) return;
    const transaction = state.transactions.find((item) => item.id === row.getAttribute("data-transaction-id"));
    if (!transaction) return;
    const field = event.target.getAttribute("data-field");
    if (!field) return;

    if (!["type","date","person","amount","note","split","p1Share","p2Share"].includes(field)) return;
    transaction[field] = event.target.value;
    if (field === "amount") transaction.touchedAmount = true;
    if (["p1Share","p2Share"].includes(field)) transaction.touchedShares = true;
    if (field === "date") transaction.dateInvalid = Boolean(event.target.validity && event.target.validity.badInput);

    if (field === "type" || field === "split") {
      const ownedFocus=document.activeElement===event.target;
      renderTransactions();
      if (ownedFocus) {
        const currentRow=Array.from(els.transactionList.querySelectorAll("[data-transaction-id]")).find(item=>item.getAttribute("data-transaction-id")===transaction.id);
        focusSafely(currentRow && currentRow.querySelector(`[data-field="${field}"]`));
      }
    }
    renderAll();
  }

  function bindEvents() {
    els.currency.addEventListener("input", handleSetupInput);
    els.person1.addEventListener("input", handleSetupInput);
    els.person2.addEventListener("input", handleSetupInput);
    els.startingAmount.addEventListener("input", handleSetupInput);
    document.querySelectorAll('input[name="rb-starting-direction"]').forEach((input) => {
      input.addEventListener("change", handleStartingDirection);
    });

    els.transactionList.addEventListener("input", handleTransactionInput);
    els.transactionList.addEventListener("change", handleTransactionInput);

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.getAttribute("data-action");
      const row = button.closest("[data-transaction-id]");
      const shouldScrollToCalculator = button.hasAttribute("data-scroll-to-calculator");

      if (action === "add-shared") addTransaction("shared");
      if (action === "add-repayment") addTransaction("repayment");
      if (action === "add-direct") addTransaction("direct");
      if (action === "remove-row" && row) removeTransaction(row.getAttribute("data-transaction-id"));
      if (action === "clear-all" && !clearAll()) return;
      if (action === "load-example" && !loadScenario("default")) return;
      if (action === "load-couple" && !loadScenario("couple")) return;
      if (action === "load-roommate" && !loadScenario("roommate")) return;
      if (action === "copy-summary") copySummary();
      if (shouldScrollToCalculator) scrollCalculatorIntoView();
    });
  }



  function init() {
    const root = document.querySelector(".rb-calculator");
    if (!root) return;

    els.currency = document.querySelector("#rb-currency");
    els.person1 = document.querySelector("#rb-person-1");
    els.person2 = document.querySelector("#rb-person-2");
    els.startingAmount = document.querySelector("#rb-starting-amount");
    els.startingAmountWrap = document.querySelector("[data-starting-amount-wrap]");
    els.startingValidation = document.querySelector("#rb-starting-validation");
    els.transactionList = document.querySelector("[data-transaction-list]");
    els.resultText = document.querySelector("[data-result-text]");
    els.resultSupport = document.querySelector("[data-result-support]");
    els.summaryCards = document.querySelector("[data-summary-cards]");
    els.timelineRows = document.querySelector("[data-timeline-rows]");
    els.copyStatus = document.querySelector("[data-copy-status]");
    els.copyPreview = document.querySelector("[data-copy-preview]");
    els.copyButton = document.querySelector("[data-action='copy-summary']");
    els.rowLimitStatus = document.querySelector("[data-row-limit-status]");
    els.appContinuation = document.querySelector("[data-app-continuation]");

    setStarterRows();
    syncSetupInputs();
    renderTransactions();
    bindEvents();
    renderAll();
    baselineSnapshot = snapshot();

  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
