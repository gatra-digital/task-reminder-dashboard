'use client';

import Button from '@mui/material/Button';

import { logout } from 'src/app/dashboard/actions';

// ----------------------------------------------------------------------

export function LogoutButton() {
  return (
    <form action={logout}>
      <Button type="submit" size="small" color="inherit">
        Keluar
      </Button>
    </form>
  );
}
