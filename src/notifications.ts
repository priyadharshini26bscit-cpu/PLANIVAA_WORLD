import { PlanivaState } from './types';
import { formatShortDate, getDaysUntil } from './utils';

export interface SmartAlert {
  id: string;
  kind: 'task' | 'milestone' | 'festival';
  title: string;
  subtitle: string;
  tone: 'danger' | 'warning' | 'info';
  daysLeft: number;
  entityId: string;
  read: boolean;
}

export function buildSmartAlerts(state: PlanivaState): SmartAlert[] {
  const festMap = new Map(state.festivals.map((f) => [f.id, f.name]));
  const readSet = new Set(state.readAlertIds);
  const alerts: SmartAlert[] = [];

  if (state.settings.taskAlertsEnabled) {
    for (const task of state.tasks) {
    if (task.done || !task.dueDate) continue;
    const days = getDaysUntil(task.dueDate);
    if (days > 7) continue;
    const id = `alert_task_${task.id}_${task.dueDate}`;
    const festName = festMap.get(task.festivalId) ?? 'Festival';
    const timingText =
      days < 0
        ? `Overdue by ${Math.abs(days)}d`
        : days === 0
        ? 'Due today'
        : days === 1
        ? 'Due tomorrow'
        : `Due in ${days} days`;

    alerts.push({
      id,
      kind: 'task',
      title: task.title,
      subtitle: `${timingText} (${formatShortDate(task.dueDate)}) • ${festName}`,
      tone: days <= 0 ? 'danger' : days <= 2 ? 'warning' : 'info',
      daysLeft: days,
      entityId: task.id,
      read: readSet.has(id),
    });
  }
  }

  if (state.settings.milestoneAlertsEnabled) {
    for (const ms of state.milestones) {
    if (ms.status === 'Completed') continue;
    const days = getDaysUntil(ms.targetDate);
    if (days > 7) continue;
    const id = `alert_ms_${ms.id}_${ms.targetDate}`;
    const festName = festMap.get(ms.festivalId) ?? 'Festival';
    const timingText =
      days < 0
        ? `Missed target (${Math.abs(days)}d ago)`
        : days === 0
        ? 'Milestone target today'
        : `Target in ${days} days`;

    alerts.push({
      id,
      kind: 'milestone',
      title: ms.title,
      subtitle: `${timingText} • ${ms.status} • ${festName}`,
      tone: days <= 0 ? 'danger' : days <= 3 ? 'warning' : 'info',
      daysLeft: days,
      entityId: ms.id,
      read: readSet.has(id),
    });
  }
  }

  if (state.settings.festivalAlertsEnabled) {
    for (const fest of state.festivals) {
    const days = getDaysUntil(fest.date);
    if (days < 0 || days > 14) continue;
    const id = `alert_fest_${fest.id}_${fest.date}`;
    alerts.push({
      id,
      kind: 'festival',
      title: `${fest.name} is coming up!`,
      subtitle:
        days === 0
          ? `Starts today at ${fest.campus}`
          : `Starts in ${days} ${days === 1 ? 'day' : 'days'} • ${formatShortDate(
              fest.date
            )}`,
      tone: days <= 3 ? 'warning' : 'info',
      daysLeft: days,
      entityId: fest.id,
      read: readSet.has(id),
    });
  }
  }

  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}
