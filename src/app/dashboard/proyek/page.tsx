import type { Metadata } from 'next';

import Link from 'next/link';
import { listProjects } from '@bot/services/projects';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';
import { requireUser } from 'src/lib/session';
import { toProjectRow } from 'src/lib/task-view';
import { DashboardContent } from 'src/layouts/dashboard';

import { ProjectProgress } from 'src/sections/app/project-progress';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Proyek - ${CONFIG.appName}` };
export const dynamic = 'force-dynamic';

const TABS = [
  { value: 'active', label: 'Aktif' },
  { value: 'done', label: 'Selesai' },
  { value: 'archived', label: 'Arsip' },
] as const;

type Props = { searchParams: Promise<{ status?: string }> };

export default async function Page({ searchParams }: Props) {
  const user = await requireUser();
  const { status: raw } = await searchParams;
  const status = TABS.find((t) => t.value === raw)?.value ?? 'active';
  const projects = await listProjects(user.id, status);

  return (
    <DashboardContent maxWidth="lg">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Proyek
      </Typography>

      <Card>
        <Tabs value={status} sx={{ px: 2.5 }}>
          {TABS.map((t) => (
            <Tab
              key={t.value}
              value={t.value}
              label={t.label}
              component={Link}
              href={`?status=${t.value}`}
            />
          ))}
        </Tabs>

        <Box sx={{ py: 1 }}>
          {projects.map((p) => (
            <ProjectProgress key={p.id} row={toProjectRow(p, user.timezone)} />
          ))}
          {!projects.length && (
            <Typography variant="body2" sx={{ color: 'text.disabled', px: 2.5, py: 4 }}>
              Tidak ada proyek. Buat dari bot dengan /proyek_baru.
            </Typography>
          )}
        </Box>
      </Card>
    </DashboardContent>
  );
}
