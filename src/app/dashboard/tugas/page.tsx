import type { Metadata } from 'next';

import { getCategories } from '@bot/services/users';
import { listDoneTasks, listOpenTasks } from '@bot/services/tasks';

import { CONFIG } from 'src/global-config';
import { toTaskRow } from 'src/lib/task-view';
import { requireUser } from 'src/lib/session';
import { DashboardContent } from 'src/layouts/dashboard';

import { TaskTable } from 'src/sections/app/task-table';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Tugas - ${CONFIG.appName}` };
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ tab?: string; kategori?: string; q?: string }> };

export default async function Page({ searchParams }: Props) {
  const user = await requireUser();
  const sp = await searchParams;
  const tab = sp.tab === 'selesai' ? 'selesai' : 'terbuka';
  const categoryId = Number(sp.kategori) || undefined;
  const q = (sp.q ?? '').trim().toLowerCase();

  const [categories, tasks] = await Promise.all([
    getCategories(user.id),
    tab === 'selesai'
      ? listDoneTasks(user.id, undefined, 300)
      : listOpenTasks(user.id, { categoryId, limit: 500 }),
  ]);

  // ponytail: filter teks & kategori (tab selesai) di memori; cukup untuk ratusan tugas.
  const rows = tasks
    .filter((t) => !categoryId || t.categoryId === categoryId)
    .filter((t) => !q || `${t.title} ${t.notes ?? ''}`.toLowerCase().includes(q))
    .map((t) => toTaskRow(t, user.timezone));

  return (
    <DashboardContent maxWidth="xl">
      <TaskTable
        rows={rows}
        tab={tab}
        categoryId={categoryId ?? null}
        q={sp.q ?? ''}
        categories={categories.map((c) => ({ id: c.id, label: `${c.emoji} ${c.name}` }))}
      />
    </DashboardContent>
  );
}
