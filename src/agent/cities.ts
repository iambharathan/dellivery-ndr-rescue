/**
 * The ten cities the TMS delivers to, by the first three digits of the pincode. Taken from the 2,000
 * parcels of the pilot. The pincode check of the TMS says whether we deliver, but not to which city.
 */
const CITY_OF: Record<string, string> = {
  "110": "Delhi",
  "226": "Lucknow",
  "302": "Jaipur",
  "400": "Mumbai",
  "411": "Pune",
  "500": "Hyderabad",
  "560": "Bengaluru",
  "600": "Chennai",
  "641": "Coimbatore",
  "800": "Patna",
};

const NAMES: Record<string, string> = {
  Bengaluru: "bengaluru, bangalore, बेंगलुरु, बैंगलोर, பெங்களூரு, பெங்களூர்",
  Chennai: "chennai, madras, चेन्नई, சென்னை",
  Coimbatore: "coimbatore, kovai, कोयंबटूर, கோயம்புத்தூர், கோவை",
  Delhi: "delhi, new delhi, दिल्ली, नई दिल्ली, டெல்லி",
  Hyderabad: "hyderabad, हैदराबाद, ஹைதராபாத்",
  Jaipur: "jaipur, जयपुर, ஜெய்ப்பூர்",
  Lucknow: "lucknow, लखनऊ, லக்னோ",
  Mumbai: "mumbai, bombay, मुंबई, மும்பை",
  Patna: "patna, पटना, பாட்னா",
  Pune: "pune, poona, पुणे, புனே",
};
const BY_NAME = new Map(Object.entries(NAMES).flatMap(([city, all]) => all.split(", ").map((name) => [name, city])));

export function cityOfPincode(pincode: string): string | null {
  return CITY_OF[pincode.slice(0, 3)] ?? null;
}

/** The city, when the text is nothing but a city name. */
export function cityNamed(text: string): string | null {
  return BY_NAME.get(text.trim().toLowerCase()) ?? null;
}
