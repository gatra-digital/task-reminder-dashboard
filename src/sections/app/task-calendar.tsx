'use client';

import type { EventInput, EventSourceFuncArg } from '@fullcalendar/core';
import type { TaskRow, CalendarEvent } from 'src/lib/task-view';

import { useRef, useState } from 'react';
import listPlugin from '@fullcalendar/list';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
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

import { PRIORITY, TaskMeta, useTaskActions } from './task-list';

// ----------------------------------------------------------------------

export function TaskCalendar() {
  const theme = useTheme();
  const calendarRef = useRef<FullCalendar>(null);
  const [selected, setSelected] = useState<TaskRow | null>(null);
  const { pending, complete, reopen } = useTaskActions(() =>
    calendarRef.current?.getApi().refetchEvents()
  );

  const colorOf = (row: TaskRow) =>
    row.status === 'done'
      ? theme.vars.palette.grey[500]
      : theme.vars.palette[PRIORITY[row.priority].color].main;

  const loadEvents = (
    info: EventSourceFuncArg,
    ok: (e: EventInput[]) => void,
    fail: (e: Error) => void
  ) => {
    calendarEventsAction(info.startStr, info.endStr)
      .then((events: CalendarEvent[]) =>
        ok(events.map((e) => ({ ...e, color: colorOf(e.extendedProps) })))
      )
      .catch(fail);
  };

  const act = (fn: (row: TaskRow) => void) => {
    if (!selected) return;
    fn(selected);
    setSelected(null);
  };

  return (
    <>
      <Card>
        <CalendarRoot sx={{ p: { xs: 1, md: 2.5 } }}>
          <FullCalendar
            ref={calendarRef}
            plugins={[dayGridPlugin, listPlugin]}
            locale={idLocale}
            // Event dikirim sebagai jam "dinding" zona user; UTC = tampilkan apa adanya.
            timeZone="UTC"
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,listMonth',
            }}
            buttonText={{ today: 'Hari ini', month: 'Bulan', list: 'Daftar' }}
            height="auto"
            dayMaxEventRows={4}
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
