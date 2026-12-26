import {restoreReviewedTop10LocaleCache} from "./reviewed-top10-locale-cache.mjs";
import {normalizeReviewedFrTop10Source} from "./reviewed-fr-top10.mjs";
import {normalizeReviewedEsTop10Source} from "./reviewed-es-top10.mjs";
import {normalizeReviewedJaTop10Source} from "./reviewed-ja-top10.mjs";
import {inverse as restoreRoommatesTop10Source} from "./reviewed-roommates-top10.mjs";
import {inverse as restoreFamilyTop10Source} from "./reviewed-family-top10.mjs";
import {normalizeReviewedRemindTop10Source} from './reviewed-remind-top10.mjs';
import {inverse as restoreBorrowTop10Source} from './reviewed-borrow-top10.mjs';
import {inverse as restoreDeclineTop10Source} from './reviewed-decline-top10.mjs';
import {inverse as restorePaybackTop10Source} from './reviewed-payback-top10.mjs';
import {restoreReviewedSplitTop10Source} from "./reviewed-split-top10.mjs";
import fs from "node:fs";
import {normalizeReviewedSplitContinuationSource} from "./reviewed-split-continuation.mjs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";

function readSeoAdmissions(change) {
  return JSON.parse(fs.readFileSync(new URL(`../fixtures/${change}-reviewed-admissions.json`, import.meta.url), "utf8"));
}

const screenLayoutAdmissions = readSeoAdmissions("screen-layout");
const screenshotAdmissions = readSeoAdmissions("screens-734");
const storeNotesAdmissions = readSeoAdmissions("store-notes");
const homeRepaymentsAdmissions = readSeoAdmissions("home-repayments");
const japaneseLoanOpeningAdmissions = readSeoAdmissions("japanese-loan-opening");
const solutionsHubOpeningAdmissions = readSeoAdmissions("solutions-hub-opening");
const portugueseSplitOpeningAdmissions = readSeoAdmissions("portuguese-split-opening");
const frenchHomeOpeningAdmissions = readSeoAdmissions("french-home-opening");
const portugueseHomeOpeningAdmissions = readSeoAdmissions("portuguese-home-opening");
const groupPaybackOpeningAdmissions = readSeoAdmissions("group-payback-opening");
const featuresSyncCorrectionAdmissions = readSeoAdmissions("features-sync-correction");
const sharedExpenseOpeningAdmissions = readSeoAdmissions("shared-expense-opening");
const partialRepaymentOpeningAdmissions = readSeoAdmissions("partial-repayment-opening");
const japaneseRecordOpeningAdmissions = readSeoAdmissions("japanese-record-opening");
const japaneseBorrowOpeningAdmissions = readSeoAdmissions("japanese-borrow-opening");
const iouMethodsOpeningAdmissions = readSeoAdmissions("iou-methods-opening");
const arabicHomeOpeningAdmissions = readSeoAdmissions("arabic-home-opening");
const familyReimbursementOpeningAdmissions = readSeoAdmissions("family-reimbursement-opening");
const keepTrackOpeningAdmissions = readSeoAdmissions("keep-track-opening");
const runningBalanceOpeningAdmissions = readSeoAdmissions("running-balance-opening");
const repeatBorrowingOpeningAdmissions = readSeoAdmissions("repeat-borrowing-opening");
const japaneseReminderOpeningAdmissions = readSeoAdmissions("japanese-reminder-opening");
const coupleCalculatorOpeningAdmissions = readSeoAdmissions("couple-calculator-opening");
const paymentPlanOpeningAdmissions = readSeoAdmissions("payment-plan-opening");
const spanishHomeOpeningAdmissions = readSeoAdmissions("spanish-home-opening");
const japaneseLenderOpeningAdmissions = readSeoAdmissions("japanese-lender-opening");
const personalLoanOpeningAdmissions = readSeoAdmissions("personal-loan-opening");
const featuresAcquisitionAdmissions = readSeoAdmissions("features-acquisition");
const spanishMoneyOwedAcquisitionAdmissions = readSeoAdmissions("spanish-money-owed-acquisition");
const japaneseHomeAcquisitionAdmissions = readSeoAdmissions("japanese-home-acquisition");
const familyAskExampleAdmissions = readSeoAdmissions("family-ask-example");
const frenchBorrowSmsAdmissions = readSeoAdmissions("french-borrow-sms");
const loanTrackerSnapshotAdmissions = readSeoAdmissions("loan-tracker-snapshot");
const roommateCalculatorStatesAdmissions = readSeoAdmissions("roommate-calculator-states");
const firstRequestDinnerAdmissions = readSeoAdmissions("first-request-dinner");
const politeNoRepliesAdmissions = readSeoAdmissions("polite-no-replies");
const roommateExampleAdmissions = readSeoAdmissions("roommate-example");
const borrowHeroAdmissions = readSeoAdmissions("borrow-hero");
const reminderHeroAdmissions = readSeoAdmissions("reminder-hero");
const moneyOwedClarityAdmissions = readSeoAdmissions("money-owed-clarity");
const splitNamesAdmissions = readSeoAdmissions("split-names");
const homeLedgerAdmissions = readSeoAdmissions("home-ledger");
const familyHelpAcquisitionAdmissions = readSeoAdmissions("family-help-acquisition");
const frenchBorrowAcquisitionAdmissions = readSeoAdmissions("french-borrow-acquisition");
const loanTrackerAcquisitionAdmissions = readSeoAdmissions("loan-tracker-acquisition");
const borrowAcquisitionAdmissions = readSeoAdmissions("borrow-acquisition");
const moneyOwedAcquisitionAdmissions = readSeoAdmissions("money-owed-acquisition");
const roommateCalcAcquisitionAdmissions = readSeoAdmissions("roommate-calc-acquisition");
const splitAcquisitionAdmissions = readSeoAdmissions("split-acquisition");
const reminderAcquisitionAdmissions = readSeoAdmissions("reminder-acquisition");
const homeAcquisitionAdmissions = readSeoAdmissions("home-acquisition");
const roommateAcquisitionAdmissions = readSeoAdmissions("roommate-acquisition");
const politeNoAcquisitionAdmissions = readSeoAdmissions("polite-no-acquisition");
const firstRequestAcquisitionAdmissions = readSeoAdmissions("first-request-acquisition");
const reminderTimingAdmissions = readSeoAdmissions("reminder-timing");
const homeSeoMenuAdmissions = readSeoAdmissions("home-seo-menu");
const roommateWorkflowAdmissions = readSeoAdmissions("roommate-workflow");
const politeNoFinancialHelpAdmissions = readSeoAdmissions("polite-no-financial-help");
const splitwiseEditorialAdmissions = readSeoAdmissions("splitwise-editorial");
const sharedExpenseSolutionEditorialAdmissions = readSeoAdmissions("shared-expense-solution-editorial");
const iouMethodEditorialAdmissions = readSeoAdmissions("iou-method-editorial");
const findEditorialAdmissions = readSeoAdmissions("find-editorial");
const familyTemplateEditorialAdmissions = readSeoAdmissions("family-template-editorial");
const featuresEditorialAdmissions = readSeoAdmissions("features-editorial");
const quickStartEditorialAdmissions = readSeoAdmissions("quick-start-editorial");
const roommateRulesEditorialAdmissions = readSeoAdmissions("roommate-rules-editorial");
const toolsHubEditorialAdmissions = readSeoAdmissions("tools-hub-editorial");
const paybackGeneratorEditorialAdmissions = readSeoAdmissions("payback-generator-editorial");
const elderlyParentEditorialAdmissions = readSeoAdmissions("elderly-parent-editorial");
const receiptEditorialAdmissions = readSeoAdmissions("receipt-editorial");
const coupleMethodEditorialAdmissions = readSeoAdmissions("couple-method-editorial");
const loanSolutionEditorialAdmissions = readSeoAdmissions("loan-solution-editorial");
const coupleCalcEditorialAdmissions = readSeoAdmissions("couple-calc-editorial");
const runningCalcEditorialAdmissions = readSeoAdmissions("running-calc-editorial");
const keepTrackEditorialAdmissions = readSeoAdmissions("keep-track-editorial");
const groupPaybackEditorialAdmissions = readSeoAdmissions("group-payback-editorial");
const repeatBorrowEditorialAdmissions = readSeoAdmissions("repeat-borrowing-editorial");
const paymentPlanEditorialAdmissions = readSeoAdmissions("payment-plan-editorial");
const confrontEditorialAdmissions = readSeoAdmissions("confront-editorial");
const loanTrackerEditorialAdmissions = readSeoAdmissions("loan-tracker-editorial");
const runningBalanceEditorialAdmissions = readSeoAdmissions("running-balance-editorial");
const roommateCalcEditorialAdmissions = readSeoAdmissions("roommate-calc-editorial");
const familyHelpEditorialAdmissions = readSeoAdmissions("family-help-editorial");
const moneyOwedEditorialAdmissions = readSeoAdmissions("money-owed-editorial");
const paybackEditorialAdmissions = readSeoAdmissions("payback-editorial");
const politeNoEditorialAdmissions = readSeoAdmissions("polite-no-editorial");
const roommateEditorialAdmissions = readSeoAdmissions("roommate-editorial");
const homeEditorialAdmissions = readSeoAdmissions("home-editorial");
const borrowEditorialAdmissions = readSeoAdmissions("borrow-editorial");
const reminderEditorialAdmissions = readSeoAdmissions("reminder-editorial");
const splitEditorialAdmissions = readSeoAdmissions("split-editorial");
const seoAdmissions = [
  storeNotesAdmissions,
  homeRepaymentsAdmissions,
  japaneseLoanOpeningAdmissions,
  solutionsHubOpeningAdmissions,
  portugueseSplitOpeningAdmissions,
  frenchHomeOpeningAdmissions,
  portugueseHomeOpeningAdmissions,
  groupPaybackOpeningAdmissions,
  featuresSyncCorrectionAdmissions,
  sharedExpenseOpeningAdmissions,
  partialRepaymentOpeningAdmissions,
  japaneseRecordOpeningAdmissions,
  japaneseBorrowOpeningAdmissions,
  iouMethodsOpeningAdmissions,
  arabicHomeOpeningAdmissions,
  familyReimbursementOpeningAdmissions,
  keepTrackOpeningAdmissions,
  runningBalanceOpeningAdmissions,
  repeatBorrowingOpeningAdmissions,
  japaneseReminderOpeningAdmissions,
  coupleCalculatorOpeningAdmissions,
  paymentPlanOpeningAdmissions,
  spanishHomeOpeningAdmissions,
  japaneseLenderOpeningAdmissions,
  personalLoanOpeningAdmissions,
  featuresAcquisitionAdmissions,
  spanishMoneyOwedAcquisitionAdmissions,
  japaneseHomeAcquisitionAdmissions,
  familyAskExampleAdmissions,
  frenchBorrowSmsAdmissions,
  loanTrackerSnapshotAdmissions,
  roommateCalculatorStatesAdmissions,
  firstRequestDinnerAdmissions,
  politeNoRepliesAdmissions,
  roommateExampleAdmissions,
  borrowHeroAdmissions,
  reminderHeroAdmissions,
  moneyOwedClarityAdmissions,
  splitNamesAdmissions,
  homeLedgerAdmissions,
  familyHelpAcquisitionAdmissions,
  frenchBorrowAcquisitionAdmissions,
  loanTrackerAcquisitionAdmissions,
  borrowAcquisitionAdmissions,
  moneyOwedAcquisitionAdmissions,
  roommateCalcAcquisitionAdmissions,
  splitAcquisitionAdmissions,
  reminderAcquisitionAdmissions,
  homeAcquisitionAdmissions,
  roommateAcquisitionAdmissions,
  politeNoAcquisitionAdmissions,
  firstRequestAcquisitionAdmissions,
  reminderTimingAdmissions,
  homeSeoMenuAdmissions,
  roommateWorkflowAdmissions,
  politeNoFinancialHelpAdmissions,
  splitwiseEditorialAdmissions,
  sharedExpenseSolutionEditorialAdmissions,
  iouMethodEditorialAdmissions,
  findEditorialAdmissions,
  familyTemplateEditorialAdmissions,
  featuresEditorialAdmissions,
  quickStartEditorialAdmissions,
  roommateRulesEditorialAdmissions,
  toolsHubEditorialAdmissions,
  paybackGeneratorEditorialAdmissions,
  elderlyParentEditorialAdmissions,
  receiptEditorialAdmissions,
  coupleMethodEditorialAdmissions,
  loanSolutionEditorialAdmissions,
  coupleCalcEditorialAdmissions,
  runningCalcEditorialAdmissions,
  keepTrackEditorialAdmissions,
  groupPaybackEditorialAdmissions,
  repeatBorrowEditorialAdmissions,
  paymentPlanEditorialAdmissions,
  confrontEditorialAdmissions,
  loanTrackerEditorialAdmissions,
  runningBalanceEditorialAdmissions,
  roommateCalcEditorialAdmissions,
  familyHelpEditorialAdmissions,
  moneyOwedEditorialAdmissions,
  paybackEditorialAdmissions,
  politeNoEditorialAdmissions,
  roommateEditorialAdmissions,
  homeEditorialAdmissions,
  borrowEditorialAdmissions,
  reminderEditorialAdmissions,
  splitEditorialAdmissions,
  readSeoAdmissions("co-parent-analytics"),
  readSeoAdmissions("co-parent-discovery"),
  readSeoAdmissions("partial-repayment-continuation"),
  readSeoAdmissions("personal-loan-sample-repayment"),
  readSeoAdmissions("shared-repayment-proposals"),
  readSeoAdmissions("portuguese-split-example-protection"),
  readSeoAdmissions("sibling-planner-current-summary"),
  readSeoAdmissions("trip-planner-current-shares"),
  readSeoAdmissions("temporary-support-reminder-fields"),
  readSeoAdmissions("spreadsheet-app-quick-verdict"),
  readSeoAdmissions("partial-repayment-helper-validated-amounts"),
  readSeoAdmissions("shared-expense-direct-answer"),
  readSeoAdmissions("personal-loan-hero-import"),
  readSeoAdmissions("shared-expense-planner-current-plan"),
  readSeoAdmissions("localized-split-demo-confirmation"),
  readSeoAdmissions("family-subscriptions-example-link"),
  readSeoAdmissions("family-workbook-summary"),
  readSeoAdmissions("receipt-example-amount"),
  readSeoAdmissions("couple-calculator-examples"),
  readSeoAdmissions("money-owed-group-paybacks"),
  readSeoAdmissions("confrontation-example-link"),
  readSeoAdmissions("tools-loan-import-link"),
  readSeoAdmissions("roommate-electricity"),
  readSeoAdmissions("borrowing-pdf"),
];

// Exact family gift job/version, search title and receipt-qualified existing-offer route.
export function normalizeReviewedFamilyHelpAcquisitionSource(source, file) {
  source = normalizeReviewedHomeLedgerSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of familyHelpAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact shared French SMS, intact existing app-offer order and owning locale/date.
export function normalizeReviewedFrenchBorrowAcquisitionSource(source, file) {
  source = normalizeReviewedFamilyHelpAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of frenchBorrowAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact loan-purpose/example clarification and qualified same-page recommendation.
export function normalizeReviewedLoanTrackerAcquisitionSource(source, file) {
  source = normalizeReviewedFrenchBorrowAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of loanTrackerAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact smaller-offer answer, borrower update continuation and genuine owning dates.
export function normalizeReviewedBorrowAcquisitionSource(source, file) {
  source = normalizeReviewedLoanTrackerAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of borrowAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact dated lending answer, reciprocal person balance and bounded genuine hero proof.
export function normalizeReviewedMoneyOwedAcquisitionSource(source, file) {
  source = normalizeReviewedBorrowAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of moneyOwedAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact roommate utility explanation, neutral messages and same-offer desktop shortcut.
export function normalizeReviewedRoommateCalcAcquisitionSource(source, file) {
  source = normalizeReviewedMoneyOwedAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateCalcAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact calculator full-app coexistence, English blank/example origin and worked proof.
export function normalizeReviewedSplitAcquisitionSource(source, file) {
  source = normalizeReviewedRoommateCalcAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of splitAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reminder search format and same-offer recorded-balance follow-up explanation.
export function normalizeReviewedReminderAcquisitionSource(source, file) {
  source = normalizeReviewedSplitAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of reminderAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Apply only the exact stylesheet link and preview changes approved for this route.
export function normalizeReviewedScreenLayoutSource(source, file) {
  const changes = screenLayoutAdmissions[file];
  if (!changes) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of changes) {
    const index = text.indexOf(current);
    if (index >= 0 && index === text.lastIndexOf(current)) {
      text = text.replace(current, () => previous);
    }
  }
  return bytes ? Buffer.from(text) : text;
}

// Only the approved screenshot tags, image metadata and captions on these paths.
// Some identical tags are reused in the feature summary and its detail view.
export function normalizeReviewedScreensSource(source, file) {
  source = restoreReviewedTop10LocaleCache(source, file);
  for (const restore of [normalizeReviewedFrTop10Source, normalizeReviewedEsTop10Source, normalizeReviewedJaTop10Source, restoreRoommatesTop10Source, restoreFamilyTop10Source]) source = restore(source, file);
  for (const restore of [normalizeReviewedRemindTop10Source, restoreBorrowTop10Source, restoreDeclineTop10Source, restorePaybackTop10Source]) source = restore(source, file);
  source = restoreReviewedSplitTop10Source(source, file);
  source = normalizeReviewedScreenLayoutSource(source, file);
  const changes = screenshotAdmissions[file];
  if (!changes) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous, count] of changes) {
    if (text.split(current).length === count + 1) {
      text = text.replaceAll(current, () => previous);
    }
  }
  return bytes ? Buffer.from(text) : text;
}

// Exact removals of the download and purchase notes beside Store links.
export function normalizeReviewedStoreNotesSource(source, file) {
  source = normalizeReviewedScreensSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of storeNotesAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English repayment example, scoped styles and homepage dates.
export function normalizeReviewedHomeRepaymentsSource(source, file) {
  source = normalizeReviewedStoreNotesSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of homeRepaymentsAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese loan opening, existing resources and locale editorial date.
export function normalizeReviewedJapaneseLoanOpeningSource(source, file) {
  source = normalizeReviewedHomeRepaymentsSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseLoanOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English solutions hub, authored routes and registry-owned next steps.
export function normalizeReviewedSolutionsHubOpeningSource(source, file) {
  source = normalizeReviewedJapaneseLoanOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of solutionsHubOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact opt-in Portuguese calculator UI and guarded shared-controller extension.
export function normalizeReviewedPortugueseSplitOpeningSource(source, file) {
  source = normalizeReviewedSolutionsHubOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of portugueseSplitOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact French home opening, repayment confirmation and app-language facts.
export function normalizeReviewedFrenchHomeOpeningSource(source, file) {
  source = normalizeReviewedPortugueseSplitOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of frenchHomeOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Portuguese home opening, loan example and current app-language facts.
export function normalizeReviewedPortugueseHomeOpeningSource(source, file) {
  source = normalizeReviewedFrenchHomeOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of portugueseHomeOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact one-cost group payback opening, safe recipients and opt-in example.
export function normalizeReviewedGroupPaybackOpeningSource(source, file) {
  source = normalizeReviewedPortugueseHomeOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of groupPaybackOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact feature facts correction for shared schedules and conditional write-off eligibility.
export function normalizeReviewedFeaturesSyncCorrectionSource(source, file) {
  source = normalizeReviewedGroupPaybackOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of featuresSyncCorrectionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact shared-expense app opening and single-person running-balance example.
export function normalizeReviewedSharedExpenseOpeningSource(source, file) {
  source = normalizeReviewedFeaturesSyncCorrectionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of sharedExpenseOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact one-balance partial payment tool, strict cents and revised dynamic UI.
export function normalizeReviewedPartialRepaymentOpeningSource(source, file) {
  source = normalizeReviewedSharedExpenseOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of partialRepaymentOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese recordkeeping opening, original three payloads and scoped controller switch.
export function normalizeReviewedJapaneseRecordOpeningSource(source, file) {
  source = normalizeReviewedPartialRepaymentOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseRecordOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese borrowing opening; original eight messages and record remain unchanged.
export function normalizeReviewedJapaneseBorrowOpeningSource(source, file) {
  source = normalizeReviewedJapaneseRecordOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseBorrowOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact seven-method IOU comparison, original template and early app continuation.
export function normalizeReviewedIouMethodsOpeningSource(source, file) {
  source = normalizeReviewedJapaneseBorrowOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of iouMethodsOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Arabic home, native RTL answer and current product facts; no generator change.
export function normalizeReviewedArabicHomeOpeningSource(source, file) {
  source = normalizeReviewedIouMethodsOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of arabicHomeOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact family reimbursement answer, agreed shares and manual app continuation.
export function normalizeReviewedFamilyReimbursementOpeningSource(source, file) {
  source = normalizeReviewedArabicHomeOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of familyReimbursementOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact early Notes record, separate settled/partial/unpaid examples and app continuation.
export function normalizeReviewedKeepTrackOpeningSource(source, file) {
  source = normalizeReviewedFamilyReimbursementOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of keepTrackOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact bank-statement answer, two-person ledger and appropriate app continuation.
export function normalizeReviewedRunningBalanceOpeningSource(source, file) {
  source = normalizeReviewedKeepTrackOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of runningBalanceOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact recurring-loan refusal, separate prior balance, current Copy and record path.
export function normalizeReviewedRepeatBorrowingOpeningSource(source, file) {
  source = normalizeReviewedRunningBalanceOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of repeatBorrowingOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese LINE-message revision, early real Copy and partial-payment branch.
export function normalizeReviewedJapaneseReminderOpeningSource(source, file) {
  source = normalizeReviewedRepeatBorrowingOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseReminderOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact neutral couples setup, early expenses, truthful summaries and continuation.
export function normalizeReviewedCoupleCalculatorOpeningSource(source, file) {
  source = normalizeReviewedJapaneseReminderOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of coupleCalculatorOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact clean-start payment-plan form, proposal disclosures and local continuation.
export function normalizeReviewedPaymentPlanOpeningSource(source, file) {
  source = normalizeReviewedCoupleCalculatorOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of paymentPlanOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Spanish home answer, ledger, current app facts and reviewed source cleanup.
export function normalizeReviewedSpanishHomeOpeningSource(source, file) {
  source = normalizeReviewedPaymentPlanOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of spanishHomeOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese lender opening, repayment example, source link and owned dates.
export function normalizeReviewedJapaneseLenderOpeningSource(source, file) {
  source = normalizeReviewedSpanishHomeOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseLenderOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English personal-loan opening, relocated proof, sharing boundary and dates.
export function normalizeReviewedPersonalLoanOpeningSource(source, file) {
  source = normalizeReviewedJapaneseLenderOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of personalLoanOpeningAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact feature-decision copy, local badges, app languages and owned dates.
export function normalizeReviewedFeaturesAcquisitionSource(source, file) {
  source = normalizeReviewedPersonalLoanOpeningSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of featuresAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Only the exact reviewed Spanish solution, locale date and disclosure are admitted.
export function normalizeReviewedSpanishMoneyOwedAcquisitionSource(source, file) {
  source = normalizeReviewedFeaturesAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of spanishMoneyOwedAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact Japanese homepage acquisition source inverses; preserve older guards.
export function normalizeReviewedJapaneseHomeAcquisitionSource(source, file) {
  source = normalizeReviewedSpanishMoneyOwedAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of japaneseHomeAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact opt-in family ask example, gift/loan boundary and copy intent.
export function normalizeReviewedFamilyAskExampleSource(source, file) {
  source = normalizeReviewedJapaneseHomeAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of familyAskExampleAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact French worked SMS placement and current-intent copy behavior.
export function normalizeReviewedFrenchBorrowSmsSource(source, file) {
  source = normalizeReviewedFamilyAskExampleSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of frenchBorrowSmsAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English loan tracker draft guards and truthful snapshot feedback.
export function normalizeReviewedLoanTrackerSnapshotSource(source, file) {
  source = normalizeReviewedFrenchBorrowSmsSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of loanTrackerSnapshotAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English roommate calculator states, display labels and copy ownership.
export function normalizeReviewedRoommateCalculatorStatesSource(source, file) {
  source = normalizeReviewedLoanTrackerSnapshotSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateCalculatorStatesAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English first-request dinner example and agreed-repayment boundary.
export function normalizeReviewedFirstRequestDinnerSource(source, file) {
  source = normalizeReviewedRoommateCalculatorStatesSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of firstRequestDinnerAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English refusal text utilities, corrected page ownership and scoped QR.
export function normalizeReviewedPoliteNoRepliesSource(source, file) {
  source = normalizeReviewedFirstRequestDinnerSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of politeNoRepliesAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English workbook example link, custom-share instructions and app boundary.
export function normalizeReviewedRoommateExampleSource(source, file) {
  source = normalizeReviewedPoliteNoRepliesSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateExampleAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English borrowing hero and latest-intent clipboard safety.
export function normalizeReviewedBorrowHeroSource(source, file) {
  source = normalizeReviewedRoommateExampleSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of borrowHeroAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English hero copy placement and distinct payment-check scenario.
export function normalizeReviewedReminderHeroSource(source, file) {
  source = normalizeReviewedBorrowHeroSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of reminderHeroAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English money-owed meaning, discovery copy and native visual inspection.
export function normalizeReviewedMoneyOwedClaritySource(source, file) {
  source = normalizeReviewedReminderHeroSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of moneyOwedClarityAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English split-name safety, async-status revisions and scoped source copy.
export function normalizeReviewedSplitNamesSource(source, file) {
  source = normalizeReviewedMoneyOwedClaritySource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of splitNamesAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current) && (file !== "assets/css/noscript.css" || offset === 0)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact English homepage ledger, partial-repayment definition and app-only Chinese support.
export function normalizeReviewedHomeLedgerSource(source, file) {
  source = normalizeReviewedSplitNamesSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of homeLedgerAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact homepage search identity and existing first-record/product-preview evaluation paths.
export function normalizeReviewedHomeAcquisitionSource(source, file) {
  source = normalizeReviewedReminderAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of homeAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact roommate descriptions, qualified shortcut and one stock paired app continuation.
export function normalizeReviewedRoommateAcquisitionSource(source, file) {
  source = normalizeReviewedHomeAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact qualified prior-loan route, relocated inline offer/CPP and refusal-only proof styles.
export function normalizeReviewedPoliteNoAcquisitionSource(source, file) {
  source = normalizeReviewedRoommateAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of politeNoAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact first-request search promise, promoted example, existing app proof and owning dates.
export function normalizeReviewedFirstRequestAcquisitionSource(source, file) {
  source = normalizeReviewedPoliteNoAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of firstRequestAcquisitionAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact missed-date reminder, promised entrance, already-paid reply and owning dates.
export function normalizeReviewedReminderTimingSource(source, file) {
  source = normalizeReviewedFirstRequestAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of reminderTimingAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact homepage descriptions, default close name and owning route/cache/date changes.
export function normalizeReviewedHomeSeoMenuSource(source, file) {
  source = normalizeReviewedReminderTimingSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of homeSeoMenuAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact December 7 roommate input workflow, English copy repair and target dates.
export function normalizeReviewedRoommateWorkflowSource(source, file) {
  source = normalizeReviewedHomeSeoMenuSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateWorkflowAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact December 7 financial-help reply and its three page-scoped modification dates.
export function normalizeReviewedPoliteNoFinancialHelpSource(source, file) {
  source = normalizeReviewedRoommateWorkflowSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of politeNoFinancialHelpAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed Splitwise comparison and its target date fragments.
export function normalizeReviewedSplitwiseEditorialSource(source, file) {
  source = normalizeReviewedPoliteNoFinancialHelpSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of splitwiseEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed shared-expense solution and its target date fragments.
export function normalizeReviewedSharedExpenseSolutionEditorialSource(source, file) {
  source = normalizeReviewedSplitwiseEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of sharedExpenseSolutionEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed IOU method comparison and its target date fragments.
export function normalizeReviewedIouMethodEditorialSource(source, file) {
  source = normalizeReviewedSharedExpenseSolutionEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of iouMethodEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed Find routing, dedicated assets, and target date fragments.
export function normalizeReviewedFindEditorialSource(source, file) {
  source = normalizeReviewedIouMethodEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of findEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed family template guide, dedicated CSS, and target date fragments.
export function normalizeReviewedFamilyTemplateEditorialSource(source, file) {
  source = normalizeReviewedFindEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of familyTemplateEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed Features overview, dedicated CSS, and target date fragments.
export function normalizeReviewedFeaturesEditorialSource(source, file) {
  source = normalizeReviewedFamilyTemplateEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of featuresEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed first-use guide, dedicated CSS, and target date fragments.
export function normalizeReviewedQuickStartEditorialSource(source, file) {
  source = normalizeReviewedFeaturesEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of quickStartEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact roommate rules article, dedicated copy assets, and target date fragments.
export function normalizeReviewedRoommateRulesEditorialSource(source, file) {
  source = normalizeReviewedQuickStartEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateRulesEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed English tools directory and its scoped registry/sitemap fragments.
export function normalizeReviewedToolsHubEditorialSource(source, file) {
  source = normalizeReviewedRoommateRulesEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of toolsHubEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed reminder/update generator, dedicated assets and target date fragments.
export function normalizeReviewedPaybackGeneratorEditorialSource(source, file) {
  source = normalizeReviewedToolsHubEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of paybackGeneratorEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed parent-expense page and only its target registry/sitemap dates.
export function normalizeReviewedElderlyParentEditorialSource(source, file) {
  source = normalizeReviewedPaybackGeneratorEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of elderlyParentEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed English receipt generator, dedicated assets and target update dates only.
export function normalizeReviewedReceiptEditorialSource(source, file) {
  source = normalizeReviewedElderlyParentEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of receiptEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact reviewed English couple-method calculator, dedicated assets and one registry card only.
export function normalizeReviewedCoupleMethodEditorialSource(source, file) {
  source = normalizeReviewedReceiptEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of coupleMethodEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact personal-loan solution, its scoped stylesheet and one English route cache mapping only.
export function normalizeReviewedLoanSolutionEditorialSource(source, file) {
  source = normalizeReviewedCoupleMethodEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of loanSolutionEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact couple calculator, its dedicated runtime and one existing-CPP stock QR addition only.
export function normalizeReviewedCoupleCalcEditorialSource(source, file) {
  source = normalizeReviewedLoanSolutionEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of coupleCalcEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact two-person calculator, its dedicated runtime and existing stock handoff values only.
export function normalizeReviewedRunningCalcEditorialSource(source, file) {
  source = normalizeReviewedCoupleCalcEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of runningCalcEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact record guide, its English-only cache metadata and existing handoff values only.
export function normalizeReviewedKeepTrackEditorialSource(source, file) {
  source = normalizeReviewedRunningCalcEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of keepTrackEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact one-cost group-payback tool, its dedicated runtime and one stock QR addition only.
export function normalizeReviewedGroupPaybackEditorialSource(source, file) {
  source = normalizeReviewedKeepTrackEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of groupPaybackEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact repeat-borrowing article, static handoff values and bounded prior calendar repair only.
export function normalizeReviewedRepeatBorrowEditorialSource(source, file) {
  source = normalizeReviewedGroupPaybackEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of repeatBorrowEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved payment-plan calculator, its dedicated runtime and target metadata only.
export function normalizeReviewedPaymentPlanEditorialSource(source, file) {
  source = normalizeReviewedRepeatBorrowEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of paymentPlanEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved confrontation article, bounded shared Copy repair and target metadata only.
export function normalizeReviewedConfrontEditorialSource(source, file) {
  source = normalizeReviewedPaymentPlanEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of confrontEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved personal-loan tool, its runtime, standard handoff and target metadata only.
export function normalizeReviewedLoanTrackerEditorialSource(source, file) {
  source = normalizeReviewedConfrontEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of loanTrackerEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved running-balance article, one standard handoff and targeted metadata only.
export function normalizeReviewedRunningBalanceEditorialSource(source, file) {
  source = normalizeReviewedLoanTrackerEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of runningBalanceEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved roommate calculator page, scoped runtime/CSS and target metadata only.
export function normalizeReviewedRoommateCalcEditorialSource(source, file) {
  source = normalizeReviewedRunningBalanceEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateCalcEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved family-help page, bounded copy/handoff runtime and target metadata only.
export function normalizeReviewedFamilyHelpEditorialSource(source, file) {
  source = normalizeReviewedRoommateCalcEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of familyHelpEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved English money-owed page, scoped CSS and target metadata only.
export function normalizeReviewedMoneyOwedEditorialSource(source, file) {
  source = normalizeReviewedFamilyHelpEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of moneyOwedEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact first-request page, targeted metadata and standard handoff integration only.
export function normalizeReviewedPaybackEditorialSource(source, file) {
  source = normalizeReviewedMoneyOwedEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of paybackEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Exact approved refusal page, shared copy/CSS and target metadata fragments only.
export function normalizeReviewedPoliteNoEditorialSource(source, file) {
  source = normalizeReviewedPaybackEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of politeNoEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Reverse only the exact, reviewed roommate page, workbook source and generated fragments.
export function normalizeReviewedRoommateEditorialSource(source, file) {
  source = normalizeReviewedPoliteNoEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of roommateEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Only this release's exact fragments: historical homepage guards still compare with the accepted source.
export function normalizeReviewedHomeEditorialSource(source, file) {
  source = normalizeReviewedRoommateEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of homeEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Only this release's exact fragments: historical borrowing guards still compare with the accepted source.
export function normalizeReviewedBorrowEditorialSource(source, file) {
  source = normalizeReviewedPaybackEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of borrowEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Only this release's exact fragments: historical reminder guards still compare with the accepted source.
export function normalizeReviewedReminderEditorialSource(source, file) {
  source = normalizeReviewedPoliteNoEditorialSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of reminderEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Only this release's exact fragments: localized structure still compares with its accepted English source.
export function normalizeReviewedSplitEditorialSource(source, file) {
  source = normalizeReviewedSplitAcquisitionSource(source, file);
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const [current, previous] of splitEditorialAdmissions[file] || []) {
    const offset = text.indexOf(current);
    if (offset !== -1 && offset === text.lastIndexOf(current)) {
      text = text.slice(0, offset) + previous + text.slice(offset + current.length);
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

// Reverse only unique, literal fragments from the reviewed changes on these paths.
export function normalizeReviewedSeoSource(source, file) {
  source = normalizeReviewedScreensSource(source, file);
  // Only this complete reviewed JA-home scrollbar correction returns to its
  // own immutable parent; all existing literal historical admissions follow.
  if (file === "styles/home-ja.css" && createHash("sha256").update(source).digest("hex") === "adf2319f15db6d376530cfbe6d178973e365ca83381aaaadfdfdb2629cf73d6b") {
    const previous = execFileSync("git", ["show", "924c514ff8f29d47afdcc8e0f4352fd06eef7b36:styles/home-ja.css"]);
    source = Buffer.isBuffer(source) ? previous : previous.toString("utf8");
  }
  const bytes = Buffer.isBuffer(source);
  const original = bytes ? source.toString("utf8") : source;
  let text = original;
  for (const admission of seoAdmissions) {
    for (const [current, previous] of admission[file] || []) {
      const offset = text.indexOf(current);
      if (offset !== -1 && offset === text.lastIndexOf(current) && (file !== "assets/css/noscript.css" || offset === 0)) {
        text = text.slice(0, offset) + previous + text.slice(offset + current.length);
      }
    }
  }
  return text === original ? source : bytes ? Buffer.from(text) : text;
}

const reviewedAssetVersions = JSON.parse(fs.readFileSync(new URL("../fixtures/reviewed-asset-versions.json", import.meta.url), "utf8"));

export function normalizeReviewedAssetHash(file, hash) {
  const versions = reviewedAssetVersions[file];
  if (versions && versions.current === hash) return versions.previous;
  if (versions?.sha256?.current === hash) return versions.sha256.previous;
  return versions?.additional?.[hash] ?? hash;
}

const koreanMoneyOwedAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/korean-money-owed-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedKoreanMoneyOwedSource(source, file) {
  source = normalizeReviewedSeoSource(source, file);
  if (!koreanMoneyOwedAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of koreanMoneyOwedAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedKoreanMoneyOwedIntegration(html) {
  // This reviewed English article uses a multiline canonical; only its exact identity enters the new inverse.
  if (html.includes('<html lang="en" class="first-request-document first-request-editorial-document">') && html.includes('<link\n      rel="canonical"\n      href="https://you-owe-me.com/blog/how-to-ask-someone-to-pay-you-back-without-being-rude/"\n    />')) {
    html = normalizeReviewedPaybackEditorialSource(html, "blog/how-to-ask-someone-to-pay-you-back-without-being-rude/index.html");
  }
  // Only the reviewed English root page enters its exact inverse before historical path-based guards.
  if (html.includes('<link rel="canonical" href="https://you-owe-me.com/" />') && html.includes('<html lang="en" class="homepage-editorial-document">')) {
    html = normalizeReviewedHomeEditorialSource(html, "index.html");
  }
  const canonicalPath = html.match(/<link rel="canonical" href="https:\/\/you-owe-me\.com\/([^"?#]*\/)"/u)?.[1];
  if (canonicalPath) html = normalizeReviewedSeoSource(html, `${canonicalPath}index.html`);
  const route = '/ko/solutions/app-to-track-money-owed/';
  html = html.replace('    <link rel="alternate" hreflang="ko" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="ko"'+direction+' hreflang="ko">한국어</a>', '');
  html = html.replace('\n              <a href="'+route+'">받을 돈을 기록하는 앱</a>', '');
  for (const [current, previous] of koreanMoneyOwedAdmissions.homeAnchors) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=komoney20261106(?=")/g, '$1?v=kohome20261106');
}

const koreanHomeAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/korean-home-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedKoreanHomeSource(source, file) {
  source = normalizeReviewedKoreanMoneyOwedSource(source, file);
  if (!koreanHomeAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of koreanHomeAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedKoreanHomeIntegration(html) {
  html = normalizeReviewedKoreanMoneyOwedIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="ko" href="https://you-owe-me.com/ko/" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="/ko/" lang="ko"'+direction+' hreflang="ko">한국어</a>', '');
  for (const {current, previous} of koreanHomeAdmissions.availability) html = html.replaceAll(current, previous);
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  for (const [current, previous] of koreanHomeAdmissions.cacheByCanonical[canonical] || []) html = html.replaceAll(current, previous);
  return html;
}

const polishRepaymentAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/polish-repayment-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedPolishRepaymentSource(source, file) {
  source = normalizeReviewedKoreanHomeSource(source, file);
  if (!polishRepaymentAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of polishRepaymentAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedPolishRepaymentIntegration(html) {
  html = normalizeReviewedKoreanHomeIntegration(html);
  const route = '/pl/blog/jak-poprosic-o-zwrot-pieniedzy/';
  html = html.replace('    <link rel="alternate" hreflang="pl" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pl"'+direction+' hreflang="pl">Polski</a>', '');
  html = html.replace('\n              <a href="'+route+'">Wiadomości z prośbą o zwrot pieniędzy</a>', '');
  for (const [current, previous] of polishRepaymentAdmissions.integrations) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=plrepayment20261106(?=")/g, '$1?v=plsplit20261106');
}

const polishSplitAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/polish-split-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedPolishSplitSource(source, file) {
  source = normalizeReviewedPolishRepaymentSource(source, file);
  if (!polishSplitAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of polishSplitAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedPolishSplitIntegration(html) {
  html = normalizeReviewedPolishRepaymentIntegration(html);
  html = normalizeReviewedPolishSplitSource(html, 'private-continuation/split/index.html');
  const route = '/pl/narzedzia/kalkulator-podzialu-wydatkow/';
  html = html.replace('    <link rel="alternate" hreflang="pl" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pl"'+direction+' hreflang="pl">Polski</a>', '');
  html = html.replace('\n              <a href="'+route+'">Kalkulator podziału wydatków</a>', '');
  for (const [current, previous] of polishSplitAdmissions.inwardAnchors) html = html.replace(current, previous);
  html = html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=plsplit20261106(?=")/g, '$1?v=plmoney20261106');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-locale\.js)\?v=plsplit20261106(?=")/g, '$1?v=itsplit20261106');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-calculator\.js)\?v=plsplit20261106(?=")/g, '$1?v=itsplit20261106');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/tool-transfer\.js)\?v=plsplit20261106(?=")/g, '$1?v=itsplit20261106');
  return html;
}

const polishMoneyOwedAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/polish-money-owed-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedPolishMoneyOwedSource(source, file) {
  source = normalizeReviewedPolishSplitSource(source, file);
  if (!polishMoneyOwedAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of polishMoneyOwedAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedPolishMoneyOwedIntegration(html) {
  html = normalizeReviewedPolishSplitIntegration(html);
  const route = '/pl/zastosowania/aplikacja-kto-ile-jest-winien/';
  html = html.replace('    <link rel="alternate" hreflang="pl" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pl"'+direction+' hreflang="pl">Polski</a>', '');
  html = html.replace('\n              <a href="'+route+'">Aplikacja do zapisywania rozliczeń</a>', '');
  for (const [current, previous] of polishMoneyOwedAdmissions.homeAnchors) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=plmoney20261106(?=")/g, '$1?v=plhome20261106');
}

const polishHomeAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/polish-home-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedPolishHomeSource(source, file) {
  source = normalizeReviewedPolishMoneyOwedSource(source, file);
  if (!polishHomeAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of polishHomeAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedPolishHomeIntegration(html) {
  html = normalizeReviewedPolishMoneyOwedIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="pl" href="https://you-owe-me.com/pl/" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="/pl/" lang="pl"'+direction+' hreflang="pl">Polski</a>', '');
  for (const {current, previous} of polishHomeAdmissions.availability) html = html.replaceAll(current, previous);
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  for (const [current, previous] of polishHomeAdmissions.cacheByCanonical[canonical] || []) html = html.replaceAll(current, previous);
  for (const [current, previous] of polishHomeAdmissions.proseWrappersByCanonical[canonical] || []) html = html.replace(current, previous);
  for (const [current, previous] of polishHomeAdmissions.additionalHtmlByCanonical[canonical] || []) html = html.replace(current, previous);
  return html;
}

const italianRoommateAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-roommate-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianRoommateSource(source, file) {
  source = normalizeReviewedPolishHomeSource(source, file);
  if (!italianRoommateAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianRoommateAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianRoommateIntegration(html) {
  html = normalizeReviewedPolishHomeIntegration(html);
  const route = '/it/strumenti/modello-spese-coinquilini/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Modello spese tra coinquilini</a>', '');
  for (const [current, previous] of italianRoommateAdmissions.integrations) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itroommate20261106(?=")/g, '$1?v=itborrow20261106');
}

const italianBorrowAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-borrow-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianBorrowSource(source, file) {
  source = normalizeReviewedItalianRoommateSource(source, file);
  if (!italianBorrowAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianBorrowAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianBorrowIntegration(html) {
  html = normalizeReviewedItalianRoommateIntegration(html);
  const route = '/it/blog/come-chiedere-soldi-in-prestito-a-un-amico/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Come chiedere soldi in prestito</a>', '');
  for (const [current, previous] of italianBorrowAdmissions.integrations) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itborrow20261106(?=")/g, '$1?v=itrepayment20261106');
}

const italianRepaymentAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-repayment-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianRepaymentSource(source, file) {
  source = normalizeReviewedItalianBorrowSource(source, file);
  if (!italianRepaymentAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianRepaymentAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianRepaymentIntegration(html) {
  html = normalizeReviewedItalianBorrowIntegration(html);
  const route = '/it/blog/come-chiedere-indietro-soldi-a-un-amico/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Messaggi per chiedere un rimborso</a>', '');
  for (const [current, previous] of italianRepaymentAdmissions.integrations) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itrepayment20261106(?=")/g, '$1?v=itsplit20261106');
}

const italianSplitAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-split-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianSplitSource(source, file) {
  source = normalizeReviewedItalianRepaymentSource(source, file);
  if (!italianSplitAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianSplitAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianSplitIntegration(html) {
  html = normalizeReviewedItalianRepaymentIntegration(html);
  html = normalizeReviewedItalianSplitSource(html, 'private-continuation/split/index.html');
  const route = '/it/strumenti/calcolatore-spese-condivise/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Calcolatore per dividere le spese</a>', '');
  for (const [current, previous] of italianSplitAdmissions.inwardAnchors) html = html.replace(current, previous);
  html = html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itsplit20261106(?=")/g, '$1?v=itloan20261106');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-locale\.js)\?v=itsplit20261106(?=")/g, '$1?v=ptsplit20261105');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-calculator\.js)\?v=itsplit20261106(?=")/g, '$1?v=ptsplit20261105');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/tool-transfer\.js)\?v=itsplit20261106(?=")/g, '$1?v=ptsplit20261105');
  return html;
}

const italianPersonalLoanAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-personal-loan-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianPersonalLoanSource(source, file) {
  source = normalizeReviewedItalianSplitSource(source, file);
  if (!italianPersonalLoanAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianPersonalLoanAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianPersonalLoanIntegration(html) {
  html = normalizeReviewedItalianSplitIntegration(html);
  const route = '/it/soluzioni/gestire-prestiti-tra-amici-e-familiari/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Prestiti e piani di rimborso</a>', '');
  for (const [current, previous] of italianPersonalLoanAdmissions.inwardAnchors) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itloan20261106(?=")/g, '$1?v=itrecord20261106');
}

const italianRecordGuideAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-record-guide-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianRecordGuideSource(source, file) {
  source = normalizeReviewedItalianPersonalLoanSource(source, file);
  if (!italianRecordGuideAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianRecordGuideAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianRecordGuideIntegration(html) {
  html = normalizeReviewedItalianPersonalLoanIntegration(html);
  const route = '/it/blog/come-tenere-il-conto-di-chi-ti-deve-soldi/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">Come tenere il conto di chi ti deve soldi</a>', '');
  for (const [current, previous] of italianRecordGuideAdmissions.homeAnchors) html = html.replace(current, previous);
  html = html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itrecord20261106(?=")/g, '$1?v=itmoney20261106');
  return html.replace(/((?:src|href)="[^"?]*scripts\/recordkeeping-guide-es\.js)\?v=itrecord20261106(?=")/g, '$1?v=ptrecord20261105');
}

const italianMoneyOwedAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-money-owed-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianMoneyOwedSource(source, file) {
  source = normalizeReviewedItalianRecordGuideSource(source, file);
  if (!italianMoneyOwedAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianMoneyOwedAdmissions.source[file]) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianMoneyOwedIntegration(html) {
  html = normalizeReviewedItalianRecordGuideIntegration(html);
  const route = '/it/soluzioni/app-per-segnare-chi-ti-deve-soldi/';
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  html = html.replace('\n              <a href="'+route+'">App per segnare chi ti deve soldi</a>', '');
  for (const [current, previous] of italianMoneyOwedAdmissions.homeAnchors) html = html.replace(current, previous);
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=itmoney20261106(?=")/g, '$1?v=ithome20261106');
}

const italianHomeAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/italian-home-reviewed-admissions.json", import.meta.url), "utf8"));
export function normalizeReviewedItalianHomeSource(source, file) {
  source = normalizeReviewedItalianMoneyOwedSource(source, file);
  if (!italianHomeAdmissions.source[file]) return source;
  const bytes = Buffer.isBuffer(source);
  let text = bytes ? source.toString("utf8") : source;
  for (const [current, previous] of italianHomeAdmissions.source[file] || []) text = text.replace(current, previous);
  return bytes ? Buffer.from(text) : text;
}
export function normalizeReviewedItalianHomeIntegration(html) {
  html = normalizeReviewedItalianMoneyOwedIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="it" href="https://you-owe-me.com/it/" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="/it/" lang="it"'+direction+' hreflang="it">Italiano</a>', '');
  for (const {current, previous} of italianHomeAdmissions.availability) html = html.replaceAll(current, previous);
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  for (const [current, previous] of italianHomeAdmissions.cacheByCanonical[canonical] || []) html = html.replaceAll(current, previous);
  return html;
}

const portugueseCacheUpdates = JSON.parse(fs.readFileSync(new URL("../fixtures/portuguese-home-cache-updates.json", import.meta.url), "utf8"));
const statsApprovedCopy = JSON.parse(fs.readFileSync(new URL("../fixtures/stats-approved-copy.json", import.meta.url), "utf8"));

const portugueseSplitAdmissions = JSON.parse(fs.readFileSync(new URL("../fixtures/portuguese-split-reviewed-admissions.json", import.meta.url), "utf8"));
// Only exact reviewed PT branch additions/selector changes are reversible here.
// No arbitrary attributes, prior-language literals or calculation math is erased.
export function normalizeReviewedPortugueseSplitSource(source, file) {
  source = normalizeReviewedSplitContinuationSource(source, file);
  source = normalizeReviewedItalianSplitSource(source, file);
  if (!portugueseSplitAdmissions[file]) return source;
  const bytes = Buffer.isBuffer(source);
  if (bytes) source = source.toString("utf8");
  for (const [current, previous] of portugueseSplitAdmissions[file]) source = source.replace(current, previous);
  return bytes ? Buffer.from(source) : source;
}
export function normalizeReviewedPortugueseRoommateSource(source, file) {
  source = normalizeReviewedItalianHomeSource(source, file);
  if (file === 'scripts/analytics.js') return source.replace('../content/site-locales.mjs?v=ptroommate20261106', '../content/site-locales.mjs?v=ptborrow20261106').replace('./iphone-handoff-analytics-bridge.mjs?v=ptroommate20261106', './iphone-handoff-analytics-bridge.mjs?v=ptborrow20261106');
  if (file === 'scripts/iphone-handoff-analytics-bridge.mjs') return source.replace('  "pt_roommate_template_iphone_handoff",\n', '');
  return source;
}
export function normalizeReviewedPortugueseRoommateIntegration(html) {
  html = normalizeReviewedItalianHomeIntegration(html);
  const route = '/pt/ferramentas/planilha-despesas-casa-compartilhada/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Planilha de despesas da casa</a>', '');
  html = html.replace("\n              <p class=\"lt-paragraphGap\">Para registrar despesas e acertos da casa ao longo dos meses, use a <a href=\"/pt/ferramentas/planilha-despesas-casa-compartilhada/\">planilha de despesas da casa compartilhada</a>. Há modelos em português para Excel e Google Planilhas, além de um CSV para registro.</p>", '');
  html = html.replace("\n            <p>Para despesas com quem mora com você, use também a <a href=\"/pt/ferramentas/planilha-despesas-casa-compartilhada/\">planilha de despesas da casa compartilhada</a>. Registre as despesas originais e os acertos posteriores separadamente.</p>", '');
  html = html.replace("\n                <article class=\"lt-toolCard\">\n                  <span class=\"lt-statusChip\" lang=\"pt\">Português</span>\n                  <h3><a href=\"/pt/ferramentas/planilha-despesas-casa-compartilhada/\" hreflang=\"pt\">Roommate expense tracker template in Portuguese</a></h3>\n                  <p>Portuguese Excel, Google Sheets and CSV resources for agreed shared costs and repayments.</p>\n                </article>", '');
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptroommate20261106(?=")/g, '$1?v=ptborrow20261106');
}

export function normalizeReviewedPortugueseBorrowSource(source, file) {
  source = normalizeReviewedPortugueseRoommateSource(source, file);
  if (file === 'scripts/analytics.js') return source.replace('../content/site-locales.mjs?v=ptborrow20261106', '../content/site-locales.mjs?v=ptrepayment20261106').replace('./iphone-handoff-analytics-bridge.mjs?v=ptborrow20261106', './iphone-handoff-analytics-bridge.mjs?v=ptrepayment20261106');
  if (file === 'scripts/iphone-handoff-analytics-bridge.mjs') return source.replace('  "pt_borrow_iphone_handoff",\n', '');
  return source;
}
export function normalizeReviewedPortugueseBorrowIntegration(html) {
  html = normalizeReviewedPortugueseRoommateIntegration(html);
  const route = '/pt/blog/como-pedir-dinheiro-emprestado-a-um-amigo/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Como pedir dinheiro emprestado</a>', '');
  html = html.replace("\n            <p>Se você vai pedir dinheiro emprestado a um amigo, veja <a href=\"/pt/blog/como-pedir-dinheiro-emprestado-a-um-amigo/\">como explicar o pedido e combinar a devolução</a>. Confirme o valor e as condições com a pessoa e registre o recebimento quando o dinheiro chegar.</p>", '');
  html = html.replace("<p>Se você quer pedir um empréstimo a um amigo, veja as <a href=\"/pt/blog/como-pedir-dinheiro-emprestado-a-um-amigo/\">mensagens para pedir dinheiro emprestado</a>. Separe o acordo de emprestar do dinheiro que você realmente recebeu.</p>", '');
  html = html.replace("\n\n                <article class=\"lt-blogCard lt-roomyCard\">\n                  <p class=\"lt-cardLabel\" lang=\"pt\">Português</p>\n                  <h3 class=\"lt-cardHeadingGap\"><a href=\"/pt/blog/como-pedir-dinheiro-emprestado-a-um-amigo/\" hreflang=\"pt\">Ask a friend to lend you money: Portuguese messages</a></h3>\n                  <p>Eight Portuguese messages, an agreement record and a worked repayment example.</p>\n                </article>", '');
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptborrow20261106(?=")/g, '$1?v=ptrepayment20261106');
}

export function normalizeReviewedPortugueseRepaymentSource(source, file) {
  source = normalizeReviewedPortugueseBorrowSource(source, file);
  if (file === 'scripts/analytics.js') return source.replace('../content/site-locales.mjs?v=ptrepayment20261106', '../content/site-locales.mjs?v=ptsplit20261105').replace('./iphone-handoff-analytics-bridge.mjs?v=ptrepayment20261106', './iphone-handoff-analytics-bridge.mjs?v=pt20261105');
  if (file === 'scripts/iphone-handoff-analytics-bridge.mjs') return source.replace('  "pt_repayment_iphone_handoff",\n', '');
  return source;
}
export function normalizeReviewedPortugueseRepaymentIntegration(html) {
  html = normalizeReviewedPortugueseBorrowIntegration(html);
  const route = '/pt/blog/como-cobrar-um-amigo-com-educacao/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Mensagens para pedir seu dinheiro de volta</a>', '');
  html = html.replace("<a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\">guia de mensagens para pedir o dinheiro de volta</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">guia de mensagens para pedir o dinheiro de volta <span class=\"site-locale-fallback\">(em inglês)</span></a>");
  html = html.replace("<a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\">como pedir o dinheiro de volta com educação</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">como pedir o dinheiro de volta com educação <span class=\"site-locale-fallback\">(em inglês)</span></a>");
  html = html.replace("<a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Ler o guia para pedir o dinheiro de volta</span></a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Ler o guia para pedir o dinheiro de volta <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  html = html.replace("<a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\">como pedir seu dinheiro de volta com educação</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">como pedir seu dinheiro de volta com educação <span class=\"site-locale-fallback\">(em inglês)</span></a>");
  html = html.replace("<a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Ver como pedir o pagamento</span></a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Ver como pedir o pagamento <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  html = html.replace("\n              <p>Antes de pedir um pagamento, confira o que já recebeu. Use uma das <a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\">mensagens para pedir seu dinheiro de volta</a> e adapte ao valor que ainda falta.</p>", "");
  html = html.replace("\n            <p>Com o saldo conferido, escolha uma das <a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\">mensagens para pedir seu dinheiro de volta</a>. Inclua o valor atualizado e o que vocês combinaram na última conversa.</p>", "");
  html = html.replace("\n\n                <article class=\"lt-blogCard lt-roomyCard\">\n                  <p class=\"lt-cardLabel\" lang=\"pt\">Português</p>\n                  <h3 class=\"lt-cardHeadingGap\"><a href=\"/pt/blog/como-cobrar-um-amigo-com-educacao/\" hreflang=\"pt\">Friendly repayment messages in Portuguese</a></h3>\n                  <p>Portuguese messages for asking friends to repay, with a partial-payment example and a record of the remaining balance.</p>\n                </article>", "");
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptrepayment20261106(?=")/g, '$1?v=ptsplit20261105');
}

export function normalizeReviewedPortugueseSplitIntegration(html) {
  html = normalizeReviewedPortugueseRepaymentIntegration(html);
  html = normalizeReviewedPortugueseSplitSource(html, 'private-continuation/split/index.html');
  const route = '/pt/ferramentas/calculadora-dividir-despesas/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Calculadora para dividir despesas</a>', '');
  html = html.replace("<a href=\"/pt/ferramentas/calculadora-dividir-despesas/\" class=\"lt-situationPrimaryCta\" data-cta-location=\"situation-card\"><span class=\"pt-link-label\">Dividir uma despesa</span></a>", "<a href=\"/tools/split-expense-calculator/\" class=\"lt-situationPrimaryCta\" data-cta-location=\"situation-card\"><span class=\"pt-link-label\">Dividir uma despesa <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  html = html.replace("<a href=\"/pt/ferramentas/calculadora-dividir-despesas/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Dividir uma despesa</span></a>", "<a href=\"/tools/split-expense-calculator/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Dividir uma despesa <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  html = html.replace("<a href=\"/pt/ferramentas/calculadora-dividir-despesas/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Dividir a despesa</span></a>", "<a href=\"/tools/split-expense-calculator/\" class=\"lt-cardCta\"><span class=\"pt-link-label\">Dividir a despesa <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  html = html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptsplit20261105(?=")/g, '$1?v=ptloan20261105');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-locale\.js)\?v=ptsplit20261105(?=")/g, '$1?v=jasplit20261105');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/split-expense-calculator\.js)\?v=ptsplit20261105(?=")/g, '$1?v=jasplit20261105');
  html = html.replace(/((?:src|href)="[^"?]*scripts\/tool-transfer\.js)\?v=ptsplit20261105(?=")/g, '$1?v=jasplit20261105');
  return html;
}

export function normalizeReviewedPortugueseLoanIntegration(html) {
  html = normalizeReviewedPortugueseSplitIntegration(html);
  const route = '/pt/solucoes/controle-de-emprestimos-entre-pessoas/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Empréstimos e planos de pagamento</a>', '');
  html = html.replace("<a class=\"best-next-step__card\" href=\"/pt/solucoes/controle-de-emprestimos-entre-pessoas/\" data-module=\"best-next-step\" data-track-event=\"best_next_step_click\" data-track-location=\"home_best_next_step_2\" data-source-page=\"home\" data-source-cluster=\"homepage\" data-destination-cluster=\"repayments\" data-step-type=\"solution\" data-step-intent=\"track_ongoing_balance\" data-step-destination=\"/solutions/personal-loan-repayment-tracker/\" data-step-position=\"2\" data-module-variant=\"hub\" data-module-template=\"custom\" data-step-analytics-id=\"home_loan_repayments\">", "<a class=\"best-next-step__card\" href=\"/solutions/personal-loan-repayment-tracker/\" data-module=\"best-next-step\" data-track-event=\"best_next_step_click\" data-track-location=\"home_best_next_step_2\" data-source-page=\"home\" data-source-cluster=\"homepage\" data-destination-cluster=\"repayments\" data-step-type=\"solution\" data-step-intent=\"track_ongoing_balance\" data-step-destination=\"/solutions/personal-loan-repayment-tracker/\" data-step-position=\"2\" data-module-variant=\"hub\" data-module-template=\"custom\" data-step-analytics-id=\"home_loan_repayments\">");
  html = html.replace("<strong>Quero acompanhar um empréstimo até o fim</strong>", "<strong>Quero acompanhar um empréstimo até o fim <span class=\"site-locale-fallback\">(em inglês)</span></strong>");
  html = html.replace("<a href=\"/pt/solucoes/controle-de-emprestimos-entre-pessoas/\">controle de empréstimos entre pessoas</a>", "<a href=\"/solutions/personal-loan-repayment-tracker/\">controle de empréstimos entre pessoas <span class=\"site-locale-fallback\">(em inglês)</span></a>");
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptloan20261105(?=")/g, '$1?v=ptrecord20261105');
}

export function normalizeReviewedPortugueseRecordGuideIntegration(html) {
  html = normalizeReviewedPortugueseLoanIntegration(html);
  const route = '/pt/blog/como-controlar-quem-te-deve-dinheiro/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">Como registrar quem te deve</a>', '');
  html = html.replace("<a href=\"/pt/blog/como-controlar-quem-te-deve-dinheiro/\" class=\"lt-situationMicroLink\"><span class=\"pt-link-label\">Antes de escolher um app, veja como organizar seus registros.</span></a>", "<a href=\"/blog/how-to-keep-track-of-who-owes-you-money/\" class=\"lt-situationMicroLink\"><span class=\"pt-link-label\">Antes de escolher um app, veja como organizar seus registros <span class=\"site-locale-fallback\">(em inglês)</span>.</span></a>");
  html = html.replace("<a href=\"/pt/blog/como-controlar-quem-te-deve-dinheiro/\" class=\"lt-resourceShelfLink\">\n                  <strong>Como registrar quem deve a você</strong>", "<a href=\"/blog/how-to-keep-track-of-who-owes-you-money/\" class=\"lt-resourceShelfLink\">\n                  <strong>Como registrar quem deve a você <span class=\"site-locale-fallback\">(em inglês)</span></strong>");
  html = html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptrecord20261105(?=")/g, '$1?v=ptmoney20261105');
  return html.replace(/((?:src|href)="[^"?]*scripts\/recordkeeping-guide-es\.js)\?v=ptrecord20261105(?=")/g, '$1?v=jarecord20261031');
}

export function normalizeReviewedPortugueseMoneyOwedIntegration(html) {
  html = normalizeReviewedPortugueseRecordGuideIntegration(html);
  const route = '/pt/solucoes/app-para-controlar-quem-te-deve/';
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replace('\n              <a href="'+route+'">App para controlar quem te deve</a>', '');
  html = html.replace("<a class=\"best-next-step__card\" href=\"/pt/solucoes/app-para-controlar-quem-te-deve/\" data-module=\"best-next-step\" data-track-event=\"best_next_step_click\" data-track-location=\"home_best_next_step_1\" data-source-page=\"home\" data-source-cluster=\"homepage\" data-destination-cluster=\"money-owed\" data-step-type=\"solution\" data-step-intent=\"track_ongoing_balance\" data-step-destination=\"/solutions/app-to-track-money-owed/\" data-step-position=\"1\" data-module-variant=\"hub\" data-module-template=\"custom\" data-step-analytics-id=\"home_money_owed\">", "<a class=\"best-next-step__card\" href=\"/solutions/app-to-track-money-owed/\" data-module=\"best-next-step\" data-track-event=\"best_next_step_click\" data-track-location=\"home_best_next_step_1\" data-source-page=\"home\" data-source-cluster=\"homepage\" data-destination-cluster=\"money-owed\" data-step-type=\"solution\" data-step-intent=\"track_ongoing_balance\" data-step-destination=\"/solutions/app-to-track-money-owed/\" data-step-position=\"1\" data-module-variant=\"hub\" data-module-template=\"custom\" data-step-analytics-id=\"home_money_owed\">");
  html = html.replace("<strong>Quero acompanhar o dinheiro que me devem</strong>", "<strong>Quero acompanhar o dinheiro que me devem <span class=\"site-locale-fallback\">(em inglês)</span></strong>");
  html = html.replace("<a href=\"/pt/solucoes/app-para-controlar-quem-te-deve/\" class=\"lt-situationPrimaryCta\" data-cta-location=\"situation-card\"><span class=\"pt-link-label\">Organizar valores a receber</span></a>", "<a href=\"/solutions/app-to-track-money-owed/\" class=\"lt-situationPrimaryCta\" data-cta-location=\"situation-card\"><span class=\"pt-link-label\">Organizar valores a receber <span class=\"site-locale-fallback\">(em inglês)</span></span></a>");
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=ptmoney20261105(?=")/g, '$1?v=pt20261105');
}

export function normalizeReviewedPortugueseHomeIntegration(html) {
  html = normalizeReviewedPortugueseMoneyOwedIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="pt" href="https://you-owe-me.com/pt/" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="/pt/" lang="pt"'+direction+' hreflang="pt">Português</a>', '');
  html = html.replaceAll("The full website is available in English, with selected pages also available in Spanish, German, Arabic, French, Japanese and Portuguese.", "The full website is available in English, with selected pages also available in Spanish, German, Arabic, French and Japanese.");
  html = html.replaceAll("Este sitio web ofrece páginas en español, alemán, árabe, francés, japonés y portugués, además de todos sus contenidos en inglés.", "Este sitio web ofrece páginas en español, alemán, árabe, francés y japonés, además de todos sus contenidos en inglés.");
  html = html.replaceAll("Die Website bietet ausgewählte Seiten auf Deutsch, Spanisch, Arabisch, Französisch, Japanisch und Portugiesisch sowie alle Inhalte auf Englisch.", "Die Website bietet ausgewählte Seiten auf Deutsch, Spanisch, Arabisch, Französisch und Japanisch sowie alle Inhalte auf Englisch.");
  html = html.replaceAll("يوفّر الموقع صفحات بالعربية والإسبانية والألمانية والفرنسية واليابانية والبرتغالية، إلى جانب جميع محتوياته بالإنجليزية.", "يوفّر الموقع صفحات بالعربية والإسبانية والألمانية والفرنسية واليابانية، إلى جانب جميع محتوياته بالإنجليزية.");
  html = html.replaceAll("Le site propose une sélection de pages en français, espagnol, allemand, arabe, japonais et portugais, ainsi que l’ensemble de ses contenus en anglais.", "Le site propose une sélection de pages en français, espagnol, allemand, arabe et japonais, ainsi que l’ensemble de ses contenus en anglais.");
  html = html.replaceAll("ウェブサイト全体は英語で、一部のページは日本語、スペイン語、ドイツ語、アラビア語、フランス語、ポルトガル語でも読めます。", "ウェブサイト全体は英語で、一部のページは日本語、スペイン語、ドイツ語、アラビア語、フランス語でも読めます。");
  const canonical = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/)?.[1];
  for (const [updated, previous] of portugueseCacheUpdates[canonical] || []) html = html.replaceAll(updated, previous);
  return html;
}

export function normalizeReviewedJapaneseRoommateIntegration(html) {
  html = normalizeReviewedPortugueseHomeIntegration(html);
  const route = '/ja/tools/roommate-expense-tracker-template/';
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const dir of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="ja"'+dir+' hreflang="ja">日本語</a>', '');
  html = html.replace('\n              <a href="'+route+'">ルームシェアの家計・精算表</a>', '');
  html = html.replace("<p>月をまたいで共通の支出と精算を残したい場合は、<a href=\"/ja/tools/roommate-expense-tracker-template/\">ルームシェアの家計・精算表</a>を使えます。日本語のExcel・Googleスプレッドシートテンプレートと、記録用CSVを用意しています。</p>\n              ", '');
  html = html.replace("\n            <p>一緒に暮らす人との支出には、<a href=\"/ja/tools/roommate-expense-tracker-template/\">ルームシェアの家計・精算表</a>も使えます。元の支出と、あとから精算した分を分けて残せます。</p>", '');
  html = html.replace("\n                <article class=\"lt-toolCard\">\n                  <span class=\"lt-statusChip\" lang=\"ja\">日本語</span>\n                  <h3><a href=\"/ja/tools/roommate-expense-tracker-template/\" hreflang=\"ja\">Roommate expense tracker template in Japanese</a></h3>\n                  <p>Japanese Excel, Google Sheets and CSV resources for agreed shared costs and repayments.</p>\n                </article>", '');
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=jaroommate20261105(?=")/g, '$1?v=jaborrow20261105');
}

export function normalizeReviewedJapaneseBorrowIntegration(html) {
  html = normalizeReviewedJapaneseRoommateIntegration(html);
  const route='/ja/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/';
  html=html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com'+route+'" />\n','');
  for(const dir of['',' dir="ltr"'])html=html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="ja"'+dir+' hreflang="ja">日本語</a>','');
  html=html.replace('\n              <a href="'+route+'">お金を借りるときの例文</a>','');
  html=html.replace('\n            <p>これから友人に借りる相談をするなら、<a href="'+route+'">お金を借りるときの例文</a>も参考にできます。金額と返す見通しを伝え、相手と約束を確認してから記録しましょう。</p>','');
  html=html.replace('<p>これから自分がお金を借りたい場合は、<a href="'+route+'">友人にお金を借りるときの例文</a>をご覧ください。相手の了承と、実際にお金を受け取ったことは分けて記録しましょう。</p>','');
  html=html.replace('\n\n                <article class="lt-blogCard lt-roomyCard">\n                  <p class="lt-cardLabel" lang="ja">日本語</p>\n                  <h3 class="lt-cardHeadingGap"><a href="'+route+'" hreflang="ja">Ask a friend to lend you money: Japanese messages</a></h3>\n                  <p>Eight Japanese messages, an agreement record and a worked repayment example.</p>\n                </article>','');
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=jaborrow20261105(?=")/g,'$1?v=jarepayment20261105');
}
// LOC-15: exact completed Japanese reminder family, five existing-anchor
// retargets, two approved paragraphs, one English index card and analytics pin.
export function normalizeReviewedJapaneseRepaymentIntegration(html) {
  html=normalizeReviewedJapaneseBorrowIntegration(html);
  const route = '/ja/blog/how-to-remind-someone-they-owe-you-money-politely/';
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com'+route+'" />\n', '');
  for (const direction of ['', ' dir="ltr"']) html = html.replace('<span aria-hidden="true"> · </span><a href="'+route+'" lang="ja"'+direction+' hreflang="ja">日本語</a>', '');
  html = html.replace('\n              <a href="'+route+'">返済をお願いする例文</a>', '');
  for (const label of ['返済をお願いするメッセージ集','返済をお願いする伝え方','返済のお願いのガイドを読む','角が立ちにくい返済の頼み方','返済の頼み方を読む']) {
    const attrs = label==='返済のお願いのガイドを読む'||label==='返済の頼み方を読む'?' class="lt-cardCta"':'';
    html = html.replace('<a href="'+route+'"'+attrs+'>'+label+'</a>', '<a href="/blog/how-to-remind-someone-they-owe-you-money-politely/"'+attrs+'>'+label+'<span class="site-locale-fallback">（英語）</span></a>');
  }
  html = html.replace('\n              <p>返済をお願いする前に、受け取った金額を確認しておきましょう。<a href="'+route+'">状況に合う返済の例文</a>を、今の残額に合わせて使えます。</p>', '');
  html = html.replace('\n            <p>残額がはっきりしたら、<a href="'+route+'">返済をお願いする例文</a>から合うものを選べます。受け取った返済と、最後に話し合った内容を文面に反映しましょう。</p>', '');
  html = html.replace('\n\n                <article class="lt-blogCard lt-roomyCard">\n                  <p class="lt-cardLabel" lang="ja">日本語</p>\n                  <h3 class="lt-cardHeadingGap"><a href="'+route+'" hreflang="ja">Friendly repayment messages in Japanese</a></h3>\n                  <p>Japanese messages for asking friends to repay, with a partial-payment example and a record of the remaining balance.</p>\n                </article>', '');
  return html.replace(/((?:src|href)="[^"?]*scripts\/analytics\.js)\?v=jarepayment20261105(?=")/g, '$1?v=roommatefr20261031');
}
// LOC-14: admit only the Japanese calculator counterpart, generated navigation,
// three exact approved inward links and the three changed shared-script pins.
// Original commit IDs and every other authored byte stay pinned.
export function normalizeReviewedJapaneseSplitIntegration(html) {
  html = normalizeReviewedJapaneseRepaymentIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com/ja/tools/split-expense-calculator/" />\n', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/tools/split-expense-calculator/" lang="ja" hreflang="ja">日本語</a>', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/tools/split-expense-calculator/" lang="ja" dir="ltr" hreflang="ja">日本語</a>', '');
  html = html.replace('\n              <a href="/ja/tools/split-expense-calculator/">割り勘・立て替え精算</a>', '');
  if (/rel="canonical" href="https:\/\/you-owe-me.com\/ja\/(?:"|solutions\/app-to-track-money-owed\/"|blog\/how-to-keep-track-of-who-owes-you-money\/\")/.test(html)) {
    html = html.replace(/<a href="\/ja\/tools\/split-expense-calculator\/" (class="(?:lt-cardCta|lt-situationPrimaryCta)"(?: data-cta-location="situation-card")?)>割り勘を計算する<\/a>/g,
      '<a href="/tools/split-expense-calculator/" $1>割り勘を計算する<span class="site-locale-fallback">（英語）</span></a>');
  }
  const oldPins = { 'split-expense-locale': 'fr20261020', 'split-expense-calculator': 'copy20261025', 'tool-transfer': 'fr20261020' };
  for (const [file, version] of Object.entries(oldPins)) html = html.replace(new RegExp(`((?:src|href)="[^"?]*scripts/${file}\\.js)\\?v=jasplit20261105(?=")`, 'g'), `$1?v=${version}`);
  return html;
}

// LOC-10 (2026-10-31): exact parent-approved homepage language sentences,
// generated Japanese home counterpart annotations, and five changed shared script pins.
// Immutable historical commit IDs and all other authored bytes remain checked.
export function normalizeReviewedJapaneseHomeIntegration(html) {
  html = normalizeReviewedJapaneseRecordGuideIntegration(html);
  // LOC-11: exact new completed Japanese solution annotations only.
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com/ja/solutions/app-to-track-money-owed/" />\n', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/solutions/app-to-track-money-owed/" lang="ja" hreflang="ja">日本語</a>', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/solutions/app-to-track-money-owed/" lang="ja" dir="ltr" hreflang="ja">日本語</a>', '');
  html = html.replaceAll("The full website is available in English, with selected pages also available in Spanish, German, Arabic, French and Japanese.", "The full website is available in English, with selected pages also available in Spanish, German, Arabic and French.");
  html = html.replaceAll("Este sitio web ofrece páginas en español, alemán, árabe, francés y japonés, además de todos sus contenidos en inglés.", "Este sitio web ofrece páginas en español, alemán, árabe y francés, además de todos sus contenidos en inglés.");
  html = html.replaceAll("Die Website bietet ausgewählte Seiten auf Deutsch, Spanisch, Arabisch, Französisch und Japanisch sowie alle Inhalte auf Englisch.", "Die Website bietet ausgewählte Seiten auf Deutsch, Spanisch, Arabisch und Französisch sowie alle Inhalte auf Englisch.");
  html = html.replaceAll("يوفّر الموقع صفحات بالعربية والإسبانية والألمانية والفرنسية واليابانية، إلى جانب جميع محتوياته بالإنجليزية.", "يوفّر الموقع صفحات بالعربية والإسبانية والألمانية والفرنسية، إلى جانب جميع محتوياته بالإنجليزية.");
  html = html.replaceAll("Le site propose une sélection de pages en français, espagnol, allemand, arabe et japonais, ainsi que l’ensemble de ses contenus en anglais.", "Le site propose une sélection de pages en français, espagnol, allemand et arabe, ainsi que l’ensemble de ses contenus en anglais.");
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com/ja/" />\n', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/" lang="ja" hreflang="ja">日本語</a>', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/" lang="ja" dir="ltr" hreflang="ja">日本語</a>', '');
  html = html.replace(/((?:src|href)="[^"?]*(?:scripts\/(?:sales|anniversary-announcement|app-language-support|video-embed)|assets\/js\/main)\.js)\?v=ja20261031(?=")/g, '$1?v=fr20261020');
  return html;
}

// LOC-13: only the admitted personal-loan family annotations, Japanese section
// navigation, and two exact approved inward links. Historical snapshots stay pinned.
export function normalizeReviewedJapaneseLoanIntegration(html) {
  html = normalizeReviewedJapaneseSplitIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com/ja/solutions/personal-loan-repayment-tracker/" />\n', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/solutions/personal-loan-repayment-tracker/" lang="ja" hreflang="ja">日本語</a>', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/solutions/personal-loan-repayment-tracker/" lang="ja" dir="ltr" hreflang="ja">日本語</a>', '');
  html = html.replace('\n              <a href="/ja/solutions/personal-loan-repayment-tracker/">貸し借りと返済計画の管理</a>', '');
  if (html.includes('rel="canonical" href="https://you-owe-me.com/ja/"')) {
    html = html.replace('href="/ja/solutions/personal-loan-repayment-tracker/" data-module="best-next-step"', 'href="/solutions/personal-loan-repayment-tracker/" data-module="best-next-step"');
    html = html.replace('<strong>ひとつの貸し借りを最後まで記録したい</strong>', '<strong>ひとつの貸し借りを最後まで記録したい<span class="site-locale-fallback">（英語）</span></strong>');
  }
  if (html.includes('rel="canonical" href="https://you-owe-me.com/ja/solutions/app-to-track-money-owed/"')) {
    html = html.replace('<a href="/ja/solutions/personal-loan-repayment-tracker/">貸し借りと返済計画の管理</a>', '<a href="/solutions/personal-loan-repayment-tracker/">貸し借りと返済計画の管理<span class="site-locale-fallback">（英語）</span></a>');
  }
  return html;
}

// LOC-12: only the admitted guide annotations, one changed shared controller pin,
// Japanese section navigation and the two exact reviewed homepage guide links.
export function normalizeReviewedJapaneseRecordGuideIntegration(html) {
  html = normalizeReviewedJapaneseLoanIntegration(html);
  html = html.replace('    <link rel="alternate" hreflang="ja" href="https://you-owe-me.com/ja/blog/how-to-keep-track-of-who-owes-you-money/" />\n', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/blog/how-to-keep-track-of-who-owes-you-money/" lang="ja" hreflang="ja">日本語</a>', '');
  html = html.replace('<span aria-hidden="true"> · </span><a href="/ja/blog/how-to-keep-track-of-who-owes-you-money/" lang="ja" dir="ltr" hreflang="ja">日本語</a>', '');
  html = html.replace('\n              <a href="/ja/blog/how-to-keep-track-of-who-owes-you-money/">貸したお金の記録方法</a>', '');
  html = html.replaceAll('/scripts/recordkeeping-guide-es.js?v=jarecord20261031', '/scripts/recordkeeping-guide-es.js?v=fr20261020');
  if (html.includes('rel="canonical" href="https://you-owe-me.com/ja/"')) {
    html = html.replace('<a href="/ja/blog/how-to-keep-track-of-who-owes-you-money/" class="lt-situationMicroLink">まずは記録を整理したい方へ。貸し借りの記録の付け方</a>', '<a href="/blog/how-to-keep-track-of-who-owes-you-money/" class="lt-situationMicroLink">まずは記録を整理したい方へ。貸し借りの記録の付け方<span class="site-locale-fallback">（英語）</span></a>');
    html = html.replace('<a href="/ja/blog/how-to-keep-track-of-who-owes-you-money/" class="lt-resourceShelfLink">\n                  <strong>貸し借りの記録の付け方</strong>', '<a href="/blog/how-to-keep-track-of-who-owes-you-money/" class="lt-resourceShelfLink">\n                  <strong>貸し借りの記録の付け方<span class="site-locale-fallback">（英語）</span></strong>');
  }
  return html;
}

// October 20 independent review: normalize only the approved stale website-language FAQ correction.
// Exact reviewed Stats additions from production commit 69b3628 (October 30).
export function normalizeReviewedStatsCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // October 30 Stats release: allow only exact reviewed localized additions.
  // Any later edit to these blocks remains visible to the preservation checks.
  for (const [file, insertion] of Object.entries(statsApprovedCopy.insertions)) {
    const route = "/" + file.replace(/index\.html$/, "");
    if (!html.includes(`rel="canonical" href="https://you-owe-me.com${route}"`)) continue;
    html = html.replace(insertion, "").replace(statsApprovedCopy.stylesheet, "");
    const originalMeta = statsApprovedCopy.originalPageMeta[file];
    if (originalMeta) {
      html = html.replace(statsApprovedCopy.updatedPageMeta[file], originalMeta)
        .replace(statsApprovedCopy.updatedDateModified[file], statsApprovedCopy.originalDateModified[file]);
    }
  }
  return html;
}

export function normalizeReviewedGermanRepaymentCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // LOC-01: only the five exact reviewed German guide anchors and two context links.
  html = html.replace("\n              <a href=\"/de/blog/geld-freundlich-zurueckfordern/\">Freundlich um Rückzahlung bitten</a>", "");
  html = html.replaceAll("<a href=\"/de/blog/geld-freundlich-zurueckfordern/\" class=\"lt-cardCta\">Leitfaden für freundliche Erinnerungen lesen</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">Leitfaden für freundliche Erinnerungen lesen (auf Englisch)</a>");
  html = html.replaceAll("<a href=\"/de/blog/geld-freundlich-zurueckfordern/\" class=\"lt-cardCta\">Leitfaden für freundliche Erinnerungen lesen </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">Leitfaden für freundliche Erinnerungen lesen <span class=\"site-locale-fallback\">(auf Englisch)</span></a>");
  html = html.replaceAll("<a href=\"/de/blog/geld-freundlich-zurueckfordern/\">Freundlich an einen offenen Betrag erinnern</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">Freundlich an einen offenen Betrag erinnern (auf Englisch)</a>");
  html = html.replaceAll("<a href=\"/de/blog/geld-freundlich-zurueckfordern/\">Freundlich an einen offenen Betrag erinnern </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">Freundlich an einen offenen Betrag erinnern <span class=\"site-locale-fallback\">(auf Englisch)</span></a>");
  html = html.replaceAll("<a href=\"/de/blog/geld-freundlich-zurueckfordern/\">freundlichen Formulierungen für Zahlungserinnerungen </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">freundlichen Formulierungen für Zahlungserinnerungen <span class=\"site-locale-fallback\">(auf Englisch)</span></a>");
  html = html.replace("\n                <p>Bevor du nachfragst, prüfe die bereits erhaltenen Zahlungen. Hier findest du <a href=\"/de/blog/geld-freundlich-zurueckfordern/\">freundliche Nachrichten für die Rückzahlung</a>, die du an euren aktuellen Stand anpassen kannst.</p>", "");
  html = html.replace("\n              <p>Wenn der offene Betrag feststeht, kannst du <a href=\"/de/blog/geld-freundlich-zurueckfordern/\">eine passende Nachricht auswählen</a>. Berücksichtige dabei die bisherigen Rückzahlungen und eure letzte Absprache.</p>", "");
  return html;
}

export function normalizeReviewedArabicRepaymentCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // LOC-02: exact approved Arabic guide navigation, five retargeted anchors and two context links.
  html = html.replace("\n              <a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">رسائل لطلب السداد بلطف</a>", "");
  html = html.replaceAll("<a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">اقرأ دليل التذكيرات اللطيفة</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">اقرأ دليل التذكيرات اللطيفة (بالإنجليزية)</a>");
  html = html.replaceAll("<a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">قراءة دليل التذكيرات اللطيفة </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">قراءة دليل التذكيرات اللطيفة <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a>");
  html = html.replaceAll("<a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">تذكير شخص بلطف بأنه يدين لك بالمال</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">تذكير شخص بلطف بأنه يدين لك بالمال (بالإنجليزية)</a>");
  html = html.replaceAll("<a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">تذكير شخص بلطف بأنه يدين لك بالمال </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">تذكير شخص بلطف بأنه يدين لك بالمال <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a>");
  html = html.replaceAll("<a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">نماذج التذكير اللطيف بسداد المال </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">نماذج التذكير اللطيف بسداد المال <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a>");
  html = html.replace("\n                <p>قبل المتابعة، راجع الدفعات التي استلمتها. ستجد هنا <a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">رسائل لطلب السداد بلطف</a> يمكنك تعديلها بحسب المبلغ المتبقي واتفاقكما.</p>", "");
  html = html.replace("\n              <p>بعد التأكد من المبلغ المتبقي، اختر <a href=\"/ar/blog/how-to-remind-someone-they-owe-you-money-politely/\">رسالة تناسب الموقف</a>. عدّلها وفق الدفعات المستلمة وآخر اتفاق بينكما.</p>", "");
  return html;
}

export function normalizeReviewedGermanBorrowCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // LOC-03: exact new native navigation link and two parent-authored context paragraphs.
  html = html.replace("\n              <a href=\"/de/blog/freunde-um-geld-bitten/\">Freunde um Geld bitten</a>", "");
  html = html.replace("\n              <p>Noch vor der Auszahlung hilft eine klare Absprache. Hier findest du <a href=\"/de/blog/freunde-um-geld-bitten/\">Nachrichten, mit denen du Freunde um Geld bitten kannst</a>, ohne Druck zu machen.</p>", "");
  html = html.replace("\n<p>Möchtest du dir selbst Geld leihen? Nutze die <a href=\"/de/blog/freunde-um-geld-bitten/\">Nachrichten zum Bitten um Geld</a> und halte eine spätere Zusage getrennt vom tatsächlichen Geldeingang fest.</p>", "");
  return html;
}

export function normalizeReviewedArabicBorrowCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // LOC-04: exact parent-approved native navigation and two context paragraphs.
  html = html.replace("\n              <a href=\"/ar/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\">طلب المال من صديق</a>", "");
  html = html.replace("\n              <p>قبل استلام المال، يساعدك الاتفاق الواضح على تجنب سوء الفهم. إليك <a href=\"/ar/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\">رسائل لطلب المال من صديق</a> دون ضغط.</p>", "");
  html = html.replace("\n<p>هل تريد أن تقترض المال بدلًا من طلب استرجاعه؟ استخدم <a href=\"/ar/blog/how-to-ask-to-borrow-money-from-a-friend-without-making-it-awkward/\">رسائل طلب المال من صديق</a>، وميّز بين الموافقة على الإقراض ووصول المبلغ فعلًا.</p>", "");
  return html;
}

export function normalizeReviewedFrenchBorrowCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  // LOC-05: only exact parent-approved French navigation and two context paragraphs.
  html = html.replace("\n              <a href=\"/fr/blog/comment-demander-de-l-argent-a-un-ami/\">Demander de l’argent à un ami</a>", "");
  html = html.replace("\n              <p>Avant le versement, une demande claire aide à poser les bases de l’accord. Retrouvez des <a href=\"/fr/blog/comment-demander-de-l-argent-a-un-ami/\">messages pour demander de l’argent à un ami</a> sans lui mettre la pression.</p>", "");
  html = html.replace("\n<p>Vous souhaitez emprunter de l’argent plutôt que demander un remboursement ? Consultez les <a href=\"/fr/blog/comment-demander-de-l-argent-a-un-ami/\">messages pour demander un prêt à un ami</a>, puis distinguez son accord de la réception effective de l’argent.</p>", "");
  return html;
}

// LOC-06: exact parent-authored Spanish discovery and the two inward paragraphs.
// Original snapshots remain immutable; any other source delta stays visible.
export function normalizeReviewedSpanishRoommateCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  return html
    .replace('\n              <a href="/es/herramientas/plantilla-gastos-piso-compartido/">Plantilla de gastos del piso compartido</a>', '')
    .replace('\n  <p>Si quieres conservar los gastos del piso y los pagos de varios periodos, utiliza la <a href="/es/herramientas/plantilla-gastos-piso-compartido/">plantilla de gastos para un piso compartido</a>. Incluye Excel y Google Sheets en español.</p>', '')
    .replace('\n  <p>Para los gastos de una vivienda compartida, esta <a href="/es/herramientas/plantilla-gastos-piso-compartido/">plantilla para compañeros de piso</a> separa los gastos originales, los pagos entre personas y el saldo pendiente.</p>', '');
}

// LOC-07: only the exact approved German navigation and two contextual paragraphs.
// Immutable historical snapshots stay pinned; all other source changes remain visible.
export function normalizeReviewedGermanRoommateCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  return html
    .replace("\n              <a href=\"/de/tools/wg-kasse-vorlage/\">WG-Kasse-Vorlage</a>", "")
    .replace("\n  <p>Wenn du WG-Ausgaben und Zahlungen über mehrere Zeiträume festhalten möchtest, nutze die <a href=\"/de/tools/wg-kasse-vorlage/\">WG-Kasse-Vorlage</a>. Sie enthält Excel, Google Sheets und eine einfache CSV-Liste auf Deutsch.</p>", "")
    .replace("            <p>Für gemeinsame Haushaltskosten hilft dir die <a href=\"/de/tools/wg-kasse-vorlage/\">WG-Kasse-Vorlage</a>, ursprüngliche Ausgaben, spätere Zahlungen und offene Beträge getrennt zu halten.</p>\n", "");
}

// LOC-08: exact approved Arabic navigation and two contextual paragraphs only.
// Historical release baselines remain pinned and all other changes stay visible.
export function normalizeReviewedArabicRoommateCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  return html
    .replace("\n              <a href=\"/ar/tools/roommate-expense-tracker-template/\">قالب مصاريف السكن</a>", "")
    .replace("\n  <p>إذا أردت الاحتفاظ بمصاريف السكن والدفعات عبر فترات متعددة، استخدم <a href=\"/ar/tools/roommate-expense-tracker-template/\">قالب مصاريف السكن المشترك</a>. يتضمن <bdi dir=\"ltr\">Excel</bdi> و<bdi dir=\"ltr\">Google Sheets</bdi> وسجل <bdi dir=\"ltr\">CSV</bdi> بسيطًا بالعربية.</p>", "")
    .replace("            <p>لمصاريف المنزل المشتركة، يساعدك <a href=\"/ar/tools/roommate-expense-tracker-template/\">قالب مصاريف السكن المشترك</a> على فصل المصاريف الأصلية والدفعات اللاحقة والمبالغ المتبقية.</p>\n", "");
}

// LOC-09: exact approved French navigation and two contextual paragraphs only.
// Keep every historical release baseline pinned.
export function normalizeReviewedFrenchRoommateCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  return html
    .replace("\n              <a href=\"/fr/outils/tableau-depenses-colocation/\">Dépenses de colocation</a>", "")
    .replace("\n              <p>Pour garder un historique des dépenses et des remboursements d’un mois sur l’autre, utilisez le <a href=\"/fr/outils/tableau-depenses-colocation/\">tableau des dépenses de colocation</a>. Il comprend des versions Excel et Google Sheets en français, ainsi qu’un registre CSV simple.</p>", "")
    .replace("            <p>Pour les dépenses de la maison, le <a href=\"/fr/outils/tableau-depenses-colocation/\">tableau des dépenses de colocation</a> distingue les dépenses d’origine, les remboursements et les montants restants.</p>\n", "");
}

export function normalizeReviewedLanguageCopy(html) {
  html = normalizeReviewedJapaneseHomeIntegration(html);
  html = normalizeReviewedFrenchRoommateCopy(html);
  html = normalizeReviewedArabicRoommateCopy(html);
  html = normalizeReviewedGermanRoommateCopy(html);
  html = normalizeReviewedSpanishRoommateCopy(html);
  html = normalizeReviewedFrenchBorrowCopy(html);
  html = normalizeReviewedArabicBorrowCopy(html);
  html = normalizeReviewedGermanBorrowCopy(html);
  html = normalizeReviewedArabicRepaymentCopy(html);
  html = normalizeReviewedGermanRepaymentCopy(html);
  html = normalizeReviewedStatsCopy(html);
  html = html.replace('The full website is available in English, with selected pages also available in Spanish, German, Arabic and French.', 'Language availability applies to the app; the You Owe Me website is currently available in English only.');
  html = html.replace('Este sitio web ofrece páginas en español, alemán, árabe y francés, además de todos sus contenidos en inglés. Los enlaces a recursos en inglés se indican como tales.', 'Este sitio web ofrece una sección en español; otros recursos siguen disponibles en inglés y se indican como tales.');
  html = html.replace('Die Website bietet ausgewählte Seiten auf Deutsch, Spanisch, Arabisch und Französisch sowie alle Inhalte auf Englisch. Weiterführende Inhalte auf Englisch sind entsprechend gekennzeichnet.', 'Die Website bietet Bereiche auf Deutsch und Spanisch. Weiterführende Inhalte auf Englisch sind entsprechend gekennzeichnet.');
  html = html.replace('يوفّر الموقع صفحات بالعربية والإسبانية والألمانية والفرنسية، إلى جانب جميع محتوياته بالإنجليزية. وتُميَّز الروابط إلى المحتوى الإنجليزي بوضوح.', 'يوفّر الموقع صفحات بالعربية والألمانية والإسبانية، وتُميَّز الروابط إلى المحتوى الإنجليزي بوضوح.');
  // October 27 Groups release: approve only these exact homepage feature-bullet replacements.
  html = html.replace("<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(en inglés)</span></a> para separar contextos; <a href=\"/features/#groups\">Grupos <span class=\"site-locale-fallback\">(en inglés)</span></a> para organizar a las personas dentro de un mismo contexto. Sincronización opcional entre dispositivos y Balance Sync entre dos usuarios</span></li>", "<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(en inglés)</span></a> para registros separados, con sincronización opcional entre dispositivos y Balance Sync entre dos usuarios</span></li>");
  html = html.replace("<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(auf Englisch)</span></a> für getrennte Bereiche; <a href=\"/features/#groups\">Gruppen <span class=\"site-locale-fallback\">(auf Englisch)</span></a> zum Ordnen von Personen innerhalb eines Bereichs. Optionale Synchronisierung zwischen Geräten und Balance Sync zwischen zwei Nutzern</span></li>", "<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(auf Englisch)</span></a> für getrennte Aufzeichnungen, mit optionaler Synchronisierung zwischen Geräten und Balance Sync zwischen zwei Nutzern</span></li>");
  html = html.replace("<li><span><a href=\"/features/#spaces\"><bdi dir=\"ltr\">Spaces</bdi> <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a> لفصل السجلات حسب السياق؛ و<a href=\"/features/#groups\">المجموعات <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a> لتنظيم الأشخاص داخل السياق نفسه. مزامنة اختيارية بين الأجهزة وميزة <bdi dir=\"ltr\">Balance Sync</bdi> بين مستخدمين اثنين</span></li>", "<li><span><a href=\"/features/#spaces\"><bdi dir=\"ltr\">Spaces</bdi> <span class=\"site-locale-fallback\">(بالإنجليزية)</span></a> لسجلات مستقلة، مع مزامنة اختيارية بين الأجهزة وميزة <bdi dir=\"ltr\">Balance Sync</bdi> بين مستخدمين اثنين</span></li>");
  html = html.replace("<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(en anglais)</span></a> pour séparer les contextes ; <a href=\"/features/#groups\">Groupes <span class=\"site-locale-fallback\">(en anglais)</span></a> pour organiser les personnes dans un même contexte. Synchronisation facultative entre appareils et Balance Sync entre deux utilisateurs</span></li>", "<li><span><a href=\"/features/#spaces\">Spaces <span class=\"site-locale-fallback\">(en anglais)</span></a> pour des suivis distincts, avec synchronisation facultative entre appareils et Balance Sync entre deux utilisateurs</span></li>");
  // Keep Arabic bidi labels inside one flex item, without changing accepted words.
  html = html.replace('<li><span>تذكيرات ورسائل متابعة مع <bdi dir="ltr">Money Conversations</bdi></span></li>', '<li>تذكيرات ورسائل متابعة مع <bdi dir="ltr">Money Conversations</bdi></li>');
  html = html.replace('<li><span>فائدة بنسبة مئوية أو بمبلغ ثابت، مع تصدير <bdi dir="ltr">CSV</bdi></span></li>', '<li>فائدة بنسبة مئوية أو بمبلغ ثابت، مع تصدير <bdi dir="ltr">CSV</bdi></li>');
  // October 27 outreach pages: allow only the approved new Spanish discovery and context links.
  html = html.replace("                <a href=\"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\" class=\"lt-resourceShelfLink\">\n                  <strong>Cómo pedir dinero prestado a un amigo</strong>\n                  <span>Mensajes para explicar lo que necesitas, acordar la devolución y dejar espacio para decir que no.</span>\n                </a>\n", "");
  html = html.replace("            <p>Si todavía no hay un préstamo y quieres pedirlo, consulta los <a href=\"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\">mensajes para pedir dinero prestado a un amigo</a>. Empieza el registro del dinero recibido cuando el préstamo se haga efectivo.</p>\n", "");
  html = html.replace("          <p>¿Aún necesitas hablar del préstamo? Estos <a href=\"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\">ejemplos para pedir dinero prestado a un amigo</a> te ayudan a plantear el importe y la devolución antes de registrarlos.</p>\n\n", "");
  html = html.replace("\n              <a href=\"/es/blog/como-pedir-dinero-prestado-a-un-amigo/\">Cómo pedir dinero prestado a un amigo: mensajes y ejemplos</a>", "");
  // These two Spanish pages received approved context links on October 27; publication dates stay intact.
  if (html.includes('rel="canonical" href="https://you-owe-me.com/es/blog/como-llevar-el-control-de-quien-te-debe-dinero/"') || html.includes('rel="canonical" href="https://you-owe-me.com/es/soluciones/seguimiento-de-prestamos-personales/"') || html.includes('rel="canonical" href="https://you-owe-me.com/es/soluciones/app-para-registrar-dinero-adeudado/"')) {
    html = html.replace('"dateModified": "2026-10-27"', '"dateModified": "2026-10-20"')
      .replace('property="article:modified_time" content="2026-10-27"', 'property="article:modified_time" content="2026-10-20"')
      .replace('Actualizado el <time datetime="2026-10-27">27 de octubre de 2026</time>', 'Actualizado el <time datetime="2026-10-20">20 de octubre de 2026</time>');
  }
  // October 27 repayment guide: normalize only approved new Spanish discovery/context links.
  html = html.replace("                <a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\" class=\"lt-resourceShelfLink\">\n                  <strong>Mensajes para pedir que te devuelvan dinero</strong>\n                  <span>Elige un recordatorio, revisa los pagos recibidos y pide una fecha con claridad.</span>\n                  <span>Ver los mensajes</span>\n                </a>\n", "");
  html = html.replace("            <p>Cuando tengas claro el saldo, puedes adaptar uno de estos <a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\">mensajes para pedir que te devuelvan dinero</a> antes de escribir a la otra persona.</p>\n", "");
  html = html.replace("            <p>Para preparar un recordatorio con el importe correcto, consulta la guía de <a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\">mensajes para pedir una devolución</a>.</p>\n", "");
  html = html.replace("\n              <a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\">Cómo pedir que te devuelvan dinero: mensajes y ejemplos</a>", "");
  // Existing locale generator retargets only these three exact authored anchor forms (five occurrences).
  html = html.replaceAll("<a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\">cómo recordar a alguien que te debe dinero con amabilidad</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">cómo recordar a alguien que te debe dinero con amabilidad (en inglés)</a>");
  html = html.replaceAll("<a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\" class=\"lt-cardCta\">Leer la guía de recordatorios amables</a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\" class=\"lt-cardCta\">Leer la guía de recordatorios amables (en inglés)</a>");
  html = html.replaceAll("<a href=\"/es/blog/como-pedir-que-te-devuelvan-dinero/\">mensajes amables para recordar un pago pendiente </a>", "<a href=\"/blog/how-to-remind-someone-they-owe-you-money-politely/\">mensajes amables para recordar un pago pendiente <span class=\"site-locale-fallback\">(en inglés)</span></a>");
  return html;
}
