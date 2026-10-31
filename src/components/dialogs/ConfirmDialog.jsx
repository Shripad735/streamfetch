import Button from "../ui/Button";
import Modal from "./Modal";

function ConfirmDialog({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger",
  onConfirm,
  onCancel
}) {
  if (!open) return null;

  return (
    <Modal
      title={title}
      width="max-w-md"
      onClose={onCancel}
      footer={
        <>
          <Button variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={tone === "danger" ? "danger" : "primary"} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm text-app-muted">{message}</p>
    </Modal>
  );
}

export default ConfirmDialog;
