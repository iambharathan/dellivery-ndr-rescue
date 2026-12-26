/** Why a delivery fails: the codes of the TMS, in the words of the customer. */
export const REASONS = [
  { code: "CUSTOMER_NOT_REACHABLE", text: "Nobody opened the door" },
  { code: "ADDRESS_ISSUE", text: "The address was not complete" },
  { code: "COD_NOT_READY", text: "You had no cash at home" },
  { code: "FUTURE_DELIVERY_REQUESTED", text: "You asked for a later day" },
  { code: "CUSTOMER_REFUSED", text: "You did not want it any more" },
] as const;
