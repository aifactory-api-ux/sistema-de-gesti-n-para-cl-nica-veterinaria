import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiFetch } from '../services/api';
import { MedicalRecord } from '../types/models';
import { tokens } from '../styles/tokens';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function MedicalRecords() {
  const { petId } = useParams<{ petId: string }>();
  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchMedicalRecords() {
      if (!petId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch(`/api/v1/pets/${petId}/medical-records`);
        setMedicalRecords(res.items || []);
      } catch (e: any) {
        setError('Error al cargar el historial médico.');
      } finally {
        setLoading(false);
      }
    }
    fetchMedicalRecords();
  }, [petId]);

  return (
    <div style={{ padding: tokens.spacing.lg }}>
      <h1 style={{ fontSize: tokens.typography.heading_1.font_size, fontWeight: tokens.typography.heading_1.font_weight, marginBottom: tokens.spacing.lg }}>
        Historial Médico
      </h1>

      <div style={{ marginBottom: tokens.spacing.lg }}>
        <Link to={`/pets/${petId}`}>
          <Button>Volver a Detalle de Mascota</Button>
        </Link>
        <Link to={`/pets/${petId}/medical-records/new`} style={{ marginLeft: tokens.spacing.md }}>
          <Button>Agregar Nuevo Registro Médico</Button>
        </Link>
      </div>

      {loading && <p>Cargando registros médicos...</p>}
      {error && <p style={{ color: tokens.colors.error }}>{error}</p>}

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Tipo</th>
            <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Descripción</th>
            <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Notas</th>
            <th style={{ borderBottom: `2px solid ${tokens.colors.border}`, padding: tokens.spacing.sm, textAlign: 'left' }}>Fecha</th>
          </tr>
        </thead>
        <tbody>
          {medicalRecords.length === 0 && !loading && !error && (
            <tr>
              <td colSpan={4} style={{ padding: tokens.spacing.sm }}>No hay registros médicos disponibles.</td>
            </tr>
          )}
          {medicalRecords.map(record => (
            <tr key={record.record_id}>
              <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{record.record_type}</td>
              <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{record.description}</td>
              <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{record.notes || '-'}</td>
              <td style={{ borderBottom: `1px solid ${tokens.colors.border}`, padding: tokens.spacing.sm }}>{new Date(record.record_date).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
