'use client';

import type { LinkProps } from '@mui/material/Link';

import { mergeClasses } from 'minimal-shared/utils';

import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { styled, useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/routes/components';

import { logoClasses } from './classes';

// ----------------------------------------------------------------------

export type LogoProps = LinkProps & {
  /** true = ikon saja; false = ikon + nama aplikasi */
  isSingle?: boolean;
  disabled?: boolean;
};

export const LOGO_TEXT = 'Task Reminder';

/** Ikon bot. Bentuk yang sama ada di public/favicon.svg (warna tetap). */
export function BotIcon() {
  const theme = useTheme();
  const { main, darker } = theme.vars.palette.primary;

  return (
    <svg width="100%" height="100%" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
      <line x1="32" y1="8" x2="32" y2="16" stroke={main} strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="7" r="5" fill={main} />
      <rect x="2" y="30" width="7" height="14" rx="3" fill={darker} />
      <rect x="55" y="30" width="7" height="14" rx="3" fill={darker} />
      <rect x="7" y="15" width="50" height="42" rx="13" fill={main} />
      <rect x="14" y="23" width="36" height="25" rx="8" fill="#fff" />
      <circle cx="25" cy="34" r="4.5" fill={darker} />
      <circle cx="39" cy="34" r="4.5" fill={darker} />
      <path d="M26 42.5h12" stroke={darker} strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({
  sx,
  disabled,
  className,
  href = '/dashboard',
  isSingle = true,
  ...other
}: LogoProps) {
  const theme = useTheme();

  return (
    <LogoRoot
      component={RouterLink}
      href={href}
      aria-label={LOGO_TEXT}
      underline="none"
      className={mergeClasses([logoClasses.root, className])}
      sx={[
        {
          gap: 1.25,
          alignItems: 'center',
          height: 40,
          '& > svg': { width: 40, height: 40, flexShrink: 0 },
          ...(disabled && { pointerEvents: 'none' }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      <BotIcon />
      {!isSingle && (
        <Typography
          variant="h6"
          noWrap
          sx={{
            // ikut warna teks sidebar (bisa gelap/terang sesuai pengaturan tema)
            color: `var(--layout-nav-text-primary-color, ${theme.vars.palette.text.primary})`,
          }}
        >
          {LOGO_TEXT}
        </Typography>
      )}
    </LogoRoot>
  );
}

// ----------------------------------------------------------------------

const LogoRoot = styled(Link)(() => ({
  flexShrink: 0,
  color: 'transparent',
  display: 'inline-flex',
  verticalAlign: 'middle',
}));
