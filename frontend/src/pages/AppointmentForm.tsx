import React, { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { Appointment, AppointmentCreate, PetWithOwner } from '../types/models';
import { tokens } from '../styles/tokens';
import DatePicker from '../components/ui/DatePicker';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Alert from '../components/ui/Alert';

interface FormData {
  pet_id: string;
  appointment_datetime: string;
  reason: string;
  notes?: string;
}

export default function AppointmentForm() {
  const navigate = useNavigate();
  const { appointmentId } = useParams<{ appointmentId: string }>();
  const isEditMode = !!appointmentId;

  const [pets, setPets] = useState<PetWithOwner[]>([]);
  const [loadingPets, setLoadingPets] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, control, setValue, formState: { errors } } = useForm<FormData>();

  useEffect(() => {
    async function fetchPets() {
      setLoadingPets(true);
      try {
        const res = await apiFetch('/api/v1/pets');
        setPets(res.items);
      } catch (e: any) {
        setError('Error al cargar las mascotas.');
      } finally {
        setLoadingPets(false);
      }
    }
    fetchPets();
  }, []);

  useEffect(() => {
    if (isEditMode) {
      (async () => {
        setLoadingSubmit(true);
        try {
          const res: Appointment = await apiFetch(`/api/v1/appointments/${appointmentId}`);
          setValue('pet_id', res.pet_id);
          setValue('appointment_datetime', res.appointment_datetime);
          setValue('reason', res.reason);
          setValue('notes', res.notes || '');
          setLoadingSubmit(false);
        } catch (e: any) {
          setError('Error al cargar la cita.');
          setLoadingSubmit(false);
        }
      })();
    }
  }, [appointmentId, isEditMode, setValue]);

  const onSubmit = async (data: FormData) => {
    setLoadingSubmit(true);
    setError(null);

    // Find the selected pet to extract owner_id
    const selectedPet = pets.find(p => p.pet_id === data.pet_id);
    if (!selectedPet) {
      setError('Debe seleccionar una mascota válida.');
      setLoadingSubmit(false);
      return;
    }

    const payload: AppointmentCreate = {
      pet_id: data.pet_id,
      owner_id: selectedPet.owner.owner_id,
      appointment_datetime: data.appointment_datetime,
      reason: data.reason,
      notes: data.notes,
    };

    try {
      if (isEditMode) {
        await apiFetch(`/api/v1/appointments/${appointmentId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/api/v1/appointments', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      navigate('/appointments');
    } catch (e: any) {
      setError(e.message || 'Error al guardar la cita.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div style={{ padding: tokens.spacing.lg, maxWidth: 600, margin: '0 auto' }}>
      <h1
        style={{
          fontSize: tokens.typography.heading_1.font_size,
          fontWeight: tokens.typography.heading_1.font_weight,
          marginBottom: tokens.spacing.lg,
        }}
      >
        {isEditMode ? 'Editar Cita' : 'Crear Nueva Cita'}
      </h1>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="pet">Mascota:</label>
          <select id="pet" {...register('pet_id', { required: true })} disabled={loadingPets}>
            <option value="">Seleccione una mascota</option>
            {pets.map(p => (
              <option key={p.pet_id} value={p.pet_id}>{p.name} (Dueño: {p.owner.name})</option>
            ))}
          </select>
          {errors.pet_id && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="appointment_datetime">Fecha y Hora:</label>
          <Controller
            name="appointment_datetime"
            control={control}
            rules={{ required: true }}
            render={({ field }) => (
              <DatePicker
                selected={field.value ? new Date(field.value) : null}
                onChange={(date) => field.onChange(date?.toISOString() || '')}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={15}
                dateFormat="yyyy-MM-dd HH:mm"
                placeholderText="Seleccione fecha y hora"
              />
            )}
          />
          {errors.appointment_datetime && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="reason">Motivo:</label>
          <input
            id="reason"
            type="text"
            {...register('reason', { required: true, maxLength: 255 })}
          />
          {errors.reason && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="notes">Notas (opcional):</label>
          <textarea id="notes" {...register('notes')} rows={3} />
        </div>

        <div>
          <Button type="submit" disabled={loadingSubmit}>
            {isEditMode ? 'Actualizar Cita' : 'Crear Cita'}
          </Button>
        </div>
      </form>
    </div>
  );
}
