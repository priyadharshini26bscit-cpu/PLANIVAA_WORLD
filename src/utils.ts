export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatCurrency(amount: number, symbol: string): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  try {
    return `${symbol}${safeAmount.toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  } catch {
    return `${symbol}${Math.round(safeAmount)}`;
  }
}

export function getDaysUntil(dateStr: string): number {
  const parsed = parseISODate(dateStr);
  if (!parsed) return 0;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = parsed.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatShortDate(dateStr: string): string {
  const parsed = parseISODate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateRange(startStr: string, endStr: string): string {
  const start = parseISODate(startStr);
  const end = parseISODate(endStr);
  if (!start) return startStr;
  if (!end || startStr.trim() === endStr.trim()) {
    return formatShortDate(startStr);
  }
  const sameMonthYear =
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth();
  if (sameMonthYear) {
    const month = start.toLocaleDateString('en-US', { month: 'short' });
    return `${month} ${start.getDate()}–${end.getDate()}, ${start.getFullYear()}`;
  }
  return `${formatShortDate(startStr)} – ${formatShortDate(endStr)}`;
}

export function formatCountdownLabel(dateStr: string): {
  value: string;
  caption: string;
} {
  const days = getDaysUntil(dateStr);
  if (days > 1) return { value: `${days}`, caption: 'days to go' };
  if (days === 1) return { value: '1', caption: 'day to go' };
  if (days === 0) return { value: 'TODAY', caption: 'fest is live!' };
  return { value: `${Math.abs(days)}d`, caption: 'ago' };
}

export function addDaysToISO(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return formatDateToISO(d);
}

export function addDaysFromISO(baseISO: string, daysToAdd: number): string {
  const parsed = parseISODate(baseISO);
  if (!parsed) return addDaysToISO(daysToAdd);
  parsed.setDate(parsed.getDate() + daysToAdd);
  return formatDateToISO(parsed);
}

function formatDateToISO(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isEndBeforeStart(startISO: string, endISO: string): boolean {
  const start = parseISODate(startISO);
  const end = parseISODate(endISO);
  if (!start || !end) return false;
  return end.getTime() < start.getTime();
}

export function formatTinyDate(dateStr: string): string {
  const parsed = parseISODate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDeadlineBadge(
  dueDate: string | undefined,
  fallbackLabel: string,
  done: boolean
): { text: string; tone: 'danger' | 'warning' | 'normal' | 'done' } {
  if (!dueDate || !parseISODate(dueDate)) {
    return {
      text: fallbackLabel || 'No date',
      tone: done ? 'done' : 'normal',
    };
  }
  const days = getDaysUntil(dueDate);
  const shortDate = formatTinyDate(dueDate);
  if (done) {
    return { text: shortDate, tone: 'done' };
  }
  if (days < 0) {
    const overdueDays = Math.abs(days);
    return {
      text: `${shortDate} • ${overdueDays}d overdue`,
      tone: 'danger',
    };
  }
  if (days === 0) return { text: `${shortDate} • Today`, tone: 'danger' };
  if (days === 1) return { text: `${shortDate} • Tomorrow`, tone: 'warning' };
  if (days <= 3) return { text: `${shortDate} • In ${days}d`, tone: 'warning' };
  return { text: `${shortDate} • In ${days}d`, tone: 'normal' };
}

export function compareTasksByDate(
  a: { dueDate?: string; done: boolean },
  b: { dueDate?: string; done: boolean }
): number {
  if (a.done !== b.done) return a.done ? 1 : -1;
  const aDate = a.dueDate ? parseISODate(a.dueDate) : null;
  const bDate = b.dueDate ? parseISODate(b.dueDate) : null;
  if (aDate && bDate) return aDate.getTime() - bDate.getTime();
  if (aDate && !bDate) return -1;
  if (!aDate && bDate) return 1;
  return 0;
}

export function getTaskStatusMeta(task: {
  done: boolean;
  dueDate?: string;
}): {
  label: 'Completed' | 'Overdue' | 'Pending';
  tone: 'success' | 'danger' | 'warning';
  icon: 'checkmark-circle' | 'alert-circle' | 'time';
} {
  if (task.done) {
    return { label: 'Completed', tone: 'success', icon: 'checkmark-circle' };
  }
  if (task.dueDate && parseISODate(task.dueDate) && getDaysUntil(task.dueDate) < 0) {
    return { label: 'Overdue', tone: 'danger', icon: 'alert-circle' };
  }
  return { label: 'Pending', tone: 'warning', icon: 'time' };
}

export function isValidISODate(dateStr: string): boolean {
  return parseISODate(dateStr) !== null;
}

function parseISODate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}
