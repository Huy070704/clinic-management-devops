import { Clock, ListOrdered, SkipForward } from 'lucide-react';

export function QueueTabs({ activeQueueList, activeTab, setActiveTab, setSkippedPage, skippedList, unconfirmedList }) {
  return (
    <div className="flex items-center gap-2 border-b border-slate-200/80 pb-0 overflow-x-auto">
      {/* Tab 1: Chờ tiếp nhận / Chưa đến (Chưa có STT) */}
      <button
        type="button"
        onClick={() => setActiveTab('waiting_unconfirmed')}
        className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'waiting_unconfirmed'
            ? 'border-[#0d9488] text-[#0d9488]'
            : 'border-transparent text-slate-500 hover:text-slate-800'
        }`}
      >
        <Clock className="w-4 h-4" />
        <span>Chờ tiếp nhận / Chưa đến</span>
        <span
          className={`ml-1 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
            activeTab === 'waiting_unconfirmed'
              ? 'bg-amber-50 text-amber-700 border border-amber-200/60'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {unconfirmedList.length}
        </span>
      </button>

      {/* Tab 2: Hàng đợi vào phòng (Đã có STT - Active Queue) */}
      <button
        type="button"
        onClick={() => setActiveTab('active_queue')}
        className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'active_queue'
            ? 'border-[#0d9488] text-[#0d9488]'
            : 'border-transparent text-slate-500 hover:text-slate-800'
        }`}
      >
        <ListOrdered className="w-4 h-4" />
        <span>Hàng đợi vào phòng</span>
        <span
          className={`ml-1 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
            activeTab === 'active_queue'
              ? 'bg-teal-50 text-[#0d9488] border border-teal-200/60'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {activeQueueList.length}
        </span>
      </button>

      {/* Tab 3: Đã bỏ qua (Vắng mặt - UC-46) */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('skipped');
          setSkippedPage(1);
        }}
        className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
          activeTab === 'skipped'
            ? 'border-[#0d9488] text-[#0d9488]'
            : 'border-transparent text-slate-500 hover:text-slate-800'
        }`}
      >
        <SkipForward className="w-4 h-4" />
        <span>Đã bỏ qua</span>
        <span
          className={`ml-1 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
            activeTab === 'skipped'
              ? 'bg-rose-50 text-rose-700 border border-rose-200/60'
              : 'bg-slate-100 text-slate-600'
          }`}
        >
          {skippedList.length}
        </span>
      </button>
    </div>
  );
}
