const DAYTIME_START_MINUTES = 9 * 60;
const DAYTIME_END_MINUTES = 13 * 60;

export function displayEventTime(time: string): string {
  if (/^all day$/i.test(time.trim())) return time;

  const match = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(
    time.trim(),
  );
  if (!match) return time;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3] ?? 0);
  const meridiem = match[4]?.toUpperCase();

  if (
    minutes > 59 ||
    seconds !== 0 ||
    (meridiem ? hours < 1 || hours > 12 : hours > 23)
  ) {
    return time;
  }

  if (meridiem) {
    hours = (hours % 12) + (meridiem === "PM" ? 12 : 0);
  }

  const minutesAfterMidnight = hours * 60 + minutes;
  return minutesAfterMidnight < DAYTIME_START_MINUTES ||
    minutesAfterMidnight > DAYTIME_END_MINUTES
    ? "09:00"
    : time;
}
