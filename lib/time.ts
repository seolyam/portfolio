const manilaFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Manila",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

export function formatManilaTime(date: Date = new Date()): string {
  return manilaFormatter.format(date);
}
