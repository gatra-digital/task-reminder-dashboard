'use client';

import type { EventInput, EventSourceFuncArg } from '@fullcalendar/core';
import type { TaskRow, CalendarEvent } from 'src/lib/task-view';

import listPlugin from '@fullcalendar/list';
import { useState, useCallback } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import idLocale from '@fullcalendar/core/locales/id';

import Card from '@mui/material/Card';
import Dialog from '@mui/material/Dialog';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import DialogTitle from '@mui/material/DialogTitle';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';

import { calendarEventsAction } from 'src/app/dashboard/actions';

import { Label } from 'src/components/label';

import { CalendarRoot } from 'src/sections/calendar/styles';
import { useCalendar } from 'src/sections/calendar/hooks/use-calendar';
import { CalendarToolbar } from 'src/sections/calendar/calendar-toolbar';

import { PRIORITY, TaskMeta, useTaskActions } from './task-list';

// ----------------------------------------------------------------------

export function TaskCalendar() {
  const theme = useTheme();
  // Toolbar & pergantian tampilan dari template Minimals: HP otomatis tampilan Agenda sebulan (listMonth)
  const { calendarRef, view, title, onChangeView, onDateNavigation } = useCalendar({
    defaultMobileView: 'listMonth',
  });
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<TaskRow | null>(null);
  const { pending, complete, reopen } = useTaskActions(() =>
    calendarRef.current?.getApi().refetchEvents()
  );

  // useCallback wajib: fungsi baru tiap render membuat FullCalendar memuat ulang event terus-menerus
  const loadEvents = useCallback(
    (info: EventSourceFuncArg, ok: (e: EventInput[]) => void, fail: (e: Error) => void) => {
      const colorOf = (row: TaskRow) =>
        row.status === 'done'
          ? theme.vars.palette.grey[500]
          : theme.vars.palette[PRIORITY[row.priority].color].main;

      calendarEventsAction(info.startStr, info.endStr)
        .then((events: CalendarEvent[]) =>
          ok(events.map((e) => ({ ...e, color: colorOf(e.extendedProps) })))
        )
        .catch(fail);
    },
    [theme]
  );

  const act = (fn: (row: TaskRow) => void) => {
    if (!selected) return;
    fn(selected);
    setSelected(null);
  };

  return (
    <>
      <Card>
        <CalendarRoot>
          <CalendarToolbar
            view={view}
            title={title}
            loading={loading}
            onChangeView={onChangeView}
            onDateNavigation={onDateNavigation}
            viewOptions={[
              { value: 'dayGridMonth', label: 'Bulan', icon: 'mingcute:calendar-month-line' },
              { value: 'timeGridWeek', label: 'Minggu', icon: 'mingcute:calendar-week-line' },
              { value: 'listMonth', label: 'Agenda', icon: 'custom:calendar-agenda-outline' },
            ]}
          />
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, timeGridPlugin, listPlugin]}
            locale={idLocale}
            // Event dikirim sebagai jam "dinding" zona user; UTC = tampilkan apa adanya.
            timeZone="UTC"
            initialView={view}
            headerToolbar={false}
            height="auto"
            eventDisplay="block"
            dayMaxEvents={3}
            allDayText="Sehari"
            noEventsText="Tidak ada tugas"
            loading={setLoading}
            eventTimeFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
            events={loadEvents}
            eventClick={(arg) => setSelected(arg.event.extendedProps as TaskRow)}
          />
        </CalendarRoot>
      </Card>

      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="xs">
        {selected && (
          <>
            <DialogTitle>{selected.title}</DialogTitle>
            <DialogContent>
              <Label color={PRIORITY[selected.priority].color} sx={{ mb: 1 }}>
                {PRIORITY[selected.priority].label}
              </Label>
              <TaskMeta row={selected} />
              {selected.notes && (
                <Typography variant="body2" sx={{ mt: 2, whiteSpace: 'pre-line' }}>
                  {selected.notes}
                </Typography>
              )}
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelected(null)}>Tutup</Button>
              {selected.status === 'done' ? (
                <Button variant="outlined" disabled={pending} onClick={() => act(reopen)}>
                  Buka lagi
                </Button>
              ) : (
                <Button
                  variant="contained"
                  color="success"
                  disabled={pending}
                  onClick={() => act(complete)}
                >
                  Tandai selesai
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </>
  );
}
