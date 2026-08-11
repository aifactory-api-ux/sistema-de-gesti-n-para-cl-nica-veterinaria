import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { MedicalRecordCreate, RecordType, PetWithOwner } from '../types/models';
import { tokens } from '../styles/tokens';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Alert from '../components/ui/Alert';

interface FormData {
  record_type: RecordType;
  description: string;
  notes?: string;
}

export default function MedicalRecordForm() {
  const { petId } = useParams<{ petId: string }>();
  const navigate = useNavigate();

  const [pet, setPet] = useState<PetWithOwner | null>(null);
  const [loadingPet, setLoadingPet] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  useEffect(() => {
    async function fetchPet() {
      if (!petId) return;
      setLoadingPet(true);
      try {
        const res = await apiFetch(`/api/v1/pets/${petId}`);
        setPet(res);
      } catch (e: any) {
        setError('Error al cargar los datos de la mascota.');
      } finally {
        setLoadingPet(false);
      }
    }
    fetchPet();
  }, [petId]);

  const onSubmit = async (data: FormData) => {
    if (!petId) return;
    setLoadingSubmit(true);
    setError(null);

    // TODO: Replace veterinarian_id with current user id from context/store
    // For now sending placeholder empty string (may cause backend validation issues)
    const payload: MedicalRecordCreate = {
      pet_id: petId,
      veterinarian_id: '', // This should be set from user context (simplified)
      record_type: data.record_type,
      description: data.description,
      notes: data.notes,
    };

    try {
      await apiFetch(`/api/v1/pets/${petId}/medical-records`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      navigate(`/pets/${petId}`);
    } catch (e: any) {
      setError(e.message || 'Error al guardar el registro médico.');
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
        Agregar Registro Médico
      </h1>

      {error && <Alert type="error" message={error} />}

      {loadingPet ? (
        <p>Cargando datos de la mascota...</p>
      ) : pet ? (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div style={{ marginBottom: tokens.spacing.md }}>
            <label htmlFor="record_type">Tipo de Registro:</label>
            <Select id="record_type" {...register('record_type', { required: true })}>
              <option value="consultation">Consulta</option>
              <option value="vaccination">Vacunación</option>
              <option value="surgery">Cirugía</option>
              <option value="laboratory">Laboratorio</option>
              <option value="checkup">Chequeo</option>
              <option value="other">Otro</option>
            </Select>
            {errors.record_type && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
          </div>

          <div style={{ marginBottom: tokens.spacing.md }}>
            <label htmlFor="description">Descripción:</label>
            <textarea
              id="description"
              {...register('description', { required: true, maxLength: 1000 })}
              rows={4}
            />
            {errors.description && <p style={{ color: tokens.colors.error }}>Este campo es obligatorio.</p>}
          </div>

          <div style={{ marginBottom: tokens.spacing.md }}>
            <label htmlFor="notes">Notas (opcional):</label>
            <textarea id="notes" {...register('notes')} rows={3} />
          </div>

          <div>
            <Button type="submit" disabled={loadingSubmit}>Guardar Registro</Button>
          </div>
        </form>
      ) : (
        <p>No se encontró la mascota.</p>
      )}
    </div>
  );
}
