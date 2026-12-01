import assert from "node:assert/strict";
import test from "node:test";

import {
  IPHONE_HANDOFF_OFFER_VIEWED_EVENT,
  IPHONE_HANDOFF_REQUESTED_EVENT,
  IPHONE_QR_VIEWED_EVENT,
  bindIphoneHandoffAnalytics,
} from "./iphone-handoff-analytics-bridge.mjs";

function createEventTarget() {
  const listeners = new Map();
  return {
    addEventListener(name, listener) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(listener);
    },
    emit(type, detail) {
      for (const listener of listeners.get(type) || []) listener({ type, detail });
    },
  };
}

test("maps only approved handoff events and cta_location into the logger", () => {
  const eventTarget = createEventTarget();
  const logged = [];
  const trackEvent = (name, params) => logged.push({ name, params });

  assert.equal(bindIphoneHandoffAnalytics({ eventTarget, trackEvent }), true);
  assert.equal(bindIphoneHandoffAnalytics({ eventTarget, trackEvent }), false, "the bridge binds once");

  eventTarget.emit(IPHONE_HANDOFF_OFFER_VIEWED_EVENT, {
    cta_location: "homepage_iphone_handoff",
    invented_parameter: "not forwarded",
  });
  eventTarget.emit(IPHONE_HANDOFF_REQUESTED_EVENT, {
    cta_location: "roommate_template_iphone_handoff",
    event_name: "not caller-controlled",
  });
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {
    cta_location: "split_result_iphone_handoff",
    result: "not forwarded",
  });
  for (const ctaLocation of [
    "money_owed_hero_iphone_handoff",
    "roommate_calculator_iphone_handoff",
    "payment_plan_results_iphone_handoff",
    "polite_reminder_post_copy_iphone_handoff",
    "friend_borrow_story_iphone_handoff",
    "homepage_story_iphone_handoff",
    "roommate_expense_story_iphone_handoff",
    "personal_loan_example_iphone_handoff",
  ]) {
    eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {
      cta_location: ctaLocation,
      invented_parameter: "not forwarded",
    });
  }
  eventTarget.emit(IPHONE_HANDOFF_OFFER_VIEWED_EVENT, { cta_location: "unapproved" });
  eventTarget.emit("youoweme:iphone-handoff-unknown", { cta_location: "homepage_iphone_handoff" });

  assert.deepEqual(logged, [
    {
      name: "uomi_web_iphone_handoff_offer_viewed",
      params: { cta_location: "homepage_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_handoff_requested",
      params: { cta_location: "roommate_template_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "split_result_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "money_owed_hero_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "roommate_calculator_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "payment_plan_results_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "polite_reminder_post_copy_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "friend_borrow_story_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "homepage_story_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "roommate_expense_story_iphone_handoff" },
    },
    {
      name: "uomi_web_iphone_qr_viewed",
      params: { cta_location: "personal_loan_example_iphone_handoff" },
    },
  ]);
});

test('the borrowing post-copy handoff uses only existing event names and its fixed approved location', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'friend_borrow_post_copy_iphone_handoff', amount: 120, description: 'private reason', message: 'private message', rows: [{amount: 40}], ref: 'private ref', event_name: 'caller-chosen'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'friend_borrow_post_copy_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'friend_borrow_post_copy_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'friend_borrow_post_copy_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'friend_borrow_post_copy_iphone_handoff'}},
  ]);
});

test('the first-request handoff logs only its approved location, never copied messages or financial details', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'payback_request_iphone_handoff', amount: 90, name: 'Private name', message: 'Private copied text', balance: 90, payments: [30], event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'payback_request_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'payback_request_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'payback_request_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'payback_request_iphone_handoff'}},
  ]);
});

test('the family help handoff keeps the existing event names and discards every message and amount field', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'family_help_iphone_handoff', amount: 720, repayment: 200, name: 'Synthetic private name', text: 'Do not log', copy_type: 'record', id: 'do-not-forward'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'family_help_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'family_help_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'family_help_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'family_help_iphone_handoff'}},
  ]);
});

test('the running balance article handoff logs only its exact approved location and no ledger data', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'running_balance_article_iphone_handoff', amount: 60, balance: -16, name: 'Synthetic person', repayments: [25], ledger: [{private: 'not forwarded'}], event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'running_balance_article_iphone_handoff_unapproved'});
  eventTarget.emit('caller-controlled', {cta_location: 'running_balance_article_iphone_handoff'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'running_balance_article_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'running_balance_article_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'running_balance_article_iphone_handoff'}},
  ]);
});

test('the personal loan tracker handoff discards private record fields and permits only the exact location', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'personal_loan_tracker_iphone_handoff', amount: 850, note: 'Synthetic private note', name: 'Private person', repayments: [150,300], loan: 'Private loan', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'personal_loan_tracker_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'personal_loan_tracker_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'personal_loan_tracker_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'personal_loan_tracker_iphone_handoff'}},
  ]);
});

test('the confrontation article handoff keeps existing event names and rejects private copied details', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'confront_money_iphone_handoff', name: 'Synthetic private person', amount: 80, paid: 25, message: 'Private draft not logged', template_id: 'private-id', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'confront_money_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'confront_money_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'confront_money_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'confront_money_iphone_handoff'}},
  ]);
});

test('the repeated borrowing article handoff retains only its approved location', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'friend_borrowing_iphone_handoff', name: 'Synthetic private person', amount: 65, requested: 50, message: 'Private boundary draft', template_id: 'private-id', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'friend_borrowing_iphone_handoff_unapproved'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'friend_borrowing_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'friend_borrowing_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'friend_borrowing_iphone_handoff'}},
  ]);
});


test('the group payback handoff forwards only its approved location and no group or financial data', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'group_payback_iphone_handoff', name: 'Synthetic private person', amount: 360, paid: 150, people: ['Private name'], message: 'Private copied update', template_id: 'caller-controlled', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'group_payback_iphone_handoff_unapproved'});
  eventTarget.emit('caller-controlled', {cta_location: 'group_payback_iphone_handoff'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'group_payback_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'group_payback_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'group_payback_iphone_handoff'}},
  ]);
});


test('the record guide handoff forwards only its fixed location and no copied record fields', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'keep_track_money_iphone_handoff', person: 'Synthetic private name', amount: 80, repaid: 30, currency: '$', record: 'Private copied note', message: 'Private confirmation', template_id: 'caller-controlled', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'keep_track_money_iphone_handoff_unapproved'});
  eventTarget.emit('caller-controlled', {cta_location: 'keep_track_money_iphone_handoff'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'keep_track_money_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'keep_track_money_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'keep_track_money_iphone_handoff'}},
  ]);
});


test('the running balance calculator handoff retains only its fixed location and no ledger entries', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'running_balance_calculator_iphone_handoff', person: 'Synthetic private person', amount: 42, balance: 8, percent: 50, entries: [{note: 'Private record', amount: 42}], currency: '$', summary: 'Private copied summary', event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'running_balance_calculator_iphone_handoff_unapproved'});
  eventTarget.emit('caller-controlled', {cta_location: 'running_balance_calculator_iphone_handoff'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'running_balance_calculator_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'running_balance_calculator_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'running_balance_calculator_iphone_handoff'}},
  ]);
});


test('the couple calculator handoff forwards only its fixed location and no income or balance fields', () => {
  const eventTarget = createEventTarget(), logged = [];
  bindIphoneHandoffAnalytics({eventTarget, trackEvent: (name, params) => logged.push({name, params})});
  for (const event of [IPHONE_HANDOFF_OFFER_VIEWED_EVENT, IPHONE_HANDOFF_REQUESTED_EVENT, IPHONE_QR_VIEWED_EVENT]) {
    eventTarget.emit(event, {cta_location: 'couple_balance_calculator_iphone_handoff', name: 'Synthetic private person', income: 4321, amount: 86, balance: 16, percent: 60, currency: '$', date: '2026-01-01', note: 'Private context', summary: 'Private copied summary', state: {rows: [86, 60]}, event_name: 'caller-controlled'});
  }
  eventTarget.emit(IPHONE_QR_VIEWED_EVENT, {cta_location: 'couple_balance_calculator_iphone_handoff_unapproved'});
  eventTarget.emit('caller-controlled', {cta_location: 'couple_balance_calculator_iphone_handoff'});
  assert.deepEqual(logged, [
    {name: 'uomi_web_iphone_handoff_offer_viewed', params: {cta_location: 'couple_balance_calculator_iphone_handoff'}},
    {name: 'uomi_web_iphone_handoff_requested', params: {cta_location: 'couple_balance_calculator_iphone_handoff'}},
    {name: 'uomi_web_iphone_qr_viewed', params: {cta_location: 'couple_balance_calculator_iphone_handoff'}},
  ]);
});
