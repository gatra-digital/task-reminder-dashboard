import { requireUser } from 'src/lib/session';
import { DashboardLayout } from 'src/layouts/dashboard';

// ----------------------------------------------------------------------

type Props = {
  children: React.ReactNode;
};

export default async function Layout({ children }: Props) {
  const user = await requireUser();

  return (
    <DashboardLayout userName={user.name || user.username || 'Pengguna'}>
      {children}
    </DashboardLayout>
  );
}
