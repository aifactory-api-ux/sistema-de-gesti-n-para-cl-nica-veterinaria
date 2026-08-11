import React from 'react';
import { tokens } from '../../styles/tokens';

interface TableProps<T> {
  columns: string[];
  data: T[];
  renderRow: (row: T) => JSX.Element;
  loading?: boolean;
  page?: number;
  pageCount?: number;
  onPageChange?: (page: number) => void;
}

export default function Table<T>({
  columns,
  data,
  renderRow,
  loading = false,
  page = 1,
  pageCount = 1,
  onPageChange,
}: TableProps<T>) {
  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          boxShadow: tokens.shadows.sm,
          backgroundColor: tokens.colors.background_white,
          borderRadius: tokens.radii.md,
          overflow: 'hidden',
        }}
      >
        <thead style={{ backgroundColor: tokens.colors.primary_light }}>
          <tr>
            {columns.map((col) => (
              <th
                key={col}
                style={{
                  padding: tokens.spacing.sm,
                  textAlign: 'left',
                  color: tokens.colors.background_white,
                  fontFamily: tokens.typography.font_family_primary,
                  fontWeight: tokens.typography.heading_3.font_weight,
                }}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: tokens.spacing.md }}>
                Cargando datos...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: tokens.spacing.md }}>
                No hay datos disponibles.
              </td>
            </tr>
          ) : (
            data.map(renderRow)
          )}
        </tbody>
      </table>

      {(pageCount > 1 && onPageChange) && (
        <div
          style={{
            marginTop: tokens.spacing.md,
            display: 'flex',
            justifyContent: 'center',
            gap: tokens.spacing.sm,
          }}
        >
          <button
            style={{
              padding: tokens.spacing.xs + ' ' + tokens.spacing.sm,
              borderRadius: tokens.radii.sm,
              border: `1px solid ${tokens.colors.border}`,
              backgroundColor: tokens.colors.background_white,
              cursor: page <= 1 ? 'not-allowed' : 'pointer',
              color: page <= 1 ? tokens.colors.text_light : tokens.colors.text_dark,
            }}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Anterior
          </button>
          <span
            style={{
              padding: tokens.spacing.xs + ' ' + tokens.spacing.sm,
              lineHeight: '24px',
              color: tokens.colors.text_dark,
            }}
          >
            {page} / {pageCount}
          </span>
          <button
            style={{
              padding: tokens.spacing.xs + ' ' + tokens.spacing.sm,
              borderRadius: tokens.radii.sm,
              border: `1px solid ${tokens.colors.border}`,
              backgroundColor: tokens.colors.background_white,
              cursor: page >= pageCount ? 'not-allowed' : 'pointer',
              color: page >= pageCount ? tokens.colors.text_light : tokens.colors.text_dark,
            }}
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            Siguiente
          </button>
        </div>
      )}
    </div>
  );
}
