'use client';

import type { TaskRow } from 'src/lib/task-view';

import { useTransition } from 'react';

import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { reopenTaskAction, completeTaskAction } from 'src/app/dashboard/actions';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export const PRIORITY: Record<
  TaskRow['priority'],
  { label: string; color: 'error' | 'warning' | 'info' }
> = {
  high: { label: 'Tinggi', color: 'error' },
  medium: { label: 'Sedang', color: 'warning' },
  low: { label: 'Rendah', color: 'info' },
};

/** onDone dipanggil setelah aksi selesai di server (mis. muat ulang kalender). */
export function useTaskActions(onDone?: () => void) {
  const [pending, startTransition] = useTransition();

  const complete = (row: TaskRow) =>
    startTransition(async () => {
      const r = await completeTaskAction(row.id);
      if (!r.ok) {
        toast.error('Tugas tidak ditemukan');
        return;
      }
      toast.success(
        r.nextTitle ? `Selesai. Tugas berikutnya sudah dibuat.` : `Selesai: ${row.title}`
      );
      onDone?.();
    });

  const reopen = (row: TaskRow) =>
    startTransition(async () => {
      const r = await reopenTaskAction(row.id);
      if (r.ok) toast.success(`Dibuka lagi: ${row.title}`);
      onDone?.();
    });

  return { pending, complete, reopen };
}

// ----------------------------------------------------------------------

export function TaskDoneButton({ row }: { row: TaskRow }) {
  const { pending, complete, reopen } = useTaskActions();
  const done = row.status === 'done';

  return (
    <Tooltip title={done ? 'Buka lagi' : 'Tandai selesai'}>
      <span>
        <IconButton
          disabled={pending}
          color={done ? 'default' : 'success'}
          onClick={() => (done ? reopen(row) : complete(row))}
        >
          <Iconify icon={done ? 'solar:restart-bold' : 'eva:checkmark-circle-2-outline'} />
        </IconButton>
      </span>
    </Tooltip>
  );
}

export function TaskMeta({ row }: { row: TaskRow }) {
  return (
    <Box
      sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 1, rowGap: 0.5 }}
    >
      {row.category && <Typography variant="caption">{row.category}</Typography>}
      {row.dueLabel && (
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {row.dueLabel}
        </Typography>
      )}
      {row.relLabel && (
        <Typography
          variant="caption"
          sx={{ color: row.overdue ? 'error.main' : 'text.secondary', fontWeight: 600 }}
        >
          {row.relLabel}
        </Typography>
      )}
      {row.recurring && <Typography variant="caption">🔁</Typography>}
    </Box>
  );
}

type Props = {
  rows: TaskRow[];
  emptyText: string;
};

export function TaskList({ rows, emptyText }: Props) {
  if (!rows.length) {
    return (
      <Typography variant="body2" sx={{ color: 'text.disabled', px: 2.5, py: 3 }}>
        {emptyText}
      </Typography>
    );
  }

  return (
    <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
      {rows.map((row) => (
        <Box
          component="li"
          key={row.id}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            px: 1.5,
            py: 1,
            borderTop: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
          }}
        >
          <TaskDoneButton row={row} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle2" noWrap title={row.title}>
              {row.title}
            </Typography>
            <TaskMeta row={row} />
          </Box>
          <Label color={PRIORITY[row.priority].color}>{PRIORITY[row.priority].label}</Label>
        </Box>
      ))}
    </Box>
  );
}
