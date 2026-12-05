import { useState } from "react";
import { ConfirmModal } from "../../components/ConfirmModal";
import { LOCK_REASON_MAX, lockReasonMessage } from "./useAccounts";

// UC-10: hỏi lý do trước khi khóa tài khoản.
export function LockAccountModal({ account, onConfirm, onClose }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function handleConfirm() {
    const trimmed = reason.trim();
    const message = lockReasonMessage(trimmed);
    if (message) {
      setError(message);
      return;
    }
    return onConfirm(trimmed);
  }

  return (
    <ConfirmModal
      isOpen
      title={`Khóa tài khoản ${account.username}`}
      description="Vui lòng cung cấp lý do khóa tài khoản này (tối đa 500 ký tự)."
      confirmText="Khóa tài khoản"
      variant="destructive"
      onConfirm={handleConfirm}
      onClose={onClose}
    >
      <div className="mt-3">
        <label htmlFor="lock-reason" className="block text-xs font-semibold text-slate-700 mb-1.5">
          Lý do khóa <span className="text-rose-500">*</span>
        </label>
        <textarea
          id="lock-reason"
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setError("");
          }}
          placeholder="Ví dụ: Nghỉ việc, chuyển công tác, vi phạm quy định..."
          maxLength={LOCK_REASON_MAX}
          autoFocus
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "lock-reason-error" : undefined}
          className="w-full text-xs rounded-xl border border-[#d5e0dc] p-3 focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:border-transparent"
        />
        <div className="flex justify-between gap-2 mt-1">
          <p id="lock-reason-error" role="alert" className="text-[11px] text-rose-600">
            {error}
          </p>
          <span className="text-[11px] text-slate-400 shrink-0">
            {reason.length}/{LOCK_REASON_MAX} ký tự
          </span>
        </div>
      </div>
    </ConfirmModal>
  );
}
