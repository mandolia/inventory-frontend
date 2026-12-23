import type { actions as en } from "../en/actions";

export const actions: typeof en = {
  loginRequired: "ईमेल और पासवर्ड आवश्यक हैं।",
  loginFailed: "लॉगिन विफल रहा।",
  fixFields: "कृपया चिह्नित फ़ील्ड ठीक करें।",
  imageType: "छवि JPEG, PNG, WebP या GIF होनी चाहिए",
  imageSize: "छवि {mb} MB या उससे छोटी होनी चाहिए",
  invalidSale: "अमान्य बिक्री",
};
