import i18n from "i18next";
import Cookies from "js-cookie";
import { initReactI18next } from "react-i18next";

import en from "@/utils/translation/en.json";
import de from "@/utils/translation/de.json";
import bn from "@/utils/translation/bn.json";
import hi from "@/utils/translation/hi.json";
import th from "@/utils/translation/th.json";

const lang = Cookies.get("i18next") || "th";

Cookies.set("i18next", lang);

i18n.use(initReactI18next).init({
  resources: {
    th: { translation: th },
    en: { translation: en },
    de: { translation: de },
    bn: { translation: bn },
    hi: { translation: hi },
  },
  debug: true,
  lng: lang,
  fallbackLng: "th",
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
