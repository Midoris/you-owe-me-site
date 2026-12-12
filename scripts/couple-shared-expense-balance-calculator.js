(function () {
  "use strict";

  const MAX_EXPENSES = 40;
  const MAX_TRANSFERS = 20;
  const MAX_CENTS = BigInt(Number.MAX_SAFE_INTEGER);
  const moneyError = "Use an amount with at most two decimal places, up to 90,071,992,547,409.91.";

  const CATEGORIES = [
    { id: "rent", label: "Rent / mortgage" },
    { id: "utilities", label: "Utilities" },
    { id: "groceries", label: "Groceries" },
    { id: "subscriptions", label: "Subscriptions" },
    { id: "travel", label: "Travel" },
    { id: "household", label: "Household" },
    { id: "pets", label: "Pets" },
    { id: "other", label: "Other" }
  ];

  const state = {
    currency: "$",
    partner1: "",
    partner2: "",
    startingDirection: "none",
    startingAmount: "",
    method: "equal",
    customP1: "60",
    customP2: "40",
    incomeP1: "",
    incomeP2: "",
    summaryTone: "neutral",
    categoryRules: {},
    expenses: [],
    transfers: []
  };

  const els = {};
  let baselineSnapshot = "";
  let loadedExample = "";
  let exampleEdited = false;
  let outputRevision = 0;
  let copyOperation = 0;
  const copyState = {};

  function makeId(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function createExpense(values) {
    const data = values || {};
    return {
      id: makeId("cb-expense"),
      date: data.date || "",
      description: data.description || "",
      category: data.category || "groceries",
      amount: data.amount || "",
      paidBy: data.paidBy || "p1",
      included: data.included || "both",
      overrideMode: data.overrideMode || "default",
      overrideP1: data.overrideP1 || "50",
      overrideP2: data.overrideP2 ?? "50",
      touchedAmount: false, touchedSplit: false, dateInvalid: false
    };
  }

  function createTransfer(values) {
    const data = values || {};
    return {
      id: makeId("cb-transfer"),
      date: data.date || "",
      amount: data.amount || "",
      from: data.from || "p2",
      to: data.to || "p1",
      note: data.note || "",
      touchedAmount: false, dateInvalid: false
    };
  }

  function makeCategoryRule(values) {
    const data = values || {};
    return {
      mode: data.mode || "equal",
      p1: data.p1 || "50",
      p2: data.p2 || "50"
    };
  }

  function ensureCategoryRules() {
    CATEGORIES.forEach((category) => {
      if (!state.categoryRules[category.id]) state.categoryRules[category.id] = makeCategoryRule();
    });
  }

  function sanitizeCurrency(value) {
    const trimmed = String(value || "").trim().slice(0, 6);
    return trimmed || "$";
  }

  function cleanName(value, fallback) {
    const trimmed = String(value || "").trim();
    return trimmed || fallback;
  }

  function getName(key) {
    return key === "p1" ? cleanName(state.partner1, "Partner 1") : cleanName(state.partner2, "Partner 2");
  }

  function subjectName(key) {
    return getName(key);
  }

  function sentenceSubjectName(key) {
    const name = getName(key);
    return name.toLowerCase() === "you" ? "you" : name;
  }

  function objectName(key) {
    const name = getName(key);
    return name.toLowerCase() === "you" ? "you" : name;
  }

  function possessiveName(key) {
    const name = getName(key);
    if (name.toLowerCase() === "you") return "Your";
    return name.endsWith("s") ? `${name}'` : `${name}'s`;
  }

  function coversAllLabel(key) {
    return `${getName(key)} ${getName(key).toLowerCase()==="you" ? "cover" : "covers"} all`;
  }

  function shareReference(key) {
    return getName(key).toLowerCase() === "you" ? "your share" : "their share";
  }

  function parseAmountToCents(value) {
    let text = String(value ?? "").trim();
    if (!text) return null;
    if (text.includes(",") && !/^\d{1,3}(?:,\d{3})+(?:\.\d{1,2})?$/.test(text)) return NaN;
    text = text.replace(/,/g, "");
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    const [whole,fraction=""] = text.split(".");
    const cents = BigInt(whole || "0")*100n + BigInt(fraction.padEnd(2,"0"));
    return cents<=MAX_CENTS ? Number(cents) : NaN;
  }

  function parsePercent(value) {
    const text = String(value ?? "").trim();
    if (!text) return null;
    if (!/^(?:\d+|\d*\.\d{1,2})$/.test(text)) return NaN;
    const [whole,fraction=""] = text.split(".");
    const bps=BigInt(whole || "0")*100n + BigInt(fraction.padEnd(2,"0"));
    return bps<=10000n ? Number(bps) : NaN;
  }

  function validPercentPair(p1,p2) {
    return Number.isInteger(p1) && Number.isInteger(p2) && p1+p2===10000;
  }

  function formatMoney(cents) {
    if (!Number.isSafeInteger(cents)) return "";
    const symbol=sanitizeCurrency(state.currency), value=BigInt(Math.abs(cents));
    return `${symbol}${symbol.length>1 ? " " : ""}${value/100n}.${String(value%100n).padStart(2,"0")}`;
  }

  function formatPercent(value) {
    return Number(value).toFixed(2).replace(/\.?0+$/,"");
  }

  function validCalendarDate(value) {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year,month,day]=value.split("-").map(Number), date=new Date(Date.UTC(year,month-1,day));
    return year>=100 && year<=9999 && date.getUTCFullYear()===year && date.getUTCMonth()===month-1 && date.getUTCDate()===day;
  }

  function halfUp(numerator,denominator) {
    return (2n*numerator+denominator)/(2n*denominator);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function getCategoryLabel(id) {
    const category = CATEGORIES.find((item) => item.id === id);
    return category ? category.label : "Other";
  }

  function getStartingBalanceCents() {
    if (state.startingDirection==="none" || state.method==="paid-only") return 0;
    const amount=parseAmountToCents(state.startingAmount);
    return state.startingDirection==="p1-covered" ? amount : -amount;
  }

  function getPercentSplit(p1Value,p2Value,label) {
    const a=parsePercent(p1Value), b=parsePercent(p2Value);
    if (!validPercentPair(a,b)) return {valid:false,message:"Use percentages from 0 to 100 with at most two decimal places, adding up to exactly 100%."};
    return {valid:true,p1:a/100,p2:b/100,numerator:BigInt(a),denominator:10000n,label:label || `${formatPercent(a/100)} / ${formatPercent(b/100)}`};
  }

  function getIncomeSplit() {
    const a=parseAmountToCents(state.incomeP1), b=parseAmountToCents(state.incomeP2);
    if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a<0 || b<0) return {valid:false,message:`Enter both incomes as zero or positive amounts. ${moneyError}`};
    const total=BigInt(a)+BigInt(b);
    if (total===0n) return {valid:false,message:"Combined income must be greater than zero for an income-proportional split."};
    if (total>MAX_CENTS) return {valid:false,message:"Combined income exceeds the supported limit of 90,071,992,547,409.91."};
    const p1bps=Number(halfUp(BigInt(a)*10000n,total));
    return {valid:true,p1:p1bps/100,p2:(10000-p1bps)/100,numerator:BigInt(a),denominator:total,label:`approximately ${formatPercent(p1bps/100)} / ${formatPercent((10000-p1bps)/100)} income-proportional`};
  }

  function fixedSplit(p1,label) {
    return {valid:true,p1,p2:100-p1,numerator:BigInt(p1),denominator:100n,label};
  }

  function getDefaultSplitForExpense(expense) {
    if (expense.included==="p1") return fixedSplit(100,coversAllLabel("p1"));
    if (expense.included==="p2") return fixedSplit(0,coversAllLabel("p2"));
    if (expense.included!=="both") return {valid:false,field:"included",message:"Choose both partners or the partner included in this expense."};
    if (expense.overrideMode==="equal") return fixedSplit(50,"50/50 override");
    if (expense.overrideMode==="custom") return {...getPercentSplit(expense.overrideP1,expense.overrideP2,"custom override"),field:"override"};
    if (expense.overrideMode==="p1") return fixedSplit(100,coversAllLabel("p1"));
    if (expense.overrideMode==="p2") return fixedSplit(0,coversAllLabel("p2"));
    if (expense.overrideMode!=="default") return {valid:false,field:"overrideMode",message:"Choose a supported split override."};
    if (state.method==="custom") {
      const split=getPercentSplit(state.customP1,state.customP2);
      return {...split,field:"custom",label:split.valid ? `${formatPercent(split.p1)} / ${formatPercent(split.p2)} custom` : ""};
    }
    if (state.method==="income") return {...getIncomeSplit(),field:"income"};
    if (state.method==="category") {
      const rule=state.categoryRules[expense.category];
      if (!rule || !["equal","custom"].includes(rule.mode)) return {valid:false,field:"categoryRule",categoryId:expense.category,message:"Choose a supported category rule."};
      if (rule.mode==="custom") {
        const split=getPercentSplit(rule.p1,rule.p2);
        return {...split,field:"categoryRule",categoryId:expense.category,label:split.valid ? `${formatPercent(split.p1)} / ${formatPercent(split.p2)} ${getCategoryLabel(expense.category)}` : ""};
      }
      return fixedSplit(50,`50/50 ${getCategoryLabel(expense.category)}`);
    }
    return fixedSplit(50,"50/50");
  }

  function calculateExpenseShare(amountCents,split) {
    const p1Share=Number(halfUp(BigInt(amountCents)*split.numerator,split.denominator));
    return {p1Share,p2Share:amountCents-p1Share};
  }

  function transferEffectForP1(transfer) {
    const amount=parseAmountToCents(transfer.amount);
    return transfer.from==="p1" ? amount : -amount;
  }

  function expenseHasInput(expense) {
    return Boolean(String(expense.amount || "").trim() || String(expense.description || "").trim() || expense.date || expense.touchedAmount || expense.touchedSplit || expense.dateInvalid);
  }

  function transferHasInput(transfer) {
    return Boolean(String(transfer.amount || "").trim() || String(transfer.note || "").trim() || transfer.date || transfer.touchedAmount || transfer.dateInvalid);
  }

  function getExpenseErrors(expense) {
    const errors=[];
    if (!["p1","p2"].includes(expense.paidBy)) errors.push({field:"paidBy",message:"Choose who paid this expense."});
    if (!CATEGORIES.some(category=>category.id===expense.category)) errors.push({field:"category",message:"Choose a supported expense category."});
    if (!expenseHasInput(expense)) return errors;
    const amount=parseAmountToCents(expense.amount);
    if (!Number.isSafeInteger(amount) || amount<=0) errors.push({field:"amount",message:`Enter an amount greater than zero. ${moneyError}`});
    if (expense.dateInvalid || !validCalendarDate(expense.date)) errors.push({field:"date",message:"Use a valid date in YYYY-MM-DD format, from year 0100 through 9999."});
    if (state.method!=="paid-only") {
      const split=getDefaultSplitForExpense(expense);
      if (!split.valid) errors.push({field:split.field || "method",categoryId:split.categoryId,message:split.message});
    }
    return errors;
  }

  function getTransferErrors(transfer) {
    if (state.method==="paid-only") return [];
    const errors=[];
    if (!["p1","p2"].includes(transfer.from) || !["p1","p2"].includes(transfer.to) || transfer.from===transfer.to) errors.push({field:"to",message:"A transfer needs two different partners."});
    if (!transferHasInput(transfer)) return errors;
    const amount=parseAmountToCents(transfer.amount);
    if (!Number.isSafeInteger(amount) || amount<=0) errors.push({field:"amount",message:`Enter an amount greater than zero. ${moneyError}`});
    if (transfer.dateInvalid || !validCalendarDate(transfer.date)) errors.push({field:"date",message:"Use a valid date in YYYY-MM-DD format, from year 0100 through 9999."});
    return errors;
  }

  function getExpenseValidation(expense) { return getExpenseErrors(expense).map(error=>error.message).join(" "); }
  function getTransferValidation(transfer) { return getTransferErrors(transfer).map(error=>error.message).join(" "); }

  function ruleUsage() {
    const uses=state.expenses.filter(expense=>expenseHasInput(expense) && expense.included==="both" && expense.overrideMode==="default");
    return {custom:state.method==="custom" && uses.length>0,income:state.method==="income" && uses.length>0,categories:new Set(state.method==="category" ? uses.map(expense=>expense.category) : [])};
  }

  function calculate() {
    const errors=[];
    if (getName("p1").toLowerCase()===getName("p2").toLowerCase()) errors.push({field:"partner2",message:"Use different names or labels so the direction is clear."});
    if (!["equal","custom","income","category","paid-only"].includes(state.method)) errors.push({field:"method",message:"Choose a supported comparison method."});
    if (!["neutral","warm","simple"].includes(state.summaryTone)) errors.push({field:"tone",message:"Choose a supported summary tone."});
    let opening=0n;
    const allocated=state.method!=="paid-only";
    if (allocated && state.startingDirection!=="none") {
      const value=parseAmountToCents(state.startingAmount);
      if (!["p1-covered","p2-covered"].includes(state.startingDirection) || !Number.isSafeInteger(value) || value<=0) errors.push({field:"startingAmount",message:`Enter a positive starting balance. ${moneyError}`});
      else opening=BigInt(state.startingDirection==="p1-covered" ? value : -value);
    }
    const paid={p1:0n,p2:0n},fair={p1:0n,p2:0n},categorySummary={};
    CATEGORIES.forEach(category=>{categorySummary[category.id]={label:category.label,total:0n,paidP1:0n,paidP2:0n,splitLabels:new Set()};});
    let totalExpenses=0n,validExpenses=0,balance=opening,transferTotal=0n,transferEffect=0n,validTransfers=0;
    function bounded(values,error) { if(values.some(value=>value>MAX_CENTS || value< -MAX_CENTS)) {errors.push({...error,message:"The combined amounts exceed the supported limit of 90,071,992,547,409.91."});return false;} return true; }
    if (state.expenses.length>MAX_EXPENSES || state.transfers.length>MAX_TRANSFERS) errors.push({field:"limits",message:"This calculator supports up to 40 expenses and 20 transfers."});
    state.expenses.forEach(expense=>{
      const rowErrors=getExpenseErrors(expense);
      errors.push(...rowErrors.map(error=>({...error,expenseId:expense.id})));
      if (rowErrors.length || !expenseHasInput(expense)) return;
      const amount=parseAmountToCents(expense.amount), a=BigInt(amount), category=categorySummary[expense.category];
      validExpenses+=1;totalExpenses+=a;paid[expense.paidBy]+=a;category.total+=a;category[expense.paidBy==="p1"?"paidP1":"paidP2"]+=a;
      if (allocated) {
        const split=getDefaultSplitForExpense(expense), shares=calculateExpenseShare(amount,split);
        fair.p1+=BigInt(shares.p1Share);fair.p2+=BigInt(shares.p2Share);category.splitLabels.add(split.label);
        balance+= (expense.paidBy==="p1" ? a : 0n)-BigInt(shares.p1Share);
      } else balance=paid.p1-paid.p2;
      bounded([totalExpenses,paid.p1,paid.p2,fair.p1,fair.p2,balance,category.total,category.paidP1,category.paidP2],{field:"amount",expenseId:expense.id});
    });
    if (allocated) state.transfers.forEach(transfer=>{
      const rowErrors=getTransferErrors(transfer);errors.push(...rowErrors.map(error=>({...error,transferId:transfer.id})));
      if (rowErrors.length || !transferHasInput(transfer)) return;
      const a=BigInt(parseAmountToCents(transfer.amount)), effect=BigInt(transferEffectForP1(transfer));
      validTransfers+=1;transferTotal+=a;transferEffect+=effect;balance+=effect;
      bounded([transferTotal,transferEffect,balance],{field:"amount",transferId:transfer.id});
    });
    const valid=errors.length===0, number=value=>valid ? Number(value) : null;
    Object.values(categorySummary).forEach(category=>{category.total=number(category.total);category.paidP1=number(category.paidP1);category.paidP2=number(category.paidP2);});
    return {valid,errors,hasData:valid && (validExpenses>0 || allocated && (opening!==0n || validTransfers>0)),
      totalExpenses:number(totalExpenses),validExpenses,paidP1:number(paid.p1),paidP2:number(paid.p2),fairP1:number(fair.p1),fairP2:number(fair.p2),startingBalance:number(opening),transferTotal:number(transferTotal),validTransfers,transferEffect:number(transferEffect),balanceP1:number(balance),activeSplit:getActiveSplitLabel(),categorySummary,
      transferOnly:allocated && opening===0n && validExpenses===0 && validTransfers>0};
  }

  function getActiveSplitLabel() {
    if (state.method === "custom") return "custom percentage";
    if (state.method === "income") return "income-proportional";
    if (state.method === "category") return "category-based";
    if (state.method === "paid-only") return "paid totals";
    return "50/50";
  }

  function getSuggestedSplitText() {
    const usage=ruleUsage();
    if (state.method==="income") {
      const split=getIncomeSplit();
      return split.valid && usage.income ? `Approximate income split: ${getName("p1")} ${formatPercent(split.p1)}% / ${getName("p2")} ${formatPercent(split.p2)}%. Calculations use the exact income ratio.` : "";
    }
    if (state.method==="custom") {
      const split=getPercentSplit(state.customP1,state.customP2);
      return split.valid && usage.custom ? `${getName("p1")} ${formatPercent(split.p1)}% / ${getName("p2")} ${formatPercent(split.p2)}%` : "";
    }
    return "";
  }

  function renderMethodPanels() {
    const splitSummary=document.querySelector("[data-split-summary]");
    if(splitSummary){let split=getSuggestedSplitText();if(state.method==="custom" && !split && getPercentSplit(state.customP1,state.customP2).valid)split=`${getName("p1")} ${state.customP1}% / ${getName("p2")} ${state.customP2}%`;splitSummary.textContent="Split: "+getActiveSplitLabel()+(split ? " · "+split : "")+" · Change";}

    document.querySelectorAll("[data-method-panel]").forEach(panel=>{panel.hidden=panel.getAttribute("data-method-panel")!==state.method;});
    const usage=ruleUsage(),custom=getPercentSplit(state.customP1,state.customP2),income=getIncomeSplit();
    els.customValidation.textContent=state.method==="custom" ? !usage.custom ? "This default is not used by the current expense rows." : custom.valid ? "" : custom.message : "";
    els.incomeValidation.textContent=state.method==="income" ? !usage.income ? "Income values are not used by the current expense rows." : income.valid ? "" : income.message : "";
    els.incomeSuggestion.textContent=state.method==="income" && usage.income && income.valid ? getSuggestedSplitText() : "";
    const notice=document.querySelector("[data-method-notice]");
    if (notice) {notice.hidden=state.method!=="paid-only";notice.textContent=state.method==="paid-only" ? paidOnlyNote : "";}
  }

  function renderStartingLabels() {
    ["p1","p2"].forEach((key,index)=>{const number=index+1;const share=document.querySelector(`[for="cb-custom-p${number}"]`),income=document.querySelector(`[for="cb-income-p${number}"]`);if(share)share.textContent=possessiveName(key)+" share %";if(income)income.textContent=possessiveName(key)+" monthly income";});
    const p1Label=document.querySelector('[data-starting-label="p1-covered"]'),p2Label=document.querySelector('[data-starting-label="p2-covered"]');
    if (p1Label) p1Label.textContent=`${getName("p1")} ${getName("p1").toLowerCase()==="you" ? "have" : "has"} an existing credit`;
    if (p2Label) p2Label.textContent=`${getName("p2")} ${getName("p2").toLowerCase()==="you" ? "have" : "has"} an existing credit`;
  }

  function renderStartingAmount(result) {
    els.startingAmountWrap.hidden=state.startingDirection==="none";
    const error=result.errors.find(error=>error.field==="startingAmount");
    els.startingValidation.textContent=state.method==="paid-only" && state.startingDirection!=="none" ? "Not included in paid totals. Your entry is kept for the other methods." : error ? error.message : "";
  }

  function renderCategoryRules() {
    ensureCategoryRules();
    els.categoryRules.innerHTML = CATEGORIES.map((category) => {
      const rule = state.categoryRules[category.id];
      const customHidden = rule.mode === "custom" ? "" : " hidden";
      const split = getPercentSplit(rule.p1, rule.p2);
      const used=ruleUsage().categories.has(category.id);
      const warning=rule.mode==="custom" ? used && !split.valid ? split.message : !used ? "Not used by the current expense rows." : "" : "";
      return `
        <div class="cb-categoryRule" data-category-id="${escapeHtml(category.id)}">
          <div class="cb-categoryName">${escapeHtml(category.label)}</div>
          <div class="cb-rowField">
            <label for="cb-category-mode-${escapeHtml(category.id)}">Split rule</label>
            <select id="cb-category-mode-${escapeHtml(category.id)}" class="cb-select" data-category-field="mode">
              <option value="equal"${rule.mode === "equal" ? " selected" : ""}>50/50</option>
              <option value="custom"${rule.mode === "custom" ? " selected" : ""}>Custom percentage</option>
            </select>
          </div>
          <div class="cb-rowField"${customHidden}>
            <label for="cb-category-p1-${escapeHtml(category.id)}">${escapeHtml(getName("p1"))} %</label>
            <input id="cb-category-p1-${escapeHtml(category.id)}" class="cb-input" type="text" inputmode="decimal" data-category-field="p1" aria-describedby="cb-category-validation-${escapeHtml(category.id)}" value="${escapeHtml(rule.p1)}" />
          </div>
          <div class="cb-rowField"${customHidden}>
            <label for="cb-category-p2-${escapeHtml(category.id)}">${escapeHtml(getName("p2"))} %</label>
            <input id="cb-category-p2-${escapeHtml(category.id)}" class="cb-input" type="text" inputmode="decimal" data-category-field="p2" aria-describedby="cb-category-validation-${escapeHtml(category.id)}" value="${escapeHtml(rule.p2)}" />
            <p class="cb-validation" id="cb-category-validation-${escapeHtml(category.id)}" aria-live="polite">${escapeHtml(warning)}</p>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderExpenses() {
    if (state.expenses.length === 0) {
      els.expenseList.innerHTML = '<p class="cb-emptyState">Add at least one shared expense to see the balance.</p>';
      return;
    }
    els.expenseList.innerHTML = state.expenses.map((expense, index) => expenseTemplate(expense, index)).join("");
  }

  function expenseTemplate(expense, index) {
    const id = escapeHtml(expense.id);
    const overrideOpen = expense.overrideMode !== "default" ? " open" : "";
    const overrideCustomHidden = expense.overrideMode === "custom" ? "" : " hidden";
    const validation = getExpenseValidation(expense);
    const categoryOptions = CATEGORIES.map((category) => (
      `<option value="${escapeHtml(category.id)}"${expense.category === category.id ? " selected" : ""}>${escapeHtml(category.label)}</option>`
    )).join("");

    return `
      <article class="cb-rowCard" data-expense-id="${id}">
        <div class="cb-rowTop">
          <div class="cb-rowTitle">
            <h4>Expense ${index + 1}</h4>
            <span class="cb-typePill">${escapeHtml(getCategoryLabel(expense.category))}</span>
          </div>
          <button type="button" class="cb-removeButton" data-action="remove-expense">Remove</button>
        </div>
        <div class="cb-expenseFields">
          <div class="cb-rowField">
            <label for="cb-expense-amount-${id}">Amount</label>
            <input id="cb-expense-amount-${id}" class="cb-input" type="text" inputmode="decimal" data-field="amount" placeholder="12.50" value="${escapeHtml(expense.amount)}" aria-describedby="cb-expense-validation-${id}" />
          </div>
          <div class="cb-rowField">
            <label for="cb-expense-paid-${id}">Paid by</label>
            <select id="cb-expense-paid-${id}" class="cb-select" data-field="paidBy">
              <option value="p1"${expense.paidBy === "p1" ? " selected" : ""}>${escapeHtml(getName("p1"))}</option>
              <option value="p2"${expense.paidBy === "p2" ? " selected" : ""}>${escapeHtml(getName("p2"))}</option>
            </select>
          </div>
          <div class="cb-rowField">
            <label for="cb-expense-date-${id}">Date <span class="sr-only">(optional)</span></label>
            <input id="cb-expense-date-${id}" class="cb-input" type="date" data-field="date" aria-describedby="cb-expense-validation-${id}" value="${escapeHtml(expense.date)}" />
          </div>
          <div class="cb-rowField">
            <label for="cb-expense-description-${id}">Description</label>
            <input id="cb-expense-description-${id}" class="cb-input" type="text" maxlength="80" data-field="description" value="${escapeHtml(expense.description)}" placeholder="Groceries, rent, utilities, dinner..." />
          </div>
          <div class="cb-rowField">
            <label for="cb-expense-category-${id}">Category</label>
            <select id="cb-expense-category-${id}" class="cb-select" data-field="category">${categoryOptions}</select>
          </div>
        </div>
        <div class="cb-expenseMetaFields">
          <div class="cb-rowField">
            <label for="cb-expense-included-${id}">Included</label>
            <select id="cb-expense-included-${id}" class="cb-select" data-field="included">
              <option value="both"${expense.included === "both" ? " selected" : ""}>Both partners</option>
              <option value="p1"${expense.included === "p1" ? " selected" : ""}>Only ${escapeHtml(getName("p1"))}</option>
              <option value="p2"${expense.included === "p2" ? " selected" : ""}>Only ${escapeHtml(getName("p2"))}</option>
            </select>
          </div>
        </div>
        <details class="cb-rowDetails"${overrideOpen}>
          <summary>Use a different split for this expense</summary>
          <div class="cb-overrideFields">
            <div class="cb-rowField">
              <label for="cb-expense-override-${id}">Split override</label>
              <select id="cb-expense-override-${id}" class="cb-select" data-field="overrideMode">
                <option value="default"${expense.overrideMode === "default" ? " selected" : ""}>Use selected split method</option>
                <option value="equal"${expense.overrideMode === "equal" ? " selected" : ""}>50/50</option>
                <option value="custom"${expense.overrideMode === "custom" ? " selected" : ""}>Custom percentage</option>
                <option value="p1"${expense.overrideMode === "p1" ? " selected" : ""}>${escapeHtml(coversAllLabel("p1"))}</option>
                <option value="p2"${expense.overrideMode === "p2" ? " selected" : ""}>${escapeHtml(coversAllLabel("p2"))}</option>
              </select>
            </div>
            <div class="cb-rowField"${overrideCustomHidden}>
              <label for="cb-expense-override-p1-${id}">${escapeHtml(getName("p1"))} %</label>
              <input id="cb-expense-override-p1-${id}" class="cb-input" type="text" inputmode="decimal" data-field="overrideP1" aria-describedby="cb-expense-validation-${id}" value="${escapeHtml(expense.overrideP1)}" />
            </div>
            <div class="cb-rowField"${overrideCustomHidden}>
              <label for="cb-expense-override-p2-${id}">${escapeHtml(getName("p2"))} %</label>
              <input id="cb-expense-override-p2-${id}" class="cb-input" type="text" inputmode="decimal" data-field="overrideP2" aria-describedby="cb-expense-validation-${id}" value="${escapeHtml(expense.overrideP2)}" />
            </div>
          </div>
        </details>
        <p class="cb-rowValidation" id="cb-expense-validation-${id}" aria-live="polite">${escapeHtml(validation)}</p>
      </article>
    `;
  }

  function renderTransfers() {
    if (state.transfers.length === 0) {
      els.transferList.innerHTML = '<p class="cb-emptyState">Transfers are optional. Add one if a partner already sent money to even things out.</p>';
      return;
    }
    els.transferList.innerHTML = state.transfers.map((transfer, index) => transferTemplate(transfer, index)).join("");
  }

  function transferTemplate(transfer, index) {
    const id = escapeHtml(transfer.id);
    const validation = getTransferValidation(transfer);
    return `
      <article class="cb-rowCard" data-transfer-id="${id}">
        <div class="cb-rowTop">
          <div class="cb-rowTitle">
            <h4>Transfer ${index + 1}</h4>
            <span class="cb-typePill">Optional</span>
          </div>
          <button type="button" class="cb-removeButton" data-action="remove-transfer">Remove</button>
        </div>
        <div class="cb-transferFields">
          <div class="cb-rowField">
            <label for="cb-transfer-date-${id}">Date <span class="sr-only">(optional)</span></label>
            <input id="cb-transfer-date-${id}" class="cb-input" type="date" data-transfer-field="date" aria-describedby="cb-transfer-validation-${id}" value="${escapeHtml(transfer.date)}" />
          </div>
          <div class="cb-rowField">
            <label for="cb-transfer-amount-${id}">Amount</label>
            <input id="cb-transfer-amount-${id}" class="cb-input" type="text" inputmode="decimal" data-transfer-field="amount" value="${escapeHtml(transfer.amount)}" aria-describedby="cb-transfer-validation-${id}" />
          </div>
          <div class="cb-rowField">
            <label for="cb-transfer-from-${id}">Sent by</label>
            <select id="cb-transfer-from-${id}" class="cb-select" data-transfer-field="from">
              <option value="p1"${transfer.from === "p1" ? " selected" : ""}>${escapeHtml(getName("p1"))}</option>
              <option value="p2"${transfer.from === "p2" ? " selected" : ""}>${escapeHtml(getName("p2"))}</option>
            </select>
          </div>
          <div class="cb-rowField">
            <label for="cb-transfer-to-${id}">Sent to</label>
            <select id="cb-transfer-to-${id}" class="cb-select" data-transfer-field="to">
              <option value="p1"${transfer.to === "p1" ? " selected" : ""}>${escapeHtml(getName("p1"))}</option>
              <option value="p2"${transfer.to === "p2" ? " selected" : ""}>${escapeHtml(getName("p2"))}</option>
            </select>
          </div>
          <div class="cb-rowField">
            <label for="cb-transfer-note-${id}">Note <span class="sr-only">(optional)</span></label>
            <input id="cb-transfer-note-${id}" class="cb-input" type="text" maxlength="80" data-transfer-field="note" value="${escapeHtml(transfer.note)}" placeholder="After groceries and utilities" />
          </div>
        </div>
        <p class="cb-rowValidation" id="cb-transfer-validation-${id}" aria-live="polite">${escapeHtml(validation)}</p>
      </article>
    `;
  }

  const paidOnlyNote="Starting balance and transfers are not included in these paid totals. This comparison does not decide an amount owed.";
  const transferOnlyNote="These transfers are shown without earlier expenses or a starting balance. The result does not establish whether an earlier debt existed.";

  function errorControls(error) {
    if(error.field==="partner2") return [els.partner2];
    if(error.field==="startingAmount") return [els.startingAmount];
    if(error.field==="custom") return [els.customP1,els.customP2];
    if(error.field==="income") return [els.incomeP1,els.incomeP2];
    if(error.field==="categoryRule") {
      const row=els.categoryRules.querySelector(`[data-category-id="${error.categoryId}"]`);
      return row ? Array.from(row.querySelectorAll("[data-category-field='p1'], [data-category-field='p2']")) : [];
    }
    if(error.expenseId) {
      const row=els.expenseList.querySelector(`[data-expense-id="${error.expenseId}"]`);
      if (!row) return [];
      return error.field==="override" ? Array.from(row.querySelectorAll("[data-field='overrideP1'], [data-field='overrideP2']")) : [row.querySelector(`[data-field="${error.field}"]`)];
    }
    if(error.transferId) {
      const row=els.transferList.querySelector(`[data-transfer-id="${error.transferId}"]`);
      return row ? [row.querySelector(`[data-transfer-field="${error.field}"]`)] : [];
    }
    return [document.querySelector(error.field==="tone" ? "input[name='cb-summary-tone']" : "input[name='cb-method']")];
  }

  function renderRowValidations(result) {
    document.querySelectorAll(".cb-calculator input, .cb-calculator select").forEach(input=>input.setAttribute("aria-invalid","false"));
    state.expenses.forEach(expense=>{
      const row=els.expenseList.querySelector(`[data-expense-id="${expense.id}"]`);
      if(row) row.querySelector(".cb-rowValidation").textContent=result.errors.filter(error=>error.expenseId===expense.id).map(error=>error.message).join(" ");
    });
    state.transfers.forEach(transfer=>{
      const row=els.transferList.querySelector(`[data-transfer-id="${transfer.id}"]`);
      if(row) row.querySelector(".cb-rowValidation").textContent=state.method==="paid-only" ? "Not included in paid totals. This entry is kept for the other methods." : result.errors.filter(error=>error.transferId===transfer.id).map(error=>error.message).join(" ");
    });
    const usage=ruleUsage();
    CATEGORIES.forEach(category=>{
      const rule=state.categoryRules[category.id],row=els.categoryRules.querySelector(`[data-category-id="${category.id}"]`);
      if(!row)return;
      const split=getPercentSplit(rule.p1,rule.p2),warning=row.querySelector(".cb-validation");
      if(warning)warning.textContent=rule.mode==="custom" ? usage.categories.has(category.id) && !split.valid ? split.message : !usage.categories.has(category.id) ? "Not used by the current expense rows." : "" : "";
    });
    const nameError=result.errors.find(error=>error.field==="partner2");
    if(els.nameValidation) els.nameValidation.textContent=nameError ? nameError.message : "";
    if(!els.customValidation.id) els.customValidation.id="cb-custom-validation";
    if(!els.incomeValidation.id) els.incomeValidation.id="cb-income-validation";
    [els.customP1,els.customP2].forEach(input=>input.setAttribute("aria-describedby",els.customValidation.id));
    [els.incomeP1,els.incomeP2].forEach(input=>input.setAttribute("aria-describedby",els.incomeValidation.id));
    els.startingAmount.setAttribute("aria-describedby","cb-starting-validation");
    if(els.nameValidation) els.partner2.setAttribute("aria-describedby",els.nameValidation.id);
    result.errors.forEach(error=>errorControls(error).forEach(input=>{if(input){input.setAttribute("aria-invalid","true");openControlDetails(input);}}));
  }

  function renderResultCard(result) {
    if(!result.valid) {els.resultTitle.textContent="Check fields";els.resultSubtext.textContent=result.errors[0].message;return;}
    if(!result.hasData) {els.resultTitle.textContent=state.method==="paid-only" ? "Add a shared expense to compare paid totals" : "Add an expense, starting balance or transfer";els.resultSubtext.textContent=state.method==="paid-only" ? paidOnlyNote : "Enter the amounts and rules you want to check.";return;}
    if(state.method==="paid-only") {
      const partner=result.balanceP1>0 ? "p1" : "p2";
      els.resultTitle.textContent=result.balanceP1===0 ? "Both partners paid the same amount in the expenses entered" : `${subjectName(partner)} paid ${formatMoney(result.balanceP1)} more in the expenses entered`;
      els.resultSubtext.textContent=paidOnlyNote;
      return;
    }
    els.resultTitle.textContent=result.balanceP1===0 ? "Your shared balance is zero" : getSettleUpText(result);
    els.resultSubtext.textContent=result.transferOnly ? transferOnlyNote : "This is the balance from the entered expenses, chosen shares, starting balance and actual transfers.";
  }

  function renderBreakdown(result) {
    if(result.valid && !result.hasData){els.breakdown.innerHTML="";return;}
    if(!result.valid) {els.breakdown.innerHTML=summaryCard("Current calculation","Check fields");return;}
    const rows=[["Total expenses",formatMoney(result.totalExpenses)],[`Paid by ${getName("p1")}`,formatMoney(result.paidP1)],[`Paid by ${getName("p2")}`,formatMoney(result.paidP2)]];
    if(state.method!=="paid-only") rows.push([`${possessiveName("p1")} chosen share`,formatMoney(result.fairP1)],[`${possessiveName("p2")} chosen share`,formatMoney(result.fairP2)],["Starting balance",result.startingBalance ? directionText(result.startingBalance) : "None"],["Actual transfers included",formatMoney(result.transferTotal)],["Current balance",result.hasData ? getSettleUpText(result) : "No entries yet"]);
    else rows.push(["Difference in expense payments",formatMoney(result.balanceP1)],["Starting balance and transfers","Not included"]);
    const split=getSuggestedSplitText();if(split)rows.push(["Chosen split",split]);
    els.breakdown.innerHTML=rows.map(([label,value])=>summaryCard(label,value)).join("");
    if(state.method==="category")els.breakdown.insertAdjacentHTML("beforeend",categorySummaryTemplate(result));
  }

  function summaryCard(label,value,small) {
    return `<article class="cb-summaryCard"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${small ? `<small>${escapeHtml(small)}</small>` : ""}</article>`;
  }

  function directionText(cents,inline=false) {
    return `${inline ? sentenceSubjectName(cents>0 ? "p2" : "p1") : subjectName(cents>0 ? "p2" : "p1")} would send ${objectName(cents>0 ? "p1" : "p2")} ${formatMoney(cents)}`;
  }

  function getSettleUpText(result) {
    if(!result.valid) return "Check fields";
    if(state.method==="paid-only")return "No amount owed is determined by paid totals";
    if(!result.hasData)return "Add entries first";
    return result.balanceP1===0 ? "No settle-up needed" : directionText(result.balanceP1);
  }

  function categorySummaryTemplate(result) {
    const rows = Object.values(result.categorySummary)
      .filter((category) => category.total > 0)
      .map((category) => {
        const splitUsed = category.splitLabels.size ? Array.from(category.splitLabels).join(", ") : "No allocation rule used";
        return `
          <div class="cb-categorySummaryRow" role="row">
            <span role="cell">${escapeHtml(category.label)}</span>
            <span role="cell">${escapeHtml(formatMoney(category.total))}</span>
            <span role="cell">${escapeHtml(splitUsed)}</span>
            <span role="cell">${escapeHtml(formatMoney(category.paidP1))}</span>
            <span role="cell">${escapeHtml(formatMoney(category.paidP2))}</span>
          </div>
        `;
      }).join("");

    if (!rows) return "";
    return `
      <article class="cb-summaryCard cb-summaryCard--wide">
        <span>Category summary</span>
        <div class="cb-categorySummaryTable" role="table" aria-label="Category summary">
          <div class="cb-categorySummaryHeader" role="row">
            <span role="columnheader">Category</span>
            <span role="columnheader">Total</span>
            <span role="columnheader">Split used</span>
            <span role="columnheader">${escapeHtml(getName("p1"))} paid</span>
            <span role="columnheader">${escapeHtml(getName("p2"))} paid</span>
          </div>
          ${rows}
        </div>
      </article>
    `;
  }

  function copyMethodLabel() {
    if(state.method==="paid-only")return "Comparison method: paid totals";
    const used=state.expenses.some(expense=>expenseHasInput(expense) && expense.included==="both" && expense.overrideMode==="default");
    return `Selected default: ${getActiveSplitLabel()}${used ? "" : " (not used by these expenses)"}`;
  }

  function buildSummaryText(result) {
    if(!result.valid || !result.hasData)return "";
    const paidOnly=state.method==="paid-only",splitMethod=getActiveSplitLabel();
    const simpleSharedExpenses=state.method!=="category" && state.expenses.every(expense=>!expenseHasInput(expense) || (expense.included==="both" && expense.overrideMode==="default"));
    if(state.summaryTone==="simple" && simpleSharedExpenses && !paidOnly && result.balanceP1!==0 && result.validExpenses>0 && !result.startingBalance && !result.transferOnly){
      const lines=[`${directionText(result.balanceP1)} to settle up.`,`Shared expenses: ${formatMoney(result.totalExpenses)}`,`Split: ${splitMethod}`];
      const split=getSuggestedSplitText();if(split)lines.push(split.replace(/\.$/,""));
      if(result.validTransfers)state.transfers.filter(transfer=>transferHasInput(transfer) && !getTransferErrors(transfer).length).forEach(transfer=>lines.push(`${subjectName(transfer.from)} already sent ${objectName(transfer.to)} ${formatMoney(parseAmountToCents(transfer.amount))}`));
      return lines.join("\n");
    }
    let opening;
    if(paidOnly) opening=result.balanceP1===0 ? "We paid the same amount in the expenses entered." : `${subjectName(result.balanceP1>0 ? "p1" : "p2")} paid ${formatMoney(result.balanceP1)} more in the expenses entered.`;
    else if(result.balanceP1===0) opening="The entered amounts leave a zero shared balance.";
    else if(state.summaryTone==="simple")opening=`Current shared balance: ${directionText(result.balanceP1,true)} to clear this balance.`;
    else if(state.summaryTone==="warm")opening=`I put our entries together so we can check the same numbers. ${directionText(result.balanceP1)} to clear the current balance. We can discuss whether to settle it or carry it forward.`;
    else opening=`Based on the entries and chosen rules, ${directionText(result.balanceP1,true)} to clear the current balance.`;
    const lines=[opening];
    if(paidOnly)lines.push(paidOnlyNote);
    lines.push("","Details:",`Total expenses: ${formatMoney(result.totalExpenses)}`,copyMethodLabel(),`${getName("p1")} paid: ${formatMoney(result.paidP1)}`,`${getName("p2")} paid: ${formatMoney(result.paidP2)}`);
    if(!paidOnly) {
      lines.push(`${possessiveName("p1")} chosen share: ${formatMoney(result.fairP1)}`,`${possessiveName("p2")} chosen share: ${formatMoney(result.fairP2)}`);
      const split=getSuggestedSplitText();if(split)lines.push(split);
      lines.push("Chosen-share totals reflect inclusion and any expense overrides.");
      if(result.startingBalance)lines.push(`Starting balance: ${directionText(result.startingBalance)}.`);
      if(result.validTransfers) {
        lines.push(`Actual transfers included: ${formatMoney(result.transferTotal)}`);
        state.transfers.filter(transfer=>transferHasInput(transfer) && !getTransferErrors(transfer).length).forEach(transfer=>lines.push(`- ${subjectName(transfer.from)} sent ${objectName(transfer.to)} ${formatMoney(parseAmountToCents(transfer.amount))}.`));
      }
      lines.push(`Suggested settle-up: ${getSettleUpText(result)}`);
      if(result.transferOnly)lines.push("",transferOnlyNote);
    }
    return lines.join("\n");
  }

  function renderCopyPreview(result) {
    els.summaryPreview.textContent=buildSummaryText(result) || (result.valid ? state.method==="paid-only" ? "Add a shared expense to prepare paid totals." : "Add an expense, starting balance or transfer to prepare a summary." : "Check the highlighted fields before copying a summary.");
    els.copyButton.disabled=!result.valid || !result.hasData;
    els.copyButton.setAttribute("aria-disabled",els.copyButton.disabled ? "true" : "false");
  }

  function renderAll() {
    outputRevision+=1;resetCopyState();
    const result=calculate();
    const exampleStatus=document.querySelector("[data-example-status]"),exampleWrap=document.querySelector("[data-example-status-wrap]");
    if(exampleWrap)exampleWrap.hidden=!loadedExample;
    if(exampleStatus)exampleStatus.textContent=loadedExample ? (exampleEdited ? "Editing the example. Clear all to start your own balance." : loadedExample==="equal" ? "Loaded $16 example: Mia and Alex’s expenses and actual $30 transfer." : "Loaded income example: Mia and Alex.") : "";
    renderStartingLabels();renderStartingAmount(result);renderMethodPanels();renderRowValidations(result);renderResultCard(result);renderBreakdown(result);renderCopyPreview(result);
    [["expense",MAX_EXPENSES,state.expenses.length],["transfer",MAX_TRANSFERS,state.transfers.length]].forEach(([kind,max,count])=>{
      document.querySelectorAll(`[data-action="add-${kind}"]`).forEach(button=>{button.disabled=count>=max;button.setAttribute("aria-disabled",button.disabled ? "true" : "false");});
      const status=document.querySelector(`[data-${kind}-limit-status]`);if(status)status.textContent=count>=max ? `This calculator supports up to ${max} ${kind}s. Remove a row before adding another.` : "";
    });
    return result;
  }

  function renderEverything() {
    renderCategoryRules();
    renderExpenses();
    renderTransfers();
    renderAll();
  }

  function syncSetupInputs() {
    els.currency.value = state.currency;
    els.partner1.value = state.partner1;
    els.partner2.value = state.partner2;
    els.startingAmount.value = state.startingAmount;
    els.customP1.value = state.customP1;
    els.customP2.value = state.customP2;
    els.incomeP1.value = state.incomeP1;
    els.incomeP2.value = state.incomeP2;

    document.querySelectorAll('input[name="cb-starting-direction"]').forEach((input) => {
      input.checked = input.value === state.startingDirection;
    });
    document.querySelectorAll('input[name="cb-method"]').forEach((input) => {
      input.checked = input.value === state.method;
    });
    document.querySelectorAll('input[name="cb-summary-tone"]').forEach((input) => {
      input.checked = input.value === state.summaryTone;
    });
  }

  function setStarterState() {
    loadedExample="";
    exampleEdited=false;

    state.currency = "$";
    state.partner1 = "";
    state.partner2 = "";
    state.startingDirection = "none";
    state.startingAmount = "";
    state.method = "equal";
    state.customP1 = "60";
    state.customP2 = "40";
    state.incomeP1 = "";
    state.incomeP2 = "";
    state.summaryTone = "neutral";
    state.categoryRules = {};
    ensureCategoryRules();
    state.expenses = [createExpense()];
    state.transfers = [];
  }

  function loadExample() {
    setStarterState();
    loadedExample="equal";
    state.currency = "$";
    state.partner1 = "Mia";
    state.partner2 = "Alex";
    state.startingDirection = "none";
    state.startingAmount = "";
    state.method = "equal";
    state.summaryTone = "neutral";
    state.expenses = [
      createExpense({ description: "Groceries", amount: "86", paidBy: "p1", category: "groceries" }),
      createExpense({ description: "Internet", amount: "60", paidBy: "p2", category: "utilities" }),
      createExpense({ description: "Dinner", amount: "48", paidBy: "p1", category: "other" }),
      createExpense({ description: "Streaming subscription", amount: "18", paidBy: "p1", category: "subscriptions" })
    ];
    state.transfers = [
      createTransfer({ amount: "30", from: "p2", to: "p1", note: "After grocery and utility costs" })
    ];
    syncSetupInputs();
    renderEverything();
    baselineSnapshot=snapshot();
  }

  function loadIncomeExample() {
    setStarterState();
    loadedExample="income";
    state.currency = "$";
    state.partner1 = "Mia";
    state.partner2 = "Alex";
    state.startingDirection = "none";
    state.startingAmount = "";
    state.method = "income";
    state.incomeP1 = "4000";
    state.incomeP2 = "2000";
    state.summaryTone = "neutral";
    state.expenses = [
      createExpense({ description: "Rent", amount: "1200", paidBy: "p1", category: "rent" }),
      createExpense({ description: "Groceries", amount: "180", paidBy: "p2", category: "groceries" }),
      createExpense({ description: "Utilities", amount: "90", paidBy: "p1", category: "utilities" })
    ];
    state.transfers = [];
    syncSetupInputs();
    renderEverything();
    const splitDetails=document.querySelector(".cb-splitDetails");if(splitDetails)splitDetails.setAttribute("open","");
    baselineSnapshot=snapshot();
  }

  function addExpense() {
    if (state.expenses.length >= MAX_EXPENSES) return;
    if(loadedExample)exampleEdited=true;

    state.expenses.push(createExpense());
    renderExpenses();
    renderAll();
    const row=els.expenseList.querySelector(`[data-expense-id="${state.expenses[state.expenses.length-1].id}"]`);
    focusAndReveal(row && row.querySelector("[data-field='amount']"));
  }

  function addTransfer() {
    if (state.transfers.length >= MAX_TRANSFERS) return;
    if(loadedExample)exampleEdited=true;

    state.transfers.push(createTransfer());
    renderTransfers();
    renderAll();
    const row=els.transferList.querySelector(`[data-transfer-id="${state.transfers[state.transfers.length-1].id}"]`);
    focusAndReveal(row && row.querySelector("[data-transfer-field='amount']"));
  }

  function snapshot() {
    return JSON.stringify({...state,expenses:state.expenses.map(({id,...expense})=>expense),transfers:state.transfers.map(({id,...transfer})=>transfer)});
  }

  function confirmReplacement(message) {
    return snapshot()===baselineSnapshot || window.confirm(message);
  }

  function focusSafely(element) {
    if(!element || !element.isConnected || typeof element.focus!=="function")return;
    try {element.focus({preventScroll:true});}catch(error){element.focus();}
  }

  function openControlDetails(control) {
    let parent=control.parentNode;
    while(parent){if(parent.tagName && parent.tagName.toLowerCase()==="details")parent.setAttribute("open","");parent=parent.parentNode;}
  }

  function seeBalance() {
    const result=renderAll();
    if(!result.valid){focusFirstError(result);return;}
    const results=document.querySelector("#balance-result");
    if(!results)return;
    focusSafely(results);
    const reducedMotion=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    results.scrollIntoView({behavior:reducedMotion ? "auto" : "smooth",block:"start"});
  }

  function focusAndReveal(control) {
    if(!control)return;
    openControlDetails(control);
    focusSafely(control);
    const reducedMotion=window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    control.scrollIntoView({behavior:reducedMotion ? "auto" : "smooth",block:"center"});
  }

  function focusFirstError(result) {
    const controls=result.errors[0] ? errorControls(result.errors[0]) : [];
    focusAndReveal(controls.find(Boolean));
  }

  function removeExpense(id) {
    const expense=state.expenses.find(expense=>expense.id===id);
    if(expense && expenseHasInput(expense) && !window.confirm("Remove this expense? This cannot be undone."))return;
    if(loadedExample)exampleEdited=true;
    state.expenses=state.expenses.filter(expense=>expense.id!==id);
    renderExpenses();renderAll();focusSafely(document.querySelector("[data-action='add-expense']"));
  }

  function removeTransfer(id) {
    const transfer=state.transfers.find(transfer=>transfer.id===id);
    if(transfer && transferHasInput(transfer) && !window.confirm("Remove this transfer? This cannot be undone."))return;
    if(loadedExample)exampleEdited=true;
    state.transfers=state.transfers.filter(transfer=>transfer.id!==id);
    renderTransfers();renderAll();focusSafely(document.querySelector("[data-action='add-transfer']"));
  }

  function clearExpenses() {
    if(state.expenses.some(expenseHasInput) && !window.confirm("Clear all expense entries? Other settings and transfers will be kept."))return;
    if(loadedExample)exampleEdited=true;
    state.expenses=[];renderExpenses();renderAll();
  }

  function clearTransfers() {
    if(state.transfers.some(transferHasInput) && !window.confirm("Clear all transfer entries? Expenses and other settings will be kept."))return;
    if(loadedExample)exampleEdited=true;
    state.transfers=[];renderTransfers();renderAll();
  }

  function clearAll() {
    if(!confirmReplacement("Clear all current calculator entries and settings? This cannot be undone."))return;
    setStarterState();syncSetupInputs();renderEverything();baselineSnapshot=snapshot();
    document.querySelectorAll(".cb-optionsBar details").forEach(details=>details.removeAttribute("open"));
    focusAndReveal(els.expenseList.querySelector("[data-field='amount']"));
  }

  function resetCopyState() {
    window.clearTimeout(copyState.timer);
    if(els.copyButton && copyState.label!==undefined)els.copyButton.textContent=copyState.label;
    if(els.copyStatus)els.copyStatus.textContent="";
  }

  function copyTextFallback(text,current) {
    if(!current())return false;
    const previous=document.activeElement,textarea=document.createElement("textarea");
    textarea.value=text;textarea.setAttribute("readonly","");textarea.style.position="fixed";textarea.style.top="-9999px";
    document.body.appendChild(textarea);
    let copied=false;
    try {
      textarea.focus({preventScroll:true});textarea.select();textarea.setSelectionRange(0,textarea.value.length);
      copied=document.execCommand("copy")===true;
    } catch(error) {copied=false;}
    finally {
      const ownsFocus=document.activeElement===textarea;
      if(textarea.parentNode)textarea.parentNode.removeChild(textarea);
      if(ownsFocus)focusSafely(previous && previous!==document.body && previous!==document.documentElement && previous.isConnected && typeof previous.focus==="function" ? previous : els.copyButton);
    }
    if(!copied && current())selectSummaryPreviewText();
    return copied;
  }

  function selectSummaryPreviewText() {
    const selection=window.getSelection && window.getSelection();
    if(!selection || !els.summaryPreview)return;
    const range=document.createRange();range.selectNodeContents(els.summaryPreview);selection.removeAllRanges();selection.addRange(range);
  }

  function copySummary() {
    const result=calculate();
    if(!result.valid){setCopyStatus("Check the highlighted fields before copying a summary.");focusFirstError(result);return;}
    const text=buildSummaryText(result);
    if(!text){setCopyStatus(state.method==="paid-only" ? "Add a shared expense before copying paid totals." : "Add an expense, starting balance or transfer before copying.");return;}
    const operation=++copyOperation,revision=outputRevision,tone=state.summaryTone==="warm" ? "warm" : state.summaryTone==="simple" ? "simple" : "neutral";
    if(copyState.label===undefined)copyState.label=els.copyButton.textContent;
    resetCopyState();
    const current=()=>operation===copyOperation && revision===outputRevision;
    function finish(success){
      if(!current())return;
      els.copyButton.textContent=success ? "Copied" : copyState.label;
      setCopyStatus(success ? "Summary copied." : "Copy blocked. Select the visible summary and copy it manually.");
      if(success)window.dispatchEvent(new CustomEvent("youoweme:tool-template-copy",{detail:{page:"couple_balance_calculator",template_id:"balance_summary",tone,category:"couples"}}));
      copyState.timer=window.setTimeout(()=>{if(current()){els.copyButton.textContent=copyState.label;els.copyStatus.textContent="";}},2800);
    }
    if(navigator.clipboard && typeof navigator.clipboard.writeText==="function" && window.isSecureContext){
      return Promise.resolve().then(()=>current() ? navigator.clipboard.writeText(text) : false).then(value=>{if(value!==false)finish(true);},()=>{if(current())finish(copyTextFallback(text,current));});
    }
    finish(copyTextFallback(text,current));
  }

  function setCopyStatus(message){els.copyStatus.textContent=message;}


  function scrollCalculatorIntoView() {
    const calculator = document.querySelector("#calculator");
    if (!calculator) return;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    calculator.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  function handleSetupInput(event) {
    if(loadedExample)exampleEdited=true;
    const target = event.target;
    if (target === els.currency) state.currency = sanitizeCurrency(target.value);
    if (target === els.partner1) state.partner1 = target.value;
    if (target === els.partner2) state.partner2 = target.value;
    if (target === els.startingAmount) state.startingAmount = target.value;
    if (target === els.customP1) state.customP1 = target.value;
    if (target === els.customP2) state.customP2 = target.value;
    if (target === els.incomeP1) state.incomeP1 = target.value;
    if (target === els.incomeP2) state.incomeP2 = target.value;

    if (target === els.partner1 || target === els.partner2) {
      renderCategoryRules();
      renderExpenses();
      renderTransfers();
    }
    renderAll();
  }

  function handleStartingDirection(event) {
    if(loadedExample)exampleEdited=true;
    state.startingDirection = event.target.value;
    renderAll();
  }

  function handleMethodChange(event) {
    if(loadedExample)exampleEdited=true;
    state.method = event.target.value;
    renderExpenses();
    renderAll();
  }

  function handleToneChange(event) {
    state.summaryTone = event.target.value;
    renderAll();
  }

  function handleExpenseInput(event) {
    if(loadedExample)exampleEdited=true;
    const row = event.target.closest("[data-expense-id]");
    if (!row) return;
    const expense = state.expenses.find((item) => item.id === row.getAttribute("data-expense-id"));
    if (!expense) return;
    const field = event.target.getAttribute("data-field");
    if (!field) return;
    if(!["date","description","category","amount","paidBy","included","overrideMode","overrideP1","overrideP2"].includes(field))return;
    expense[field] = event.target.value;
    if(field==="amount")expense.touchedAmount=true;
    if(["overrideP1","overrideP2"].includes(field))expense.touchedSplit=true;
    if(field==="date")expense.dateInvalid=Boolean(event.target.validity && event.target.validity.badInput);
    if (field === "category" || field === "overrideMode" || field === "included") {
      const ownsFocus=document.activeElement===event.target;
      renderExpenses();
      if(ownsFocus){const row=els.expenseList.querySelector(`[data-expense-id="${expense.id}"]`);focusSafely(row && row.querySelector(`[data-field="${field}"]`));}
    }
    renderAll();
  }

  function handleTransferInput(event) {
    if(loadedExample)exampleEdited=true;
    const row = event.target.closest("[data-transfer-id]");
    if (!row) return;
    const transfer = state.transfers.find((item) => item.id === row.getAttribute("data-transfer-id"));
    if (!transfer) return;
    const field = event.target.getAttribute("data-transfer-field");
    if (!field) return;
    if(!["date","amount","from","to","note"].includes(field))return;
    transfer[field] = event.target.value;
    if(field==="amount")transfer.touchedAmount=true;
    if(field==="date")transfer.dateInvalid=Boolean(event.target.validity && event.target.validity.badInput);
    renderAll();
  }

  function handleCategoryRuleInput(event) {
    if(loadedExample)exampleEdited=true;
    const row = event.target.closest("[data-category-id]");
    if (!row) return;
    const categoryId = row.getAttribute("data-category-id");
    const field = event.target.getAttribute("data-category-field");
    if (!field || !state.categoryRules[categoryId]) return;
    if(!["mode","p1","p2"].includes(field))return;
    state.categoryRules[categoryId][field] = event.target.value;
    if(field==="mode"){
      const ownsFocus=document.activeElement===event.target;
      renderCategoryRules();
      if(ownsFocus){const row=els.categoryRules.querySelector(`[data-category-id="${categoryId}"]`);focusSafely(row && row.querySelector(`[data-category-field="${field}"]`));}
    }
    renderAll();
  }

  function bindEvents(root) {
    [
      els.currency,
      els.partner1,
      els.partner2,
      els.startingAmount,
      els.customP1,
      els.customP2,
      els.incomeP1,
      els.incomeP2
    ].forEach((input) => input.addEventListener("input", handleSetupInput));

    document.querySelectorAll('input[name="cb-starting-direction"]').forEach((input) => {
      input.addEventListener("change", handleStartingDirection);
    });
    document.querySelectorAll('input[name="cb-method"]').forEach((input) => {
      input.addEventListener("change", handleMethodChange);
    });
    document.querySelectorAll('input[name="cb-summary-tone"]').forEach((input) => {
      input.addEventListener("change", handleToneChange);
    });

    els.expenseList.addEventListener("input", handleExpenseInput);
    els.expenseList.addEventListener("change", handleExpenseInput);
    els.transferList.addEventListener("input", handleTransferInput);
    els.transferList.addEventListener("change", handleTransferInput);
    els.categoryRules.addEventListener("input", handleCategoryRuleInput);
    els.categoryRules.addEventListener("change", handleCategoryRuleInput);

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const action = button.getAttribute("data-action");
      const expenseRow = button.closest("[data-expense-id]");
      const transferRow = button.closest("[data-transfer-id]");

      if (action === "add-expense") addExpense();
      if (action === "see-balance") seeBalance();
      if (action === "add-transfer") addTransfer();
      if (action === "remove-expense" && expenseRow) removeExpense(expenseRow.getAttribute("data-expense-id"));
      if (action === "remove-transfer" && transferRow) removeTransfer(transferRow.getAttribute("data-transfer-id"));
      if (action === "clear-expenses") clearExpenses();
      if (action === "clear-transfers") clearTransfers();
      if (action === "clear-all") clearAll();
      if (action === "load-example" || action === "load-income-example") {
        if(!confirmReplacement("Replace all current calculator entries and settings with this example?"))return;
        if (action === "load-example") loadExample();
        else loadIncomeExample();
        if (button.hasAttribute("data-scroll-to-calculator")) scrollCalculatorIntoView();
      }
      if (action === "copy-summary") copySummary();
    });
  }

  function init() {
    const root = document.querySelector(".cb-calculator");
    if (!root) return;

    els.currency = document.querySelector("#cb-currency");
    els.partner1 = document.querySelector("#cb-partner-1");
    els.partner2 = document.querySelector("#cb-partner-2");
    els.startingAmount = document.querySelector("#cb-starting-amount");
    els.startingAmountWrap = document.querySelector("[data-starting-amount-wrap]");
    els.startingValidation = document.querySelector("#cb-starting-validation");
    els.customP1 = document.querySelector("#cb-custom-p1");
    els.customP2 = document.querySelector("#cb-custom-p2");
    els.customValidation = document.querySelector("[data-custom-validation]");
    els.incomeP1 = document.querySelector("#cb-income-p1");
    els.incomeP2 = document.querySelector("#cb-income-p2");
    els.incomeValidation = document.querySelector("[data-income-validation]");
    els.incomeSuggestion = document.querySelector("[data-income-suggestion]");
    els.categoryRules = document.querySelector("[data-category-rules]");
    els.expenseList = document.querySelector("[data-expense-list]");
    els.transferList = document.querySelector("[data-transfer-list]");
    els.resultTitle = document.querySelector("[data-result-title]");
    els.resultSubtext = document.querySelector("[data-result-subtext]");
    els.breakdown = document.querySelector("[data-breakdown]");
    els.copyStatus = document.querySelector("[data-copy-status]");
    els.summaryPreview = document.querySelector("[data-summary-preview]");
    els.copyButton = document.querySelector("[data-action='copy-summary']");
    els.nameValidation = document.querySelector("#cb-name-validation");

    setStarterState();
    syncSetupInputs();
    bindEvents(root);
    renderEverything();
    baselineSnapshot=snapshot();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
