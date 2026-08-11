import React from 'react';
import { useEffect, useState } from 'react';
import { DashboardStats, Appointment, Notification } from '../types/models';
import { apiFetch } from '../services/api';
import StatCard from '../components/ui/StatCard';
import AppointmentCard from '../components/ui/AppointmentCard';
import Button from '../components/ui/Button';
import { tokens } from '../styles/tokens';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStats() {
      setLoading(true);
      setError(null);
      try {
        // Fetch dashboard statistics
        const statsData = await apiFetch('/api/v1/dashboard/stats');
        setStats(statsData);

        // Fetch today's appointments
        const todayAppts = await apiFetch('/api/v1/appointments?from_date='+ new Date().toISOString().split('T')[0] + '&to_date=' + new Date().toISOString().split('T')[0]);
        setTodayAppointments(todayAppts.items || []);

        // Fetch upcoming reminders (notifications with status pending)
        const reminders = await apiFetch('/api/v1/notifications?status=pending');
        setUpcomingReminders(reminders);
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return <div style={{ padding: tokens.spacing.lg, fontFamily: tokens.typography.font_family_primary }}>Cargando...</div>;
  }

  if (error) {
    return <div style={{ padding: tokens.spacing.lg, color: tokens.colors.error, fontFamily: tokens.typography.font_family_primary }}>Error: {error}</div>;
  }

  return (
    <div style={{ padding: tokens.spacing.lg, fontFamily: tokens.typography.font_family_primary, display: 'flex', flexDirection: 'column', gap: tokens.spacing.xl }}>
      <h1
        style={{
          fontSize: tokens.typography.heading_1.font_size,
          fontWeight: tokens.typography.heading_1.font_weight as any,
          marginBottom: tokens.spacing.md,
          color: tokens.colors.text_dark,
        }}
      >
        Panel de Control
      </h1>

      {/* Stats Cards Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: tokens.spacing.md,
        }}
      >
        <StatCard label="Mascotas Registradas" value={stats?.total_pets ?? 0} />
        <StatCard label="Citas para Hoy" value={stats?.total_appointments_today ?? 0} />
        <StatCard label="Próximas Citas" value={stats?.upcoming_appointments ?? 0} />
        <StatCard label="Notificaciones Pendientes" value={stats?.notifications_pending ?? 0} />
      </div>

      {/* Today's Appointments Section */}
      <section>
        <h2
          style={{
            ...tokens.typography.heading_2,
            color: tokens.colors.text_dark,
            marginBottom: tokens.spacing.sm,
          }}
        >
          Citas para Hoy
        </h2>
        {todayAppointments.length === 0 ? (
          <p style={{ color: tokens.colors.text_light }}>No hay citas para hoy.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: tokens.spacing.sm }}>
            {todayAppointments.map((appt) => (
              <AppointmentCard key={appt.appointment_id} appointment={appt} onClick={() => alert(`Abrir detalles de cita ID: ${appt.appointment_id}`)} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Reminders Section */}
      <section>
        <h2
          style={{
            ...tokens.typography.heading_2,
            color: tokens.colors.text_dark,
            marginBottom: tokens.spacing.sm,
            marginTop: tokens.spacing.lg,
          }}
        >
          Recordatorios Próximos
        </h2>
        {upcomingReminders.length === 0 ? (
          <p style={{ color: tokens.colors.text_light }}>
            No hay recordatorios próximos.
          </p>
        ) : (
          <ul style={{ listStyleType: 'none', paddingLeft: 0 }}>
            {upcomingReminders.map((notif) => (
              <li
                key={notif.notification_id}
                style={{
                  padding: tokens.spacing.sm,
                  backgroundColor: tokens.colors.background_white,
                  borderRadius: tokens.radii.sm,
                  boxShadow: tokens.shadows.sm,
                  marginBottom: tokens.spacing.xs,
                  cursor: 'default',
                }}
                title={notif.message}
              >
                <strong>{new Date(notif.scheduled_datetime).toLocaleDateString()}</strong>: {notif.message}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Quick Action Buttons */}
      <section style={{ marginTop: tokens.spacing.xl, display: 'flex', gap: tokens.spacing.sm }}>
        <Button variant="primary" onClick={() => alert('Navegar a Registrar Mascota')}>Registrar Mascota</Button>
        <Button variant="secondary" onClick={() => alert('Navegar a Agendar Cita')}>Agendar Cita</Button>
      </section>
    </div>
  );
}
