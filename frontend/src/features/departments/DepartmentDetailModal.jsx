import { useMemo, useState, useEffect } from 'react';
import { X, Building2, Home } from 'lucide-react';
import { Button } from '../../components/Button';
import { useDepartmentServices } from './useDepartmentServices';
import { dutyScheduleApi } from '../schedules/dutyScheduleApi';
import { getVietnamTodayStr } from '../../utils/vietnamTimeUtils';
import { RoomServicesTable } from './RoomServicesTable';
import { RoomDutyDoctors } from './RoomDutyDoctors';
import { DepartmentRoomsList } from './DepartmentRoomsList';
import { DetailInfoGrid } from './DetailInfoGrid';

export function DepartmentDetailModal(props) {
  if (!props.isOpen || !props.item) return null;
  return <DepartmentDetailModalContent {...props} />;
}

function DepartmentDetailModalContent({ item, rooms = [], onEdit, onClose }) {
  const isDept = item.unitType === 'DEPARTMENT';
  const isActive = item.status === 'ACTIVE';

  // Lấy lịch trực thực tế hôm nay của phòng từ phân ca trực backend (không mock fallback)
  const [roomDuties, setRoomDuties] = useState({ morning: [], afternoon: [], loading: false, error: null });

  useEffect(() => {
    if (isDept || !item?.id) return;
    let isMounted = true;
    const todayStr = getVietnamTodayStr();

    async function loadTodayRoomDuties() {
      setRoomDuties(prev => ({ ...prev, loading: true, error: null }));
      try {
        const res = await dutyScheduleApi.getWeeklyScheduleByRoom(item.id, todayStr, todayStr);
        const duties = res?.items || [];
        if (isMounted) {
          setRoomDuties({
            morning: duties.filter(d => d.shift === 'MORNING'),
            afternoon: duties.filter(d => d.shift === 'AFTERNOON'),
            loading: false,
            error: null,
          });
        }
      } catch (err) {
        console.error('Không thể tải ca trực hôm nay của phòng:', err);
        if (isMounted) {
          setRoomDuties({ morning: [], afternoon: [], loading: false, error: err });
        }
      }
    }

    loadTodayRoomDuties();
    return () => { isMounted = false; };
  }, [isDept, item?.id]);

  // Lấy danh sách các phòng trực thuộc chuyên khoa này từ props truyền vào (dữ liệu thật từ API)
  const departmentRooms = useMemo(() => {
    if (!isDept) return [];
    const sourceRooms = Array.isArray(rooms) ? rooms : [];

    return sourceRooms.filter((r) => {
      return (
        r.departmentId === item.id ||
        r.departmentId === item.departmentId ||
        r.departmentName === item.name ||
        (item.code && r.departmentCode === item.code)
      );
    });
  }, [isDept, item, rooms]);

  // Tự động tải dịch vụ thực tế từ backend nếu item chưa có sẵn assignedServices
  const needsFetchServices = !isDept && (!item.assignedServices || item.assignedServices.length === 0);
  const { services: fetchedServices } = useDepartmentServices(
    needsFetchServices
      ? {
          departmentId: item.departmentId,
          serviceGroupId: item.serviceGroupId,
          roomType: item.type,
        }
      : null
  );

  // Danh sách dịch vụ y tế được gán cho phòng khám
  const roomServices = useMemo(() => {
    if (isDept) return [];
    if (Array.isArray(item.assignedServices) && item.assignedServices.length > 0) {
      return item.assignedServices;
    }
    if (Array.isArray(fetchedServices) && fetchedServices.length > 0) {
      return fetchedServices;
    }
    return [];
  }, [isDept, item.assignedServices, fetchedServices]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-150">
      <div
        className={`w-full ${
          isDept ? 'max-w-2xl' : 'max-w-3xl'
        } rounded-2xl bg-white p-5 sm:p-6 shadow-2xl border border-[#e3ece9] transition-all transform scale-100 max-h-[92vh] flex flex-col`}
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                isDept ? 'bg-blue-50 text-blue-600' : 'bg-teal-50 text-[#0d9488]'
              }`}
            >
              {isDept ? <Building2 className="w-6 h-6" /> : <Home className="w-6 h-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-[#142534] tracking-tight">{item.name}</h3>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                    isDept
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-teal-50 text-[#0d9488] border-teal-200'
                  }`}
                >
                  {isDept ? 'Khoa chuyên môn' : 'Phòng chức năng'}
                </span>
              </div>
              <p className="text-xs font-mono text-slate-500 mt-0.5">Mã đơn vị: {item.code}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body with scroll */}
        <div className="py-4 space-y-4 text-xs overflow-y-auto flex-1 pr-1">
          {/* Thông tin tổng quan trạng thái & phân loại */}
          {isDept ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#f8faf9] p-3.5 rounded-xl border border-slate-100">
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Trạng thái</span>
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded-md font-semibold text-[11px] border ${
                    isActive
                      ? 'bg-[#e3f6ec] text-[#1f9d68] border-[#c6ebd8]'
                      : 'bg-[#fde9eb] text-[#d93b4a] border-[#f9cfd4]'
                  }`}
                >
                  {isActive ? 'Đang hoạt động' : 'Đang khóa'}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Phân loại</span>
                <span className="font-semibold text-slate-800">
                  {item.type === 'CLINICAL' ? 'Lâm sàng' : 'Cận lâm sàng'}
                </span>
              </div>
              <div>
                <span className="text-[11px] font-medium text-slate-400 block mb-0.5">Mô tả nhiệm vụ</span>
                <span className="font-semibold text-slate-800 line-clamp-2" title={item.description}>
                  {item.description || 'Chưa có mô tả'}
                </span>
              </div>
            </div>
          ) : (
            <DetailInfoGrid isActive={isActive} item={item} />
          )}

          {/* Nếu là Chuyên khoa (DEPARTMENT) */}
          {isDept && (
            <DepartmentRoomsList departmentRooms={departmentRooms} />
          )}

          {/* Nếu là Phòng chức năng (ROOM) */}
          {!isDept && (
            <div className="space-y-4">
              {/* Bác sĩ trực tại phòng (Ca Sáng & Ca Chiều) */}
              <RoomDutyDoctors roomDuties={roomDuties} />

              {/* Bảng danh sách các dịch vụ y tế được phòng khám phục vụ */}
              <RoomServicesTable roomServices={roomServices} />
            </div>
          )}
        </div>

        {/* Footer buttons */}
        <div className="pt-3.5 border-t border-slate-100 flex items-center justify-end gap-2.5 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Đóng
          </Button>
          <Button
            type="button"
            variant="mint"
            size="sm"
            onClick={() => {
              onClose();
              onEdit?.({
                ...item,
                serviceGroupId: item.serviceGroupId ?? null,
                serviceGroupName: item.serviceGroupName ?? null,
                assignedServices: roomServices,
              });
            }}
          >
            Chỉnh sửa
          </Button>
        </div>
      </div>
    </div>
  );
}

export default DepartmentDetailModal;
