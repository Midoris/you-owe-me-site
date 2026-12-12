export const IPHONE_HANDOFF_OFFER_VIEWED_EVENT = "youoweme:iphone-handoff-offer-viewed";
export const IPHONE_HANDOFF_REQUESTED_EVENT = "youoweme:iphone-handoff-requested";
export const IPHONE_QR_VIEWED_EVENT = "youoweme:iphone-qr-viewed";

const LOCATION_VALUES = new Set([
  "homepage_iphone_handoff",
  "roommate_template_iphone_handoff",
  "roommate_move_in_iphone_handoff",
  "tutor_payment_tracker_iphone_handoff",
  "loan_import_tutorial_iphone_handoff",
  "es_friend_borrow_iphone_handoff",
  "es_repayment_reminder_iphone_handoff",
  "fr_repayment_iphone_handoff",
  "ja_repayment_iphone_handoff",
  "pt_repayment_iphone_handoff",
  "it_repayment_iphone_handoff",
  "pl_repayment_iphone_handoff",
  "it_borrow_iphone_handoff",
  "it_roommate_template_iphone_handoff",
  "pt_borrow_iphone_handoff",
  "ja_borrow_iphone_handoff",
  "ja_roommate_template_iphone_handoff",
  "pt_roommate_template_iphone_handoff",
  "de_repayment_iphone_handoff",
  "ar_repayment_iphone_handoff",
  "de_borrow_iphone_handoff",
  "ar_borrow_iphone_handoff",
  "fr_borrow_iphone_handoff",
  "es_roommate_template_iphone_handoff",
  "de_roommate_template_iphone_handoff",
  "ar_roommate_template_iphone_handoff",
  "fr_roommate_template_iphone_handoff",
  "split_result_iphone_handoff",
  "money_owed_hero_iphone_handoff",
  "roommate_calculator_iphone_handoff",
  "payment_plan_results_iphone_handoff",
  "polite_reminder_post_copy_iphone_handoff",
  "polite_no_balance_iphone_handoff",
  "friend_borrow_story_iphone_handoff",
  "friend_borrow_post_copy_iphone_handoff",
  "homepage_story_iphone_handoff",
  "roommate_expense_story_iphone_handoff",
  "personal_loan_example_iphone_handoff",
  "co_parent_tracker_iphone_handoff",
  "payback_request_iphone_handoff",
  "family_help_iphone_handoff",
  "running_balance_article_iphone_handoff",
  "personal_loan_tracker_iphone_handoff",
  "confront_money_iphone_handoff",
  "friend_borrowing_iphone_handoff",
  "group_payback_iphone_handoff",
  "keep_track_money_iphone_handoff",
  "running_balance_calculator_iphone_handoff",
  "couple_balance_calculator_iphone_handoff",
]);

const FIREBASE_EVENTS = {
  [IPHONE_HANDOFF_OFFER_VIEWED_EVENT]: "uomi_web_iphone_handoff_offer_viewed",
  [IPHONE_HANDOFF_REQUESTED_EVENT]: "uomi_web_iphone_handoff_requested",
  [IPHONE_QR_VIEWED_EVENT]: "uomi_web_iphone_qr_viewed",
};

export function bindIphoneHandoffAnalytics({ eventTarget, trackEvent }) {
  if (!eventTarget || typeof eventTarget.addEventListener !== "function" || typeof trackEvent !== "function") return false;
  if (eventTarget.__youOweMeIphoneHandoffAnalyticsBound) return false;

  eventTarget.__youOweMeIphoneHandoffAnalyticsBound = true;
  const onHandoffEvent = function (event) {
    const detail = event && event.detail ? event.detail : {};
    const eventName = FIREBASE_EVENTS[event.type];
    const ctaLocation = typeof detail.cta_location === "string" ? detail.cta_location : "";
    if (!eventName || !LOCATION_VALUES.has(ctaLocation)) return;
    void trackEvent(eventName, { cta_location: ctaLocation });
  };

  eventTarget.addEventListener(IPHONE_HANDOFF_OFFER_VIEWED_EVENT, onHandoffEvent);
  eventTarget.addEventListener(IPHONE_HANDOFF_REQUESTED_EVENT, onHandoffEvent);
  eventTarget.addEventListener(IPHONE_QR_VIEWED_EVENT, onHandoffEvent);
  return true;
}
