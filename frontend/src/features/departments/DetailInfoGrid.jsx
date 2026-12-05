export function DetailInfoGrid({ isActive, item }) {
  return (
    <div className={`grid grid-cols-2 ${item.serviceGroupName ? 'sm:grid-cols-5' : 'sm:grid-cols-4'} gap-3 bg-[#f8faf9] p-3.5 rounded-xl border border-slate-100`}>
      <div>
        <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Trạng thái</span>
        <span
          className={`inline-flex items-center px-2 py-0.5 rounded-md font-semibold text-[11px] border ${
            isActive
              ? 'bg-[#e3f6ec] text-[#1f9d68] border-[#c6ebd8]'
              : 'bg-[#fde9eb] text-[#d93b4a] border-[#f9cfd4]'
          }`}
        >
          {isActive ? 'Đang hoạt động' : 'Tạm ngưng'}
        </span>
      </div>
      <div>
        <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Phân loại</span>
        <span className="font-semibold text-slate-800">
          {item.type === 'EXAMINATION'
            ? 'Khám lâm sàng'
            : item.type === 'PARACLINICAL'
            ? 'Cận lâm sàng'
            : item.type === 'ADMINISTRATIVE'
            ? 'Hành chính / Thu ngân'
            : item.type || '—'}
        </span>
      </div>
      <div>
        <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Khoa chủ quản</span>
        <span className="font-semibold text-slate-800 line-clamp-1">
          {item.departmentName || '—'}
        </span>
      </div>
      {item.serviceGroupName && (
        <div>
          <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Nhóm kỹ thuật</span>
          <span className="font-semibold text-[#0d9488] line-clamp-1" title={item.serviceGroupName}>
            {item.serviceGroupName}
          </span>
        </div>
      )}
      <div>
        <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Vị trí / Tầng</span>
        <span className="font-semibold text-slate-800 line-clamp-1">
          {item.location || '—'}
        </span>
      </div>
    </div>
  );
}
