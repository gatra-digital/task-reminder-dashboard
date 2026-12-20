'use client';

import { useTransition } from 'react';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';

import { toggleMilestoneAction } from 'src/app/dashboard/actions';

// ----------------------------------------------------------------------

type Item = { id: number; title: string; weight: number; isDone: boolean };

export function MilestoneList({ items }: { items: Item[] }) {
  const [pending, startTransition] = useTransition();

  if (!items.length) {
    return (
      <Typography variant="body2" sx={{ color: 'text.disabled', px: 2.5, py: 3 }}>
        Belum ada milestone. Tambah dari bot dengan /ms.
      </Typography>
    );
  }

  return (
    <Box sx={{ px: 2.5, py: 1 }}>
      {items.map((m) => (
        <FormControlLabel
          key={m.id}
          sx={{ display: 'flex', mx: 0 }}
          control={
            <Checkbox
              checked={m.isDone}
              disabled={pending}
              onChange={() => startTransition(async () => void (await toggleMilestoneAction(m.id)))}
            />
          }
          label={
            <Typography
              variant="body2"
              sx={{
                textDecoration: m.isDone ? 'line-through' : 'none',
                color: m.isDone ? 'text.disabled' : 'inherit',
              }}
            >
              {m.title}{' '}
              <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
                (bobot {m.weight})
              </Typography>
            </Typography>
          }
        />
      ))}
    </Box>
  );
}
