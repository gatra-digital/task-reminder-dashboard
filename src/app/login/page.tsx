import type { Metadata } from 'next';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: `Masuk - ${CONFIG.appName}` };

type Props = { searchParams: Promise<{ error?: string }> };

export default async function Page({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
      <Card sx={{ p: 4, maxWidth: 420, width: '100%' }}>
        <Typography variant="h4" sx={{ mb: 1 }}>
          {CONFIG.appName}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ my: 2 }}>
            Link login tidak sah, sudah dipakai, atau sudah kedaluwarsa.
          </Alert>
        )}

        <Typography sx={{ color: 'text.secondary' }}>
          Untuk masuk, kirim perintah <b>/dashboard</b> ke bot Telegram, lalu ketuk link yang
          dikirim bot. Link berlaku 10 menit dan hanya bisa dipakai sekali.
        </Typography>
      </Card>
    </Box>
  );
}
