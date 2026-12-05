import React from 'react';
import { Modal } from './Modal';

export const ConfirmationDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  onConfirm,
  onCancel,
}) => (
  <Modal open={open} onClose={onCancel} title={title} maxWidthClass="max-w-md">
    <p className="text-sm text-ink-muted">{message}</p>
    <div className="mt-5 flex justify-end gap-2">
      <button
        type="button"
        onClick={onCancel}
        className="rounded-clinical border border-border bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-beige/50"
      >
        Cancel
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className={`rounded-clinical px-4 py-2 text-xs font-semibold text-white ${
          danger ? 'bg-rose-700 hover:bg-rose-800' : 'bg-forest hover:bg-forest-deep'
        }`}
      >
        {confirmLabel}
      </button>
    </div>
  </Modal>
);
