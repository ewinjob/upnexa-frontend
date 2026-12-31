import Modal from './Modal.jsx';
import { Spinner } from './Spinner.jsx';
import { btnDanger, btnDark, btnLight } from './buttonStyles.js';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      dismissible={!loading}
      title={title}
      description={description}
      footer={
        <>
          <button type="button" className={btnLight} onClick={onClose} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={tone === 'danger' ? btnDanger : btnDark}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && <Spinner className="h-4 w-4" />}
            {confirmLabel}
          </button>
        </>
      }
    />
  );
}
