import type { Metadata } from 'next';

import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';
import { DashboardContent } from 'src/layouts/dashboard';

import { TaskCalendar } from 'src/sections/app/task-calendar';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Kalender - ${CONFIG.appName}` };

export default function Page() {
  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: 3 }}>
        Kalender
      </Typography>
      <TaskCalendar />
    </DashboardContent>
  );
}
