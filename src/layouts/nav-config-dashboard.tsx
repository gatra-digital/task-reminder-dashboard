import type { NavSectionProps } from 'src/components/nav-section';

import { CONFIG } from 'src/global-config';

import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor src={`${CONFIG.assetsDir}/assets/icons/navbar/${name}.svg`} />
);

export const navData: NavSectionProps['data'] = [
  {
    subheader: 'Catatan Tugas',
    items: [
      { title: 'Beranda', path: '/dashboard', icon: icon('ic-dashboard') },
      { title: 'Tugas', path: '/dashboard/tugas', icon: icon('ic-kanban') },
      { title: 'Kalender', path: '/dashboard/kalender', icon: icon('ic-calendar') },
      { title: 'Proyek', path: '/dashboard/proyek', icon: icon('ic-folder'), deepMatch: true },
    ],
  },
];
