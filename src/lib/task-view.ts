import type { ProjectFull } from '@bot/services/projects';
import type { TaskWithCategory } from '@bot/services/tasks';

import { computeProgress } from '@bot/services/projects';
import { toLocal, formatDue, relativeDay, fromLocalDate } from '@bot/lib/time';

// ----------------------------------------------------------------------
// Ubah data DB menjadi objek polos untuk komponen klien. Format tanggal
// memakai fungsi yang sama dengan pesan bot (zona waktu user).

export type TaskRow = {
  id: number;
  title: string;
  notes: string | null;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'in_progress' | 'done' | 'cancelled';
  category: string | null;
  recurring: boolean;
  dueLabel: string | null;
  relLabel: string | null;
  overdue: boolean;
  doneLabel: string | null;
};

export function toTaskRow(t: TaskWithCategory, tz: string): TaskRow {
  return {
    id: t.id,
    title: t.title,
    notes: t.notes,
    priority: t.priority,
    status: t.status,
    category: t.category ? `${t.category.emoji} ${t.category.name}` : null,
    recurring: !!t.recurrence,
    dueLabel: t.dueAt ? formatDue(t.dueAt, tz, t.allDay) : null,
    relLabel: t.dueAt && t.status !== 'done' ? relativeDay(t.dueAt, tz, t.allDay) : null,
    overdue: !!t.dueAt && t.status !== 'done' && t.dueAt.getTime() < Date.now(),
    doneLabel: t.completedAt ? formatDue(t.completedAt, tz, false) : null,
  };
}

export type CalendarEvent = {
  id: string;
  title: string;
  /** Waktu "dinding" di zona user; kalender memakai timeZone UTC agar tampil apa adanya. */
  start: string;
  allDay: boolean;
  extendedProps: TaskRow;
};

export function toCalendarEvent(t: TaskWithCategory, tz: string): CalendarEvent {
  const local = toLocal(t.dueAt!, tz);
  const emoji = t.category?.emoji ? `${t.category.emoji} ` : '';
  return {
    id: String(t.id),
    title: `${emoji}${t.title}`,
    start: t.allDay ? local.toFormat('yyyy-MM-dd') : local.toFormat("yyyy-MM-dd'T'HH:mm:ss"),
    allDay: t.allDay,
    extendedProps: toTaskRow(t, tz),
  };
}

export function calendarRangeToUtc(startDate: string, endDate: string, tz: string) {
  const from = fromLocalDate(startDate.slice(0, 10), tz);
  const to = fromLocalDate(endDate.slice(0, 10), tz);
  if (!from.isValid || !to.isValid || to <= from || to.diff(from, 'days').days > 62) {
    throw new Error('Rentang kalender tidak sah');
  }
  return { from: from.toJSDate(), to: to.toJSDate() };
}

// ----------------------------------------------------------------------

export type ProjectRow = {
  id: number;
  name: string;
  client: string | null;
  category: string | null;
  status: ProjectFull['status'];
  percent: number;
  progressText: string;
  dueLabel: string | null;
  relLabel: string | null;
  overdue: boolean;
};

export function toProjectRow(p: ProjectFull, tz: string): ProjectRow {
  const prog = computeProgress(p);
  const active = p.status === 'active';
  return {
    id: p.id,
    name: p.name,
    client: p.client,
    category: p.category ? `${p.category.emoji} ${p.category.name}` : null,
    status: p.status,
    percent: prog.percent,
    progressText:
      prog.basis === 'milestone'
        ? `${prog.done}/${prog.total} milestone`
        : prog.basis === 'task'
          ? `${prog.done}/${prog.total} tugas`
          : 'belum ada milestone/tugas',
    dueLabel: p.dueAt ? formatDue(p.dueAt, tz, true) : null,
    relLabel: p.dueAt && active ? relativeDay(p.dueAt, tz, true) : null,
    overdue: !!p.dueAt && active && p.dueAt.getTime() < Date.now(),
  };
}
