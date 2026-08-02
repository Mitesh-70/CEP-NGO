export function formatDateStr(dateInput: string | number | Date): string {
  if (!dateInput) return "";
  const d = new Date(dateInput);
  const day = d.getDate().toString().padStart(2, "0");
  const month = (d.getMonth() + 1).toString().padStart(2, "0");
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export function getDaysDiff(timestamp: number): number {
  const date = new Date(timestamp);
  const now = new Date();
  const startOfNow = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((startOfNow.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatSidebarTime(timestamp: number): string {
  const diffDays = getDaysDiff(timestamp);
  const date = new Date(timestamp);
  
  if (diffDays === 0) {
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays > 1 && diffDays < 7) {
    return date.toLocaleDateString("en-US", { weekday: "long" });
  } else {
    return formatDateStr(date);
  }
}

export function formatMessageGroupDate(timestamp: number): string {
  const diffDays = getDaysDiff(timestamp);
  const date = new Date(timestamp);
  
  if (diffDays === 0) {
    return "Today";
  } else if (diffDays === 1) {
    return "Yesterday";
  } else if (diffDays > 1 && diffDays < 7) {
    return date.toLocaleDateString("en-US", { weekday: "long" });
  } else {
    return formatDateStr(date);
  }
}
