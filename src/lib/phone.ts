/**
 * "+91 98400-12345", "098400 12345" and "9840012345" are one phone. The last ten digits tell Indian
 * numbers apart, however they were typed.
 */
export function samePhoneKey(phone: string): string {
  return phone.replace(/\D/g, "").slice(-10);
}
