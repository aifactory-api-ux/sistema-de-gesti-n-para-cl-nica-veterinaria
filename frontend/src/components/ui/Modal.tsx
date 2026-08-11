import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { tokens } from '../../styles/tokens';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  useEffect(() => {
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', onEsc);
    }

    return () => {
      document.removeEventListener('keydown', onEsc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        padding: tokens.spacing.md,
      }}
      onClick={onClose}
    >
      <div
        style={{
          backgroundColor: tokens.colors.background_white,
          borderRadius: tokens.radii.md,
          padding: tokens.spacing.lg,
          width: '100%',
          maxWidth: 600,
          boxShadow: tokens.shadows.lg,
          boxSizing: 'border-box',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <h2
            style={{
              fontFamily: tokens.typography.font_family_primary,
              fontSize: tokens.typography.heading_2.font_size,
              fontWeight: tokens.typography.heading_2.font_weight,
              marginTop: 0,
              marginBottom: tokens.spacing.md,
              color: tokens.colors.text_dark,
            }}
          >
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
