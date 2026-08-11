import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../../services/api';
import { Owner, OwnerCreate, OwnerUpdate } from '../../types/models';
import { tokens } from '../../styles/tokens';
import Button from '../ui/Button';
import Alert from '../ui/Alert';

interface FormData {
  name: string;
  email: string;
  phone: string;
  address?: string;
  notes?: string;
}

export default function OwnerForm() {
  const { ownerId } = useParams<{ ownerId: string }>();
  const navigate = useNavigate();
  const isEditMode = !!ownerId;

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormData>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      apiFetch(`/api/v1/owners/${ownerId}`)
        .then((res: Owner) => {
          setValue('name', res.name);
          setValue('email', res.email);
          setValue('phone', res.phone);
          setValue('address', res.address || '');
          setValue('notes', res.notes || '');
          setLoading(false);
        })
        .catch(() => {
          setError('Error al cargar los datos del propietario.');
          setLoading(false);
        });
    }
  }, [isEditMode, ownerId, setValue]);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setError(null);
    try {
      if (isEditMode) {
        await apiFetch(`/api/v1/owners/${ownerId}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        });
      } else {
        await apiFetch('/api/v1/owners', {
          method: 'POST',
          body: JSON.stringify(data),
        });
      }
      navigate('/owners');
    } catch (e: any) {
      setError(e.message || 'Error al guardar el propietario.');
    } finally {
      setLoading(false);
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
        {isEditMode ? 'Editar Propietario' : 'Crear Nuevo Propietario'}
      </h1>

      {error && <Alert type="error" message={error} />}

      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="name">Nombre:</label>
          <input id="name" type="text" {...register('name', { required: true })} />
          {errors.name && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="email">Correo Electrónico:</label>
          <input id="email" type="email" {...register('email', { required: true })} />
          {errors.email && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="phone">Teléfono:</label>
          <input id="phone" type="tel" {...register('phone', { required: true })} />
          {errors.phone && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="address">Dirección (opcional):</label>
          <input id="address" type="text" {...register('address')} />
        </div>

        <div style={{ marginBottom: tokens.spacing.md }}>
          <label htmlFor="notes">Notas (opcional):</label>
          <textarea id="notes" {...register('notes')} rows={3} />
        </div>

        <div>
          <Button type="submit" disabled={loading}>{isEditMode ? 'Actualizar Propietario' : 'Crear Propietario'}</Button>
        </div>
      </form>
    </div>
  );
}
