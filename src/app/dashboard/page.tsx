import type { Metadata } from 'next';

import { now } from '@bot/lib/time';
import { listProjects } from '@bot/services/projects';
import { listDoneTasks, listOpenTasks } from '@bot/services/tasks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';
import { requireUser } from 'src/lib/session';
import { DashboardContent } from 'src/layouts/dashboard';
import { toTaskRow, toProjectRow } from 'src/lib/task-view';

import { TaskList } from 'src/sections/app/task-list';
import { ProjectProgress } from 'src/sections/app/project-progress';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Beranda - ${CONFIG.appName}` };
export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await requireUser();
  const tz = user.timezone;
  const today = now(tz).startOf('day');
  const tomorrow = today.plus({ days: 1 });

  // Batas "terlambat" sama dengan bot (/telat): deadline sebelum hari ini.
  const [overdue, todays, week, doneWeek, projects] = await Promise.all([
    listOpenTasks(user.id, { to: today.toJSDate(), limit: 200 }),
    listOpenTasks(user.id, { from: today.toJSDate(), to: tomorrow.toJSDate(), limit: 200 }),
    listOpenTasks(user.id, {
      from: tomorrow.toJSDate(),
      to: today.plus({ days: 8 }).toJSDate(),
      limit: 200,
    }),
    listDoneTasks(user.id, today.startOf('week').toJSDate(), 1000),
    listProjects(user.id, 'active'),
  ]);

  const rows = (list: typeof overdue) => list.map((t) => toTaskRow(t, tz));

  const stats = [
    { label: 'Terlambat', value: overdue.length, color: 'error.main' },
    { label: 'Hari ini', value: todays.length, color: 'warning.main' },
    { label: '7 hari ke depan', value: week.length, color: 'info.main' },
    { label: 'Selesai minggu ini', value: doneWeek.length, color: 'success.main' },
  ];

  const lists = [
    { title: 'Terlambat', rows: rows(overdue), empty: 'Tidak ada tugas terlambat 🎉' },
    { title: 'Hari ini', rows: rows(todays), empty: 'Tidak ada tugas hari ini.' },
    { title: '7 hari ke depan', rows: rows(week), empty: 'Tujuh hari ke depan masih kosong.' },
  ];

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 1 }}>
        {today.toFormat('cccc, d LLLL yyyy')}
      </Typography>
      <Typography sx={{ color: 'text.secondary', mb: { xs: 3, md: 5 } }}>
        Ringkasan tugas dan proyek Anda.
      </Typography>

      <Grid container spacing={3}>
        {stats.map((s) => (
          <Grid key={s.label} size={{ xs: 6, md: 3 }}>
            <Card sx={{ p: 3 }}>
              <Typography variant="h3" sx={{ color: s.color }}>
                {s.value}
              </Typography>
              <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>
                {s.label}
              </Typography>
            </Card>
          </Grid>
        ))}

        {lists.map((l) => (
          <Grid key={l.title} size={{ xs: 12, md: 6, lg: 4 }}>
            <Card sx={{ height: '100%' }}>
              <CardHeader title={l.title} subheader={`${l.rows.length} tugas`} sx={{ mb: 1 }} />
              <TaskList rows={l.rows} emptyText={l.empty} />
            </Card>
          </Grid>
        ))}

        <Grid size={12}>
          <Card>
            <CardHeader title="Proyek aktif" subheader={`${projects.length} proyek`} />
            <Box sx={{ py: 1 }}>
              {projects.length ? (
                projects.map((p) => <ProjectProgress key={p.id} row={toProjectRow(p, tz)} />)
              ) : (
                <Typography variant="body2" sx={{ color: 'text.disabled', px: 2.5, py: 2 }}>
                  Belum ada proyek. Buat dari bot dengan /proyek_baru.
                </Typography>
              )}
            </Box>
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
