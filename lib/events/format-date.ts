const eventDateFormatter = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatEventDate(date: string): string {
  return eventDateFormatter.format(new Date(date));
}
