// Show every date/time in Thailand time (Asia/Bangkok), no matter the admin's browser timezone.
// Display/grouping only: compare instants (expired?, countdowns, windows) with the original values.
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";

dayjs.extend(utc);
dayjs.extend(timezone);

export const TH_TZ = "Asia/Bangkok";

// dayjs(value).tz(...) keeps the instant and only changes how it is shown.
// (dayjs.tz(value, TH_TZ) re-interprets the digits as Thai wall-clock time — only for naive input strings.)
export const toThai = (value) => dayjs(value).tz(TH_TZ);

export const formatThai = (value, format = "YYYY-MM-DD") => {
  if (value === null || value === undefined || value === "") return "";
  const date = dayjs(value);
  return date.isValid() ? date.tz(TH_TZ).format(format) : "";
};

// "YYYY-MM-DD" of the Thai calendar day
export const thaiDayKey = (value) => formatThai(value, "YYYY-MM-DD");

export const isTodayThai = (value) =>
  thaiDayKey(value) === dayjs().tz(TH_TZ).format("YYYY-MM-DD");

export const isYesterdayThai = (value) =>
  thaiDayKey(value) ===
  dayjs().tz(TH_TZ).subtract(1, "day").format("YYYY-MM-DD");

// Value from <input type="datetime-local"> ("2026-09-30T23:59", no offset) read as Thai time,
// returned as an absolute ISO instant so the API no longer depends on its own timezone.
export const thaiInputToISO = (value) => {
  if (!value) return value;
  const date = dayjs.tz(value, TH_TZ);
  return date.isValid() ? date.toISOString() : value;
};

export default dayjs;
