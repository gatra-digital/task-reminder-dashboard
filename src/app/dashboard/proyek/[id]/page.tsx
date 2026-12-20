import type { Metadata } from 'next';

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProject } from '@bot/services/projects';
import { listOpenTasks } from '@bot/services/tasks';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Grid from '@mui/material/Grid';
import Button from '@mui/material/Button';
import CardHeader from '@mui/material/CardHeader';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { CONFIG } from 'src/global-config';
import { requireUser } from 'src/lib/session';
import { DashboardContent } from 'src/layouts/dashboard';
import { toTaskRow, toProjectRow } from 'src/lib/task-view';

import { TaskList } from 'src/sections/app/task-list';
import { MilestoneList } from 'src/sections/app/milestone-list';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Proyek - ${CONFIG.appName}` };
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ id: string }> };

export default async function Page({ params }: Props) {
  const user = await requireUser();
  const id = Number((await params).id);
  const project = Number.isInteger(id) ? await getProject(user.id, id) : undefined;
  if (!project) notFound();

  const tz = user.timezone;
  const row = toProjectRow(project, tz);
  const openTasks = await listOpenTasks(user.id, { projectId: project.id, limit: 500 });
  const doneCount = project.tasks.filter((t) => t.status === 'done').length;

  return (
    <DashboardContent maxWidth="lg">
      <Button component={Link} href="/dashboard/proyek" size="small" sx={{ mb: 2 }}>
        ← Semua proyek
      </Button>

      <Typography variant="h4">{project.name}</Typography>
      <Typography sx={{ color: 'text.secondary', mb: 3 }}>
        {[row.category, row.client, row.dueLabel && `deadline ${row.dueLabel}`, row.relLabel]
          .filter(Boolean)
          .join(' · ')}
      </Typography>

      <Card sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="subtitle1">Progress</Typography>
          <Typography variant="subtitle1">{row.percent}%</Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={row.percent}
          sx={{ height: 10, borderRadius: 1 }}
        />
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1 }}>
          {row.progressText}
        </Typography>
        {project.description && (
          <Typography variant="body2" sx={{ mt: 2, whiteSpace: 'pre-line' }}>
            {project.description}
          </Typography>
        )}
      </Card>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Milestone"
              subheader="Progress dihitung dari bobot milestone yang selesai."
            />
            <MilestoneList
              items={project.milestones.map((m) => ({
                id: m.id,
                title: m.title,
                weight: m.weight,
                isDone: m.isDone,
              }))}
            />
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="Tugas terbuka"
              subheader={`${openTasks.length} terbuka · ${doneCount} selesai`}
            />
            <TaskList
              rows={openTasks.map((t) => toTaskRow(t, tz))}
              emptyText="Tidak ada tugas terbuka."
            />
          </Card>
        </Grid>
      </Grid>
    </DashboardContent>
  );
}
