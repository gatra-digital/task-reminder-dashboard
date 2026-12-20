'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { toggleMilestone } from '@bot/services/projects';
import { reopenTask, completeTask, listTasksDueBetween } from '@bot/services/tasks';

import { requireUser, SESSION_COOKIE } from 'src/lib/session';
import { toCalendarEvent, calendarRangeToUtc } from 'src/lib/task-view';

// ----------------------------------------------------------------------
// Semua aksi lewat service bot: pengingat & tugas berulang tetap konsisten.

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}

export async function completeTaskAction(id: number) {
  const user = await requireUser();
  const r = await completeTask(user, id);
  revalidatePath('/dashboard', 'layout');
  return { ok: !!r, nextTitle: r?.next?.title ?? null };
}

export async function reopenTaskAction(id: number) {
  const user = await requireUser();
  const r = await reopenTask(user, id);
  revalidatePath('/dashboard', 'layout');
  return { ok: !!r };
}

export async function toggleMilestoneAction(id: number) {
  const user = await requireUser();
  const r = await toggleMilestone(user.id, id);
  revalidatePath('/dashboard', 'layout');
  return { ok: !!r };
}

/** Rentang dari FullCalendar berupa tanggal "dinding" (yyyy-MM-dd) di zona waktu user. */
export async function calendarEventsAction(startDate: string, endDate: string) {
  const user = await requireUser();
  const { from, to } = calendarRangeToUtc(startDate, endDate, user.timezone);
  const tasks = await listTasksDueBetween(user.id, from, to);
  return tasks.map((t) => toCalendarEvent(t, user.timezone));
}
