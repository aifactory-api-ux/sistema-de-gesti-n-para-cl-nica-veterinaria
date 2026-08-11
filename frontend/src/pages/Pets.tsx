import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { tokens } from '../styles/tokens';
import { PetWithOwner } from '../types/models';
import { apiFetch } from '../services/api';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import PetForm from '../components/forms/PetForm';
import Modal from '../components/ui/Modal';

interface PetsQuery {
  search?: string;
  species?: string;
  page: number;
  page_size: number;
}

interface PaginatedPets {
  data: PetWithOwner[];
  total: number;
  page: number;
  page_size: number;
}

export default function Pets() {
  const navigate = useNavigate();
  const [pets, setPets] = useState<PetWithOwner[]>([]);
  const [totalPets, setTotalPets] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speciesOptions, setSpeciesOptions] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    register,
    formState: { errors },
  } = useForm<{ search: string; species: string }>({
    defaultValues: { search: '', species: '' },
  });

  const fetchPets = async (query: PetsQuery) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query.search) params.append('search', query.search);
      if (query.species) params.append('species', query.species);
      params.append('page', query.page.toString());
      params.append('page_size', query.page_size.toString());

      const response = await apiFetch(`/api/v1/pets?${params.toString()}`);
      const data: PaginatedPets = response;
      setPets(data.data);
      setTotalPets(data.total);
      setPage(data.page);

      // Extract unique species for filter dropdown
      const speciesSet = new Set<string>(data.data.map((p) => p.species));
      setSpeciesOptions(Array.from(speciesSet));
    } catch (err: any) {
      setError(err.message || 'Error al cargar mascotas');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const subscription = watch((value) => {
      fetchPets({
        search: value.search,
        species: value.species,
        page: 1,
        page_size: pageSize,
      });
    });
    return () => subscription.unsubscribe();
  }, [watch, pageSize]);

  useEffect(() => {
    // Initial fetch
    fetchPets({ page: 1, page_size: pageSize });
  }, [pageSize]);

  const openPetDetail = (pet_id: string) => {
    navigate(`/pets/${pet_id}`);
  };

  const onCreatePet = () => {
    setShowModal(true);
  };

  const onPetCreated = () => {
    setShowModal(false);
    fetchPets({ page, page_size: pageSize });
  };

  const pageCount = Math.ceil(totalPets / pageSize);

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
        Gestión de Mascotas
      </h1>

      <div
        style={{
          display: 'flex',
          gap: tokens.spacing.md,
          marginBottom: tokens.spacing.md,
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Controller
          name="search"
          control={control}
          render={({ field }) => (
            <Input
              {...field}
              placeholder="Buscar por nombre de mascota o cliente"
              error={errors.search?.message}
              style={{ flexGrow: 1, minWidth: 250 }}
            />
          )}
        />

        <Controller
          name="species"
          control={control}
          render={({ field }) => (
            <Select
              {...field}
              placeholder="Filtro por especie"
              options={speciesOptions.map((s) => ({ label: s, value: s }))}
              isClearable
              style={{ minWidth: 150 }}
            />
          )}
        />

        <button
          style={{
            backgroundColor: tokens.colors.primary,
            color: tokens.colors.background_white,
            border: 'none',
            padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
            borderRadius: tokens.radii.sm,
            boxShadow: tokens.shadows.sm,
            cursor: 'pointer',
          }}
          onClick={onCreatePet}
        >
          Nueva Mascota
        </button>
      </div>

      {error && <p style={{ color: tokens.colors.error }}>{error}</p>}

      <Table
        columns={['Nombre', 'Especie', 'Raza', 'Dueño', 'Acciones']}
        data={pets}
        renderRow={(pet) => (
          <tr
            key={pet.pet_id}
            onClick={() => openPetDetail(pet.pet_id)}
            style={{ cursor: 'pointer' }}
          >
            <td>{pet.name}</td>
            <td>{pet.species}</td>
            <td>{pet.breed ?? '-'}</td>
            <td>{pet.owner.name}</td>
            <td>
              {/* Placeholder for future actions */}
            </td>
          </tr>
        )}
        loading={loading}
        page={page}
        pageCount={pageCount}
        onPageChange={setPage}
      />

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Registrar Nueva Mascota">
        <PetForm onSuccess={onPetCreated} />
      </Modal>
    </div>
  );
}
