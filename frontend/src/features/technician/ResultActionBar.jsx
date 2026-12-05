import { FileText, ArrowLeft, ClipboardList, Eye, Save, Send } from 'lucide-react';
import { formatDateTime } from './useResultForm';

export function ResultActionBar({ askSubmit, busy, cameFromCompleted, location, navigate, order, readOnly, saveDraft, setShowPreview, showPreview, submitError, submitted }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-4 flex flex-wrap items-center justify-end gap-2.5 sticky bottom-4">
      {submitError && <p role="alert" className="text-xs text-rose-600 mr-auto">{submitError}</p>}
      {!submitError && order.result?.savedAt && !submitted && (
        <p className="text-xs text-slate-500 mr-auto flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5" /> Lưu nháp lúc {formatDateTime(order.result.savedAt)}
        </p>
      )}
      {cameFromCompleted ? (
        <button
          type="button"
          onClick={() => navigate('/technician/results', { state: location.state })}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl hover:bg-teal-100 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại
        </button>
      ) : (
        <button
          type="button"
          onClick={() => navigate('/technician/results')}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 cursor-pointer"
        >
          <ClipboardList className="w-4 h-4" />
          Về danh sách
        </button>
      )}
      {!submitted && (
        <button
          type="button"
          onClick={() => setShowPreview((value) => !value)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer"
        >
          <Eye className="w-4 h-4" />
          {showPreview ? 'Ẩn xem trước' : 'Xem trước phiếu in'}
        </button>
      )}
      {!readOnly && (
        <>
          <button
            type="button"
            onClick={saveDraft}
            disabled={Boolean(busy)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {busy === 'draft' ? 'Đang lưu…' : 'Lưu nháp'}
          </button>
          <button
            type="button"
            onClick={askSubmit}
            disabled={Boolean(busy)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {busy === 'submit' ? 'Đang gửi…' : 'Gửi kết quả'}
          </button>
        </>
      )}
    </div>
  );
}
