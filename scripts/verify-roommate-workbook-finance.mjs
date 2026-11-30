// Actual workbook-engine regressions. Run with the bundled artifact-tool runtime;
// the input workbook is read-only and every scenario exists only in memory.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { FileBlob, SpreadsheetFile } from "@oai/artifact-tool";

const [inputPath, qaDir] = process.argv.slice(2);
assert.ok(inputPath, "Usage: verify-roommate-workbook-finance.mjs <workbook.xlsx> [qa-dir]");
const workbook = await SpreadsheetFile.importXlsx(await FileBlob.load(inputPath));
const setup = workbook.worksheets.getItem("Setup");
const expenses = workbook.worksheets.getItem("Expenses");
const repayments = workbook.worksheets.getItem("Repayments");
const summary = workbook.worksheets.getItem("Summary");
const names = ["Maya", "Alex", "Sam", "Jo", "Lee", "Kai"];
const ready = "Ready: current positions balance to 0.00.";
const results = [];
const scalar = (sheet, cell) => sheet.getRange(cell).values[0][0];
const cents = value => {
  assert.equal(typeof value, "number", `Expected calculated number, got ${JSON.stringify(value)}`);
  assert.ok(Number.isFinite(value));
  const minor = Math.round(value * 100);
  return Object.is(minor, -0) ? 0 : minor;
};

function reset(count = 3, openings = []) {
  setup.getRange("B9:C14").values = names.map((name, i) => [i < count ? name : null, openings[i] ?? 0]);
  expenses.getRange("A5:S204").clear({ applyTo: "contents" });
  repayments.getRange("A5:E204").clear({ applyTo: "contents" });
}
function expense(row, amount, payer = "Maya", included = [0, 1, 2], custom) {
  expenses.getRange(`A${row}:S${row}`).values = [[
    new Date("2026-05-01T00:00:00Z"), "Shared cost", "Other", amount, payer,
    custom ? "Custom agreed shares" : "Equal among included roommates",
    ...names.map((_, i) => included.includes(i) ? "Yes" : "No"),
    ...names.map((_, i) => custom?.[i] ?? null), null,
  ]];
}
function payment(row, from, to, amount) {
  repayments.getRange(`A${row}:E${row}`).values = [[new Date("2026-05-02T00:00:00Z"), from, to, amount, null]];
}
function expectedShares(totalCents, included) {
  // Independent integer arithmetic, not a parser or evaluator of Excel formulas.
  const q = Math.floor(totalCents / included.length), r = totalCents % included.length;
  return names.map((_, i) => {
    const ordinal = included.indexOf(i);
    return ordinal < 0 ? 0 : q + (ordinal >= included.length - r ? 1 : 0);
  });
}
function transfers() {
  return summary.getRange("A23:C27").values.filter(row => row[0] && row[1]);
}
function checkPositions(expected) {
  workbook.recalculate();
  assert.equal(scalar(summary, "B17"), ready, JSON.stringify({setup:scalar(setup,"A17"),expenses:expenses.getRange("Z5:Z8").values,repayments:repayments.getRange("F5:F8").values}));
  assert.deepEqual(summary.getRange(`G5:G${4 + expected.length}`).values.map(row => cents(row[0])), expected);
  assert.equal(cents(scalar(summary, "B16")), 0);
  const remaining = [...expected];
  for (const [from, to, amount] of transfers()) {
    const debtor = names.indexOf(from), creditor = names.indexOf(to), value = cents(amount);
    assert.ok(value > 0 && remaining[debtor] < 0 && remaining[creditor] > 0);
    remaining[debtor] += value; remaining[creditor] -= value;
  }
  assert.deepEqual(remaining, expected.map(() => 0), "Suggested transfers must settle every cent");
}
function reject(kind, field, value) {
  reset(2);
  if (kind === "expense") expense(5, value, "Maya", [0, 1]);
  if (kind === "repayment") payment(5, "Alex", "Maya", value);
  if (kind === "opening") setup.getRange("C9:C10").values = [[value], [typeof value === "number" ? -value : 0]];
  workbook.recalculate();
  assert.notEqual(scalar(kind === "expense" ? expenses : kind === "repayment" ? repayments : setup, field), "Ready");
  assert.notEqual(scalar(summary, "B17"), ready);
  assert.equal(transfers().length, 0, "Invalid inputs must not produce settlement suggestions");
}
async function run(name, check) {
  await check(); results.push(name); console.log(`PASS ${name}`);
}
async function render(name, sheetName, range) {
  if (!qaDir) return;
  const blob = await workbook.render({ sheetName, range, scale: 1, format: "png" });
  await fs.writeFile(path.join(qaDir, `${name}.png`), new Uint8Array(await blob.arrayBuffer()));
}
if (qaDir) await fs.mkdir(qaDir, { recursive: true });

await run("empty setup remains incomplete; valid setup with blank rows is exactly settled", () => {
  assert.notEqual(scalar(summary,"B17"),ready);
  assert.equal(transfers().length,0);
  reset(); checkPositions([0,0,0]);
  assert.equal(scalar(summary,"H5"),"Settled");
  assert.equal(scalar(summary,"A29"),"No settlement transfer is needed.");
  expenses.getRange("B5").values = [["Unfinished cost"]]; workbook.recalculate();
  assert.notEqual(scalar(summary,"B17"),ready);
  assert.equal(transfers().length,0);
});
await run("three shared expenses and an actual partial repayment", async () => {
  reset(); expense(5, 1800); expense(6, 60, "Alex"); expense(7, 120, "Sam"); payment(5, "Alex", "Maya", 200);
  checkPositions([94000, -40000, -54000]);
  assert.equal(cents(scalar(summary, "B13")), 198000);
  assert.deepEqual(transfers().map(([from,to,amount]) => [from,to,cents(amount)]), [["Alex","Maya",40000],["Sam","Maya",54000]]);
  await render("summary-example", "Summary", "A4:H18");
});
await run("multiple partial repayments and both directions remain separate", () => {
  payment(6, "Alex", "Maya", 25); payment(7, "Maya", "Sam", 10);
  checkPositions([92500, -37500, -55000]);
});
await run("one manual carry then a new 90 bill, without copying old rows", () => {
  reset(3, [940, -400, -540]); expense(5, 90, "Alex");
  checkPositions([91000, -34000, -57000]);
});
for (let count = 2; count <= 6; count++) await run(`nonnegative exact tiny equal shares for ${count} roommates`, () => {
  reset(count); const included = Array.from({ length: count }, (_, i) => i);
  expense(5, .03, "Maya", included); workbook.recalculate();
  assert.equal(scalar(expenses, "Z5"), "Ready");
  const shares = expenses.getRange("T5:Y5").values[0].map(cents);
  assert.deepEqual(shares, expectedShares(3, included));
  assert.equal(shares.reduce((a,b) => a+b,0),3);
  assert.ok(shares.every(value => value >= 0));
  checkPositions(shares.slice(0, count).map((share, i) => (i === 0 ? 3 : 0) - share));
});
await run("one cent and uneven larger splits allocate remainder to last included people", async () => {
  for (const total of [1, 1000, 1001]) {
    reset(6); expense(5, total / 100, "Maya", [0, 2, 5]); workbook.recalculate();
    const shares = expenses.getRange("T5:Y5").values[0].map(cents);
    assert.deepEqual(shares, expectedShares(total, [0, 2, 5]));
    checkPositions(shares.map((share, i) => (i === 0 ? total : 0) - share));
  }
  await render("expense-shares", "Expenses", "M4:Z7");
});
await run("agreed custom shares include zero and exclude an unused person", () => {
  reset(); expense(5, 10, "Alex", [0, 1], [0, 10]);
  checkPositions([0, 0, 0]);
  assert.deepEqual(expenses.getRange("T5:Y5").values[0].map(cents), [0,1000,0,0,0,0]);
  reset(); expense(5,1,"Maya",[1,2]); checkPositions([100,-50,-50]);
});
await run("one cent stays open, creates a transfer, then settles after actual repayment", async () => {
  reset(2, [.01,-.01]); checkPositions([1,-1]);
  assert.equal(scalar(summary, "H5"), "Should receive 0.01");
  assert.equal(scalar(summary, "H6"), "Owes 0.01");
  assert.deepEqual(transfers(), [["Alex","Maya",.01]]);
  await render("summary-one-cent", "Summary", "A4:H18");
  payment(5, "Alex", "Maya", .01); checkPositions([0,0]);
  assert.equal(scalar(summary, "H5"), "Settled");
  assert.equal(scalar(summary, "A29"), "No settlement transfer is needed.");
});
await run("a one-cent household imbalance cannot pass the opening check", () => {
  reset(2, [.01,0]); workbook.recalculate();
  assert.match(scalar(setup, "A17"), /Opening positions do not balance/);
  assert.notEqual(scalar(summary, "B17"), ready); assert.equal(transfers().length, 0);
});
await run("positive whole-cent maximum accepted, larger and malformed monetary inputs rejected", async () => {
  reset(2); expense(5,9999999999.99,"Maya",[0,1]); workbook.recalculate();
  assert.equal(scalar(expenses,"Z5"),"Ready");
  checkPositions([500000000000,-500000000000]);
  reset(2,[9999999999.99,-9999999999.99]); checkPositions([999999999999,-999999999999]);
  payment(5,"Alex","Maya",9999999999.99); checkPositions([0,0]);
  assert.equal(scalar(repayments,"F5"),"Ready");
  reset(2); expense(5,9999999999.99,"Maya",[0,1],[9999999999.99,0]); checkPositions([0,0]);
  for (const value of [-1,0,1.001,"bad",10000000000,1e20]) {
    reject("expense","Z5",value); reject("repayment","F5",value);
  }
  for (const value of [1.001,"bad",10000000000,1e20]) reject("opening","A17",value);
  await render("opening-error", "Setup", "A8:F18");
  reject("expense","Z5",1.001);
  await render("expense-error", "Expenses", "T4:Z7");
});
await run("custom subcents, negatives, excess and incorrect totals block settlement", () => {
  for (const custom of [[1.001,8.999],[-1,11],[10000000000,0],[4,5]]) {
    reset(2); expense(5,10,"Maya",[0,1],custom); workbook.recalculate();
    assert.notEqual(scalar(expenses,"Z5"),"Ready");
    assert.notEqual(scalar(summary,"B17"),ready); assert.equal(transfers().length,0);
  }
});
await run("all 200 expense and repayment rows retain exact cent totals at the amount limit", () => {
  reset(2);
  expenses.getRange("A5:S204").values = Array.from({length:200}, () => [
    new Date("2026-05-01T00:00:00Z"),"Shared cost","Other",9999999999.99,"Maya",
    "Equal among included roommates","Yes","Yes","No","No","No","No",
    null,null,null,null,null,null,null,
  ]);
  repayments.getRange("A5:E204").values = Array.from({length:200}, () => [new Date("2026-05-02T00:00:00Z"),"Alex","Maya",5000000000,null]);
  checkPositions([0,0]);
  assert.equal(cents(scalar(summary,"B13")),199999999999800);
  assert.equal(cents(scalar(summary,"B15")),100000000000000);
});
await run("input row 204 remains live; blank/missing input and duplicate names cannot settle", () => {
  reset(2); expense(204,1,"Maya",[0,1]); checkPositions([50,-50]);
  reset(2); payment(204,"Alex","Maya",.01); checkPositions([-1,1]);
  reset(2); expense(5,null,"Maya",[0,1]); workbook.recalculate();
  assert.notEqual(scalar(expenses,"Z5"),"Ready"); assert.notEqual(scalar(summary,"B17"),ready);
  reset(2); setup.getRange("B10").values = [["Maya"]]; workbook.recalculate();
  assert.match(scalar(setup,"A17"),/unique/); assert.notEqual(scalar(summary,"B17"),ready);
});
reset(); workbook.recalculate();
const errors = await workbook.inspect({kind:"match",searchTerm:"#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!",options:{useRegex:true,maxResults:20},maxChars:2000});
const report = {input:path.resolve(inputPath),scenarios:results.length,passed:results,errorScan:errors.ndjson,inputFileNeverWritten:true};
if (qaDir) await fs.writeFile(path.join(qaDir,"finance-verification.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify(report,null,2));
