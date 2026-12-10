import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Native <dialog> modal following Modern Web Guidance:
 * - Uses showModal() (browser handles top layer, inert page, focus containment, Esc, focus return)
 * - No manual role="dialog" or aria-modal
 * - closedby="any" with pointerdown/pointerup fallback for Safari/older browsers
 */
export default function ModalDialog({ open, onClose, title, titleId, maxWidthClass = 'w-[min(94vw,56rem)]', children }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose?.();
    };

    dialog.addEventListener('close', handleClose);

    // Fallback light-dismiss when native closedby is unavailable
    let pressedOutside = false;
    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom;
    };

    const handlePointerDown = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        pressedOutside = isOutside(e);
      }
    };

    const handlePointerUp = (e) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  const headingId = titleId || 'modal-dialog-title';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...{ closedby: 'any' }}
      className={`${maxWidthClass} overflow-hidden text-slate-100`}
    >
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/95 px-6 py-4">
        <h1 id={headingId} className="text-lg font-bold tracking-tight text-white">
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close modal"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-slate-300 transition hover:bg-slate-700 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-[calc(90dvh-4.5rem)] overflow-y-auto p-6">{children}</div>
    </dialog>
  );
}
