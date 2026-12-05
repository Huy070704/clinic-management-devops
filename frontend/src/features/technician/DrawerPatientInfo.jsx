import { User, ShieldCheck, MapPin } from 'lucide-react';

export function DrawerPatientInfo({ currentOrder }) {
  return (
    <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <User className="w-5 h-5 text-[#0d9488]" />
          <h4 className="font-extrabold text-slate-900 text-xs sm:text-sm uppercase tracking-wider">
            Thông tin hành chính bệnh nhân
          </h4>
        </div>
        {currentOrder.insuranceType === 'BHYT' ? (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1.5 shadow-2xs">
            <ShieldCheck className="w-4 h-4" />
            BHYT
          </span>
        ) : (
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs">
            Viện phí
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-slate-600">
        <div>
          <span className="text-slate-400 block text-xs font-medium">Họ và tên:</span>
          <span className="font-black text-slate-900 text-base">{currentOrder.patientName}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-xs font-medium">Mã hồ sơ bệnh nhân:</span>
          <span className="font-mono font-bold text-teal-800 text-sm">{currentOrder.patientId}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-xs font-medium">Năm sinh / Giới tính:</span>
          <span className="font-bold text-slate-800 text-sm">{currentOrder.age} tuổi • {currentOrder.gender}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-xs font-medium">Số điện thoại liên hệ:</span>
          <span className="font-bold text-slate-800 text-sm">{currentOrder.phone}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-xs font-medium">Số CCCD / Định danh:</span>
          <span className="font-mono font-semibold text-slate-800 text-sm">{currentOrder.cccd}</span>
        </div>
        <div>
          <span className="text-slate-400 block text-xs font-medium">Số thẻ BHYT:</span>
          {currentOrder.insuranceNumber ? (
            <span className="font-mono font-bold text-emerald-800 text-sm">{currentOrder.insuranceNumber}</span>
          ) : (
            <span className="text-slate-400 italic text-sm">Không áp dụng</span>
          )}
        </div>
        <div className="sm:col-span-2">
          <span className="text-slate-400 block text-xs font-medium">Địa chỉ cư trú:</span>
          <span className="text-slate-800 flex items-center gap-1.5 mt-0.5 text-sm font-medium">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{currentOrder.address}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
