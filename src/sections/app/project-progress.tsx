import type { ProjectRow } from 'src/lib/task-view';

import Link from 'next/link';

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

// ----------------------------------------------------------------------

export function ProjectProgress({ row }: { row: ProjectRow }) {
  return (
    <Box
      component={Link}
      href={`/dashboard/proyek/${row.id}`}
      sx={{ display: 'block', color: 'inherit', textDecoration: 'none', px: 2.5, py: 1.5 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.75 }}>
        <Typography variant="subtitle2" noWrap sx={{ flex: 1 }}>
          {row.name}
        </Typography>
        <Typography variant="subtitle2">{row.percent}%</Typography>
      </Box>

      <LinearProgress
        variant="determinate"
        value={row.percent}
        color={row.percent === 100 ? 'success' : 'primary'}
      />

      <Box sx={{ display: 'flex', flexWrap: 'wrap', columnGap: 1, mt: 0.75 }}>
        {row.category && <Typography variant="caption">{row.category}</Typography>}
        {row.client && (
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            {row.client}
          </Typography>
        )}
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {row.progressText}
        </Typography>
        {row.dueLabel && (
          <Typography
            variant="caption"
            sx={{ color: row.overdue ? 'error.main' : 'text.secondary', fontWeight: 600 }}
          >
            deadline {row.dueLabel}
            {row.relLabel ? ` (${row.relLabel})` : ''}
          </Typography>
        )}
      </Box>
    </Box>
  );
}
