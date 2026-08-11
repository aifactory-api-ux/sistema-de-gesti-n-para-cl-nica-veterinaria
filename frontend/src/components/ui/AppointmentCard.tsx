import React from 'react';
import Card from './Card';
import { tokens } from '../../styles/tokens';
import { Appointment } from '../../types/models';
import { format } from 'date-fns';

interface AppointmentCardProps {
  appointment: Appointment;
  onClick?: () => void;
}

function statusColor(status: string) {
  switch (status) {
    case 'scheduled':
      return tokens.colors.primary;
    case 'completed':
      return tokens.colors.success;
    case 'cancelled':
      return tokens.colors.error;
    case 'no_show':
      return tokens.colors.warning;
    default:
      return tokens.colors.text_light;
  }
}

export default function AppointmentCard({ appointment, onClick }: AppointmentCardProps) {
  return (
    <Card
      onClick={onClick}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        marginBottom: tokens.spacing.sm,
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacing.xs,
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h3
          style={{
            fontFamily: tokens.typography.font_family_primary,
            fontWeight: 600,
            fontSize: tokens.typography.heading_3.font_size,
            color: tokens.colors.text_dark,
            margin: 0,
          }}
          title={appointment.reason}
        >
          {appointment.reason}
        </h3>
        <span
          style={{
            fontFamily: tokens.typography.font_family_secondary,
            fontWeight: 400,
            fontSize: tokens.typography.body_regular.font_size,
            color: statusColor(appointment.status),
            textTransform: 'capitalize',
          }}
        >
          {appointment.status.replace('_', ' ')}
        </span>
      </div>
      <div
        style={{
          fontFamily: tokens.typography.font_family_secondary,
          fontSize: tokens.typography.body_regular.font_size,
          color: tokens.colors.text_light,
        }}
      >
        <strong>Fecha y hora: </strong>
        {format(new Date(appointment.appointment_datetime), 'dd/MM/yyyy HH:mm')}
      </div>
      <div
        style={{
          fontFamily: tokens.typography.font_family_secondary,
          fontSize: tokens.typography.body_regular.font_size,
          color: tokens.colors.text_light,
        }}
      >
        <strong>Mascota ID: </strong>{appointment.pet_id}
      </div>
      <div
        style={{
          fontFamily: tokens.typography.font_family_secondary,
          fontSize: tokens.typography.body_regular.font_size,
          color: tokens.colors.text_light,
        }}
      >
        <strong>Propietario ID: </strong>{appointment.owner_id}
      </div>
    </Card>
  );
}
