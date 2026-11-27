import { formatThai } from "@/utils/thaiTime";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useMemo } from "react";

// internal imports
import { SidebarContext } from "@/context/SidebarContext";
import LanguageServices from "@/services/LanguageServices";
import SettingServices from "@/services/SettingServices";
import { currencyMap } from "@/utils/currency";

const useUtilsFunction = () => {
  const { lang } = useContext(SidebarContext);
  const queryClient = useQueryClient();

  // =========== GLOBAL SETTING ===========
  const {
    data: globalSetting,
    error,
    isLoading: loading,
  } = useQuery({
    queryKey: ["globalSetting"],
    queryFn: SettingServices.getGlobalSetting,
    staleTime: 1000 * 60 * 20,
    gcTime: 1000 * 60 * 25,
  });

  // =========== LANGUAGES ===========
  const {
    data: languages,
    error: langError,
    isLoading: langLoading,
  } = useQuery({
    queryKey: ["languages"],
    queryFn: LanguageServices.getShowingLanguage,
    staleTime: 1000 * 60 * 20,
  });

  // =========== REFRESH GLOBAL SETTING ===========
  const refreshGlobalSetting = async (updateFn) => {
    await updateFn();
    await queryClient.invalidateQueries({ queryKey: ["globalSetting"] });
  };

  // =========== DATE FORMATTERS ===========
  const showTimeFormat = (data, timeFormat) => {
    return formatThai(data, timeFormat);
  };

  const showDateFormat = (data) => {
    return formatThai(data, globalSetting?.default_date_format || "YYYY-MM-DD");
  };

  const showDateTimeFormat = (data) => {
    return formatThai(
      data,
      `${globalSetting?.default_date_format || "YYYY-MM-DD"} h:mm A`,
    );
  };

  // =========== NUMBER FORMATTERS ===========
  const getNumber = (value = 0) => {
    return Number(parseFloat(value || 0).toFixed(2));
  };

  const getNumberTwo = (value = 0) => {
    return parseFloat(value || 0).toFixed(globalSetting?.floating_number || 2);
  };

  // =========== TRANSLATION ===========
  const showingTranslateValue = useMemo(() => {
    return (data) => {
      if (!data || typeof data !== "object") return "";

      const value =
        data?.[lang] ||
        data?.[globalSetting?.default_language] ||
        data?.en ||
        Object.values(data).find((v) => v); // fallback กันสุดท้าย

      return value || "";
    };
  }, [lang, globalSetting?.default_language]);

  // =========== HELPERS ===========
  const showingImage = (data) => {
    return data !== undefined && data;
  };

  const showingUrl = (data) => {
    return data !== undefined ? data : "!#";
  };

  // =========== FIXED CURRENCY  ===========
  const currency =
    currencyMap?.[globalSetting?.default_currency] ||
    globalSetting?.default_currency ||
    "฿";

  return {
    // query states
    error,
    loading,
    langError,
    langLoading,
    languages,
    globalSetting,

    // currency (FIXED)
    currency,

    // utils
    getNumber,
    getNumberTwo,
    showTimeFormat,
    showDateFormat,
    showDateTimeFormat,
    showingImage,
    showingUrl,
    showingTranslateValue,

    // refresh
    refreshGlobalSetting,
  };
};

export default useUtilsFunction;
