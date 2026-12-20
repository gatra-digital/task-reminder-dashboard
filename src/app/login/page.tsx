import type { Metadata } from 'next';

import Box from '@mui/material/Box';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';

import { CONFIG } from 'src/global-config';

import { BotIcon } from 'src/components/logo';

// ----------------------------------------------------------------------

export const metadata: Metadata = { title: CONFIG.appName };

type Props = { searchParams: Promise<{ error?: string }> };

const reducedMotion = '@media (prefers-reduced-motion: reduce)';

export default async function Page({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        p: 2,
        '@keyframes bot-float': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        '@keyframes bot-shadow': {
          '0%, 100%': { transform: 'scaleX(1)', opacity: 0.25 },
          '50%': { transform: 'scaleX(0.7)', opacity: 0.12 },
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box
          sx={{
            width: 120,
            height: 120,
            animation: 'bot-float 3s ease-in-out infinite',
            [reducedMotion]: { animation: 'none' },
          }}
        >
          <BotIcon />
        </Box>
        {/* bayangan di "lantai" yang mengecil saat bot naik */}
        <Box
          sx={{
            width: 80,
            height: 10,
            mt: 2,
            borderRadius: '50%',
            bgcolor: 'grey.500',
            animation: 'bot-shadow 3s ease-in-out infinite',
            [reducedMotion]: { animation: 'none' },
          }}
        />
      </Box>

      <Typography variant="h3" component="h1">
        {CONFIG.appName}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ maxWidth: 420 }}>
          Link login tidak sah, sudah dipakai, atau sudah kedaluwarsa.
        </Alert>
      )}
    </Box>
  );
}
