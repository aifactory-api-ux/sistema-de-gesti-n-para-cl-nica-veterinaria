import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { Appointment, AppointmentStatus } from '../types/models';
import { apiFetch } from '../services/api';
import { tokens } from '../styles/tokens';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import DatePicker from '../components/ui/DatePicker';

// Imported for calendar
import { startOfDay, endOfDay, isSameDay } from 'date-fns';

interface FormData {
  fromDate?: string;
  toDate?: string;
  status?: AppointmentStatus | '';
}

// Define type for calendar view mode toggle
type ViewMode = 'list' | 'calendar';

export default function Appointments() {
  const { register, handleSubmit } = useForm<FormData>({
    defaultValues: {
      status: '',
    },
  });

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Calendar state
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const fetchAppointments = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (data.fromDate) queryParams.append('from_date', data.fromDate);
      if (data.toDate) queryParams.append('to_date', data.toDate);
      if (data.status && data.status !== '') queryParams.append('status', data.status);

      const res = await apiFetch(`/api/v1/appointments?${queryParams.toString()}`);
      setAppointments(res.items || []);
    } catch (err: any) {
      setError(err.message || 'Error al cargar las citas.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchAppointments({});
  }, []);

  const onSubmit = (data: FormData) => {
    fetchAppointments(data);
  };

  // Filter appointments for current calendarDate
  const appointmentsForDate = appointments.filter(a =>
    isSameDay(new Date(a.appointment_datetime), calendarDate)
  );

  return (
    <div style={{ padding: tokens.spacing.lg }}>
      <h1
        style={{
          fontSize: tokens.typography.heading_1.font_size,
          fontWeight: tokens.typography.heading_1.font_weight,
          marginBottom: tokens.spacing.lg,
        }}
      >
        Gestión de Citas
      </h1>

      <div style={{ marginBottom: tokens.spacing.md, display: 'flex', gap: tokens.spacing.md, flexWrap: 'wrap' }}>
        <Button onClick={() => setViewMode('list')} style={{ backgroundColor: viewMode === 'list' ? tokens.colors.primary : undefined }}>
          Vista Lista
        </Button>
        <Button onClick={() => setViewMode('calendar')} style={{ backgroundColor: viewMode === 'calendar' ? tokens.colors.primary : undefined }}>
          Vista Calendario
        </Button>
        <Link to="/appointments/new">
          <Button>Crear Nueva Cita</Button>
        </Link>
      </div>

      {viewMode === 'list' && (
        <form onSubmit={handleSubmit(onSubmit)} style={{ marginBottom: tokens.spacing.lg, display: 'flex', gap: tokens.spacing.md, flexWrap: 'wrap' }}>
          <div>
            <label>
              Desde:
              <input type="date" {...register('fromDate')} style={{ marginLeft: tokens.spacing.xs }} />
            </label>
          </div>
          <div>
            <label>
              Hasta:
              <input type="date" {...register('toDate')} style={{ marginLeft: tokens.spacing.xs }} />
            </label>
          </div>
          <div>
            <label>
              Estado:
              <select {...register('status')} style={{ marginLeft: tokens.spacing.xs }}>
                <option value="">Todos</option>
                <option value={AppointmentStatus.SCHEDULED}>Agendado</option>
                <option value={AppointmentStatus.COMPLETED}>Completado</option>
                <option value={AppointmentStatus.CANCELLED}>Cancelado</option>
                <option value={AppointmentStatus.NO_SHOW}>No Asistió</option>
              </select>
            </label>
          </div>
          <div>
            <Button type="submit">Filtrar</Button>
          </div>
        </form>
      )}

      {viewMode === 'calendar' && (
        <div>
          <DatePicker
            selected={calendarDate}
            onChange={setCalendarDate}
            inline
          />

          <div style={{ marginTop: tokens.spacing.md }}>
            {loading && <p>Cargando citas...</p>}
            {error && <p style={{ color: tokens.colors.error }}>{error}</p>}

            {appointmentsForDate.length === 0 && <p>No hay citas para esta fecha.</p>}

            {appointmentsForDate.map(appt => (
              <div key={appt.appointment_id} style={{ marginBottom: tokens.spacing.sm, padding: tokens.spacing.sm, backgroundColor: tokens.colors.background_white, borderRadius: tokens.radii.sm, boxShadow: tokens.shadows.sm }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: tokens.spacing.xs }}>
                  <strong>{new Date(appt.appointment_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</strong>
                  <Badge status={appt.status} />
                </div>
                <p>{appt.reason}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'list' && (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Fecha y Hora</th>
              <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Motivo</th>
              <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={3} style={{ padding: tokens.spacing.sm }}>Cargando citas...</td>
              </tr>
            )}
            {error && (
              <tr>
                <td colSpan={3} style={{ padding: tokens.spacing.sm, color: tokens.colors.error }}>{error}</td>
              </tr>
            )}
            {!loading && !error && appointments.length === 0 && (
              <tr>
                <td colSpan={3} style={{ padding: tokens.spacing.sm }}>No hay citas disponibles.</td>
              </tr>
            )}
            {!loading && !error && appointments.map(appt => (
              <tr key={appt.appointment_id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/appointments/${appt.appointment_id}`)}>
                <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{new Date(appt.appointment_datetime).toLocaleString()}</td>
                <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{appt.reason}</td>
                <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}><Badge status={appt.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
