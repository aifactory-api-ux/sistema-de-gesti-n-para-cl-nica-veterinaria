import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PetWithOwner, MedicalRecord, Appointment } from '../types/models';
import { apiFetch } from '../services/api';
import { tokens } from '../styles/tokens';
import Table from '../components/ui/Table';

export default function PetDetail() {
  const { pet_id } = useParams<{ pet_id: string }>();
  const [pet, setPet] = useState<PetWithOwner | null>(null);
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loadingPet, setLoadingPet] = useState(false);
  const [loadingMedicalRecords, setLoadingMedicalRecords] = useState(false);
  const [loadingAppointments, setLoadingAppointments] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'medical' | 'appointments'>('medical');
  const [error, setError] = useState<string | null>(null);

  const fetchPetDetail = async () => {
    if (!pet_id) return;
    setLoadingPet(true);
    setError(null);
    try {
      const data: PetWithOwner = await apiFetch(`/api/v1/pets/${pet_id}`);
      setPet(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los detalles de la mascota');
    } finally {
      setLoadingPet(false);
    }
  };

  const fetchMedicalRecords = async () => {
    if (!pet_id) return;
    setLoadingMedicalRecords(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: '1', page_size: '20' });
      const data = await apiFetch(`/api/v1/pets/${pet_id}/medical-records?${params.toString()}`);
      setMedicalRecords(data.data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar los historiales médicos');
    } finally {
      setLoadingMedicalRecords(false);
    }
  };

  const fetchAppointments = async () => {
    if (!pet_id) return;
    setLoadingAppointments(true);
    setError(null);
    try {
      const data: Appointment[] = await apiFetch(`/api/v1/pets/${pet_id}/appointments`);
      setAppointments(data);
    } catch (err: any) {
      setError(err.message || 'Error al cargar las citas');
    } finally {
      setLoadingAppointments(false);
    }
  };

  useEffect(() => {
    fetchPetDetail();
  }, [pet_id]);

  useEffect(() => {
    if (selectedTab === 'medical') {
      fetchMedicalRecords();
    } else if (selectedTab === 'appointments') {
      fetchAppointments();
    }
  }, [pet_id, selectedTab]);

  if (!pet_id) return <p>ID de mascota no proporcionado.</p>;

  return (
    <div style={{ padding: tokens.spacing.lg }}>
      <h1
        style={{
          fontFamily: tokens.typography.font_family_primary,
          fontSize: tokens.typography.heading_2.font_size,
          fontWeight: tokens.typography.heading_2.font_weight,
          marginBottom: tokens.spacing.md,
          color: tokens.colors.text_dark,
        }}
      >
        Ficha de Mascota
      </h1>

      {error && <p style={{ color: tokens.colors.error }}>{error}</p>}

      {loadingPet ? (
        <p>Cargando datos de la mascota...</p>
      ) : pet ? (
        <>
          <section
            style={{
              marginBottom: tokens.spacing.lg,
              borderRadius: tokens.radii.md,
              backgroundColor: tokens.colors.background_white,
              padding: tokens.spacing.md,
              boxShadow: tokens.shadows.sm,
            }}
          >
            <h2
              style={{
                fontFamily: tokens.typography.font_family_primary,
                fontSize: tokens.typography.heading_3.font_size,
                fontWeight: tokens.typography.heading_3.font_weight,
                marginBottom: tokens.spacing.sm,
                color: tokens.colors.text_dark,
              }}
            >
              Información Básica
            </h2>
            <p><strong>Nombre:</strong> {pet.name}</p>
            <p><strong>Especie:</strong> {pet.species}</p>
            <p><strong>Raza:</strong> {pet.breed ?? '-'}</p>
            <p><strong>Fecha de Nacimiento:</strong> {pet.date_of_birth ?? '-'}</p>
            <p><strong>Género:</strong> {pet.gender}</p>
            <p><strong>Color:</strong> {pet.color ?? '-'}</p>
            <p><strong>Nº Microchip:</strong> {pet.microchip_number ?? '-'}</p>
            <p><strong>Peso:</strong> {pet.weight ? `${pet.weight} kg` : '-'}</p>
            <p><strong>Notas:</strong> {pet.notes ?? '-'}</p>
          </section>

          <section
            style={{
              marginBottom: tokens.spacing.lg,
              borderRadius: tokens.radii.md,
              backgroundColor: tokens.colors.background_white,
              padding: tokens.spacing.md,
              boxShadow: tokens.shadows.sm,
            }}
          >
            <h2
              style={{
                fontFamily: tokens.typography.font_family_primary,
                fontSize: tokens.typography.heading_3.font_size,
                fontWeight: tokens.typography.heading_3.font_weight,
                marginBottom: tokens.spacing.sm,
                color: tokens.colors.text_dark,
              }}
            >
              Dueño
            </h2>
            <p><strong>Nombre:</strong> {pet.owner.name}</p>
            <p><strong>Email:</strong> {pet.owner.email}</p>
            <p><strong>Teléfono:</strong> {pet.owner.phone}</p>
            <p><strong>Dirección:</strong> {pet.owner.address ?? '-'}</p>
            <p><strong>Notas:</strong> {pet.owner.notes ?? '-'}</p>
          </section>

          <section style={{ marginBottom: tokens.spacing.lg }}>
            <div style={{ display: 'flex', gap: tokens.spacing.md, marginBottom: tokens.spacing.md }}>
              <button
                type="button"
                style={{
                  backgroundColor:
                    selectedTab === 'medical' ? tokens.colors.primary : tokens.colors.background_white,
                  color: selectedTab === 'medical' ? tokens.colors.background_white : tokens.colors.text_dark,
                  border: `1px solid ${tokens.colors.border}`,
                  borderRadius: tokens.radii.sm,
                  padding: `${tokens.spacing.xs} ${tokens.spacing.md}`,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedTab('medical')}
              >
                Historial Médico
              </button>
              <button
                type="button"
                style={{
                  backgroundColor:
                    selectedTab === 'appointments' ? tokens.colors.primary : tokens.colors.background_white,
                  color: selectedTab === 'appointments' ? tokens.colors.background_white : tokens.colors.text_dark,
                  border: `1px solid ${tokens.colors.border}`,
                  borderRadius: tokens.radii.sm,
                  padding: `${tokens.spacing.xs} ${tokens.spacing.md}`,
                  cursor: 'pointer',
                }}
                onClick={() => setSelectedTab('appointments')}
              >
                Citas
              </button>
            </div>

            {selectedTab === 'medical' ? (
              loadingMedicalRecords ? (
                <p>Cargando historial médico...</p>
              ) : medicalRecords.length === 0 ? (
                <p>No hay registros médicos para esta mascota.</p>
              ) : (
                <Table
                  columns={['Fecha', 'Tipo', 'Descripción', 'Notas']}
                  data={medicalRecords}
                  renderRow={(record) => (
                    <tr key={record.record_id}>
                      <td>{new Date(record.record_date).toLocaleDateString()}</td>
                      <td>{record.record_type}</td>
                      <td>{record.description}</td>
                      <td>{record.notes ?? '-'}</td>
                    </tr>
                  )}
                  loading={loadingMedicalRecords}
                />
              )
            ) : selectedTab === 'appointments' ? (
              loadingAppointments ? (
                <p>Cargando citas...</p>
              ) : appointments.length === 0 ? (
                <p>No hay citas programadas para esta mascota.</p>
              ) : (
                <Table
                  columns={['Fecha y Hora', 'Motivo', 'Estado', 'Notas']}
                  data={appointments}
                  renderRow={(appt) => (
                    <tr key={appt.appointment_id}>
                      <td>{new Date(appt.appointment_datetime).toLocaleString()}</td>
                      <td>{appt.reason}</td>
                      <td>{appt.status}</td>
                      <td>{appt.notes ?? '-'}</td>
                    </tr>
                  )}
                  loading={loadingAppointments}
                />
              )
            ) : null}
          </section>
        </>
      ) : (
        <p>No se encontró la mascota especificada.</p>
      )}
    </div>
  );
}
