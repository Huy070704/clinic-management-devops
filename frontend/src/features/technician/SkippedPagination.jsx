import { ChevronLeft, ChevronRight } from 'lucide-react';

const SKIPPED_PAGE_SIZES = [10, 20, 50];

export function SkippedPagination({ setSkippedPage, setSkippedPageSize, skippedEndIndex, skippedPageSize, skippedStartIndex, totalSkippedPages, totalSkippedRecords, validSkippedPage }) {
  return (
    <div className="px-5 py-3 bg-white border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
      <div className="text-slate-600 font-medium">
        Hiển thị <strong className="text-slate-900">{skippedStartIndex}–{skippedEndIndex}</strong> trên{' '}
        <strong className="text-slate-900">{totalSkippedRecords}</strong> bệnh nhân bỏ qua
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-slate-500">
          <span>Số dòng:</span>
          <select
            value={skippedPageSize}
            onChange={(e) => {
              setSkippedPageSize(Number(e.target.value));
              setSkippedPage(1);
            }}
            className="h-8 px-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#0d9488] cursor-pointer"
          >
            {SKIPPED_PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size} / trang
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSkippedPage((prev) => Math.max(1, prev - 1))}
            disabled={validSkippedPage <= 1}
            className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            title="Trang trước"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Trước</span>
          </button>

          <span className="px-3 py-1 font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-lg text-xs">
            Trang {validSkippedPage} / {totalSkippedPages}
          </span>

          <button
            type="button"
            onClick={() => setSkippedPage((prev) => Math.min(totalSkippedPages, prev + 1))}
            disabled={validSkippedPage >= totalSkippedPages}
            className="h-8 px-2.5 inline-flex items-center gap-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            title="Trang sau"
          >
            <span className="hidden sm:inline">Sau</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
