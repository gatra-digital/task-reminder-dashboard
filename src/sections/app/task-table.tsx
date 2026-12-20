'use client';

import type { TaskRow } from 'src/lib/task-view';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Tabs from '@mui/material/Tabs';
import Table from '@mui/material/Table';
import TableRow from '@mui/material/TableRow';
import MenuItem from '@mui/material/MenuItem';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import TableContainer from '@mui/material/TableContainer';

import { Label } from 'src/components/label';

import { PRIORITY, TaskMeta, TaskDoneButton } from './task-list';

// ----------------------------------------------------------------------

type Props = {
  rows: TaskRow[];
  tab: 'terbuka' | 'selesai';
  categoryId: number | null;
  q: string;
  categories: { id: number; label: string }[];
};

export function TaskTable({ rows, tab, categoryId, q, categories }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(q);

  const go = (patch: Record<string, string | number | null>) => {
    const params = new URLSearchParams({ tab, kategori: String(categoryId ?? ''), q: search });
    Object.entries(patch).forEach(([k, v]) => params.set(k, v == null ? '' : String(v)));
    [...params.keys()].forEach((k) => !params.get(k) && params.delete(k));
    router.push(`${pathname}?${params}`);
  };

  return (
    <>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Tugas
      </Typography>

      <Card>
        <Tabs value={tab} onChange={(_, v) => go({ tab: v })} sx={{ px: 2.5 }}>
          <Tab value="terbuka" label="Terbuka" />
          <Tab value="selesai" label="Selesai" />
        </Tabs>

        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            go({});
          }}
          sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, p: 2.5 }}
        >
          <TextField
            select
            size="small"
            label="Kategori"
            value={categoryId ?? ''}
            onChange={(e) => go({ kategori: e.target.value })}
            sx={{ minWidth: 200 }}
          >
            <MenuItem value="">Semua kategori</MenuItem>
            {categories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            size="small"
            label="Cari judul / catatan"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onBlur={() => search !== q && go({})}
            sx={{ flex: 1, minWidth: 200 }}
          />
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" />
                <TableCell>Tugas</TableCell>
                <TableCell>Prioritas</TableCell>
                <TableCell>{tab === 'selesai' ? 'Diselesaikan' : 'Status'}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row) => (
                <TableRow key={row.id} hover>
                  <TableCell padding="checkbox">
                    <TaskDoneButton row={row} />
                  </TableCell>
                  <TableCell sx={{ maxWidth: 520 }}>
                    <Typography variant="subtitle2">{row.title}</Typography>
                    <TaskMeta row={row} />
                    {row.notes && (
                      <Typography
                        variant="caption"
                        component="div"
                        sx={{ color: 'text.secondary', whiteSpace: 'pre-line', mt: 0.5 }}
                      >
                        {row.notes}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    <Label color={PRIORITY[row.priority].color}>
                      {PRIORITY[row.priority].label}
                    </Label>
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {tab === 'selesai'
                      ? row.doneLabel
                      : row.status === 'in_progress'
                        ? 'Dikerjakan'
                        : 'Belum'}
                  </TableCell>
                </TableRow>
              ))}

              {!rows.length && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    sx={{ py: 6, textAlign: 'center', color: 'text.disabled' }}
                  >
                    Tidak ada tugas.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>
    </>
  );
}
