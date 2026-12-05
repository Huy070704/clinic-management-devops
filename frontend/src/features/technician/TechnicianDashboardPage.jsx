import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  } from 'lucide-react';

import { ApiError } from '../../apis/apiError';
import defaultDutyScheduleApi from '../schedules/dutyScheduleApi';
import { technicianApi as defaultTechnicianApi } from './technicianApi';
import { MyShiftsSection } from './MyShiftsSection';
import { PendingResultsSection } from './PendingResultsSection';
import { NextQueueSection } from './NextQueueSection';
import { DashboardStatCards } from './DashboardStatCards';
import { WorkRoomCard } from './WorkRoomCard';

// tu tai lai moi 10 giay khi tab dang mo
const REFRESH_MS = 10_000;
// so ngay hien o lich truc sap toi (tinh ca hom nay)
const SCHEDULE_DAYS = 4;
const SHIFT_NAMES = { MORNING: 'Ca sáng', AFTERNOON: 'Ca chiều' };
const SHIFT_ORDER = ['MORNING', 'AFTERNOON'];
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const MSG = {
  load: 'Không thể tải dữ liệu tổng quan. Vui lòng thử lại.',
  session: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  forbidden: 'Bạn không có quyền xem tổng quan kỹ thuật viên.',
  schedule: 'Không thể tải lịch trực.',
  noRoom: 'Bạn chưa có phòng cận lâm sàng được phân công.',
};

// doi loi tai thanh thong bao
function errorMessage(error) {
  if (error instanceof ApiError && error.status === 401) return MSG.session;
  if (error instanceof ApiError && error.status === 403) return MSG.forbidden;
  return MSG.load;
}

const clinicClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', fractionalSecondDigits: 3, hourCycle: 'h23',
});

function clinicDateTime(date) {
  const parts = Object.fromEntries(clinicClock.formatToParts(date).map(({ type, value }) => [type, value]));
  return {
    iso: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}.${parts.fractionalSecond}`,
  };
}

function addDays(iso, days) {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

function shiftBoundary(time) {
  if (time.length === 5) return `${time}:00.000`;
  if (time.length === 8) return `${time}.000`;
  return time.padEnd(12, '0');
}

// nhan ngay: Hom nay, Ngay mai, Thu ...
function dayLabel(date, index) {
  const dm = `${String(date.getUTCDate()).padStart(2, '0')}/${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
  if (index === 0) return `Hôm nay, ${dm}`;
  if (index === 1) return `Ngày mai, ${dm}`;
  return `${WEEKDAYS[date.getUTCDay()]}, ${dm}`;
}

// tao the lich truc tung ngay cua KTV dang dang nhap
function buildScheduleDays(schedule, accountId, todayIso, nowTime) {
  const items = (schedule?.items ?? []).filter((item) => item.staffAccountId === accountId);
  return Array.from({ length: SCHEDULE_DAYS }, (_, index) => {
    const date = addDays(todayIso, index);
    const iso = date.toISOString().slice(0, 10);
    const shifts = items
      .filter((item) => item.workDate === iso)
      .sort((a, b) => SHIFT_ORDER.indexOf(a.shift) - SHIFT_ORDER.indexOf(b.shift))
      .map((item) => ({
        key: item.id ?? `${iso}-${item.shift}`,
        name: SHIFT_NAMES[item.shift] ?? item.shift,
        time: item.startTime && item.endTime ? `${item.startTime.slice(0, 5)} – ${item.endTime.slice(0, 5)}` : '',
        roomId: item.roomId,
        room: item.roomCode ? `${item.roomCode} – ${item.roomName ?? ''}` : 'Không phân công phòng',
        isCurrent: index === 0 && Boolean(item.startTime && item.endTime
          && nowTime >= shiftBoundary(item.startTime) && nowTime <= shiftBoundary(item.endTime)),
      }));
    const status = shifts.length === 0 ? 'OFF' : shifts.some((s) => s.isCurrent) ? 'CURRENT' : 'UPCOMING';
    const statusLabel = { OFF: 'Nghỉ ca', CURRENT: 'Đang diễn ra', UPCOMING: 'Có lịch trực' }[status];
    return { key: iso, label: dayLabel(date, index), shifts, status, statusLabel };
  });
}









// dashboard KTV: so lieu hom nay, benh nhan sap toi luot, ket qua cho nhap, lich truc
export function TechnicianDashboardPage({
  currentUser,
  api = defaultTechnicianApi,
  scheduleApi = defaultDutyScheduleApi,
  today = new Date(),
}) {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState(null);
  const [schedule, setSchedule] = useState(null);
  const [scheduleError, setScheduleError] = useState('');

  const dashboardRequest = useRef(null);

  const load = useCallback(async ({ poll = false } = {}) => {
    if (poll && dashboardRequest.current) return;
    dashboardRequest.current?.abort();
    const request = new AbortController();
    dashboardRequest.current = request;
    try {
      const result = await api.getDashboard({}, request.signal);
      if (request.signal.aborted) return;
      if (result?.room?.id) api.setActiveRoomId?.(result.room.id);
      setDashboard(result);
      setError('');
      setLastRefreshedAt(new Date());
    } catch (failure) {
      if (failure?.name === 'AbortError' || request.signal.aborted) return;
      setError(errorMessage(failure));
    } finally {
      if (dashboardRequest.current === request) dashboardRequest.current = null;
    }
  }, [api]);

  useEffect(() => {
    // tai lan dau o tick sau, roi tu tai lai moi 10 giay
    const first = setTimeout(() => {
      void load();
    }, 0);
    const timer = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') {
        void load({ poll: true });
      }
    }, REFRESH_MS);
    return () => {
      dashboardRequest.current?.abort();
      dashboardRequest.current = null;
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  const { iso: todayIso, time: nowTime } = clinicDateTime(today);
  useEffect(() => {
    const controller = new AbortController();
    const endDate = addDays(todayIso, SCHEDULE_DAYS - 1).toISOString().slice(0, 10);
    let scheduleLoading = false;
    const loadSchedule = async () => {
      if (scheduleLoading) return;
      scheduleLoading = true;
      try {
        const result = await scheduleApi.getPersonalSchedule(todayIso, endDate, controller.signal);
        if (controller.signal.aborted) return;
        setSchedule(result);
        setScheduleError('');
      } catch (failure) {
        if (failure?.name !== 'AbortError' && !controller.signal.aborted) setScheduleError(MSG.schedule);
      } finally {
        scheduleLoading = false;
      }
    };
    void loadSchedule();
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') void loadSchedule();
    }, REFRESH_MS);
    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [scheduleApi, todayIso]);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await load();
    setIsRefreshing(false);
  };

  const scheduleDays = useMemo(
    () => buildScheduleDays(schedule, currentUser?.id, todayIso, nowTime),
    [schedule, currentUser?.id, todayIso, nowTime],
  );

  const room = dashboard?.room;
  const stats = dashboard?.stats ?? { waiting: 0, priority: 0, skipped: 0, pendingResult: 0, draft: 0, overdue: 0, completedToday: 0 };
  const canManage = Boolean(dashboard?.canManage);
  const currentShift = canManage && scheduleDays[0].shifts.find((shift) => shift.isCurrent && shift.roomId === room?.id);
  const hasOwnWork = Boolean(room?.hasOwnWork);
  const resultsToEnter = (stats?.pendingResult ?? 0) + (stats?.draft ?? 0);

  // Gom nhom benh nhan sap toi luot: 1 benh nhan nhieu dich vu chi hien 1 dong duy nhat (tuong tu TechnicianQueuePage)
  const groupedNextQueue = useMemo(() => {
    const rawItems = dashboard?.nextQueue ?? [];
    if (!rawItems.length) return [];
    const groups = new Map();

    for (const item of rawItems) {
      const baseOrderCode = item.orderCode?.replace(/-\d+$/, '') || item.orderCode || '';
      const groupKey = item.patientId ? `${item.patientId}_${baseOrderCode}` : (item.orderId || item.id);

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          ...item,
          baseOrderCode,
          roomServices: [item],
        });
      } else {
        const existing = groups.get(groupKey);
        existing.roomServices.push(item);
        if (item.priority === 'PRIORITY') {
          existing.priority = 'PRIORITY';
          existing.priorityLabel = item.priorityLabel || existing.priorityLabel || 'Ưu tiên';
        }
        if (existing.queueNumber == null && item.queueNumber != null) {
          existing.queueNumber = item.queueNumber;
        } else if (item.queueNumber != null && existing.queueNumber != null) {
          existing.queueNumber = Math.min(existing.queueNumber, item.queueNumber);
        }
        if (!existing.isCheckedIn && item.isCheckedIn) {
          existing.isCheckedIn = true;
        }
      }
    }

    return Array.from(groups.values());
  }, [dashboard?.nextQueue]);

  // Gom nhom ket qua cho nhap / ban nhap: 1 benh nhan nhieu dich vu chi hien 1 dong duy nhat (tuong tu ParaclinicalResultListPage)
  const groupedPendingResults = useMemo(() => {
    const rawItems = dashboard?.pendingResults ?? [];
    if (!rawItems.length) return [];
    const groups = new Map();

    for (const item of rawItems) {
      const baseOrderCode = item.orderCode?.replace(/-\d+$/, '') || item.orderCode || '';
      const groupKey = item.patientId ? `${item.patientId}_${baseOrderCode}` : (item.orderId || item.id);

      if (!groups.has(groupKey)) {
        groups.set(groupKey, {
          ...item,
          baseOrderCode,
          services: [item],
        });
      } else {
        const existing = groups.get(groupKey);
        existing.services.push(item);
        if (item.priority === 'PRIORITY') {
          existing.priority = 'PRIORITY';
          existing.priorityLabel = item.priorityLabel || existing.priorityLabel || 'Ưu tiên';
        }
        if (existing.queueNumber == null && item.queueNumber != null) {
          existing.queueNumber = item.queueNumber;
        } else if (item.queueNumber != null && existing.queueNumber != null) {
          existing.queueNumber = Math.min(existing.queueNumber, item.queueNumber);
        }
      }
    }

    return Array.from(groups.values()).map((group) => {
      const svcs = group.services;
      const draftCount = svcs.filter((s) => s.status === 'DRAFT').length;
      const totalCount = svcs.length;
      const isAllDraft = draftCount === totalCount;
      const hasDraft = draftCount > 0;
      const anyOverdue = svcs.some((s) => (s.completedMinutesAgo ?? 0) >= 30);
      const maxCompletedMinutesAgo = Math.max(...svcs.map((s) => s.completedMinutesAgo ?? 0));
      const completedAtTime = group.completedAtTime || svcs[0]?.completedAtTime || '';

      return {
        ...group,
        draftCount,
        totalCount,
        isAllDraft,
        hasDraft,
        anyOverdue,
        completedMinutesAgo: maxCompletedMinutesAgo,
        completedAtTime,
      };
    });
  }, [dashboard?.pendingResults]);

  const loadingDashboard = !dashboard && !error;
  const showDashboardShell = loadingDashboard || Boolean(room);

  return (
    <div className="space-y-6 w-full pb-10">
      {error && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700">
          <span>{error}</span>
          <button type="button" onClick={handleManualRefresh} className="font-semibold underline cursor-pointer">Thử lại</button>
        </div>
      )}

      {dashboard && !room && (
        <p className="px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-600">{MSG.noRoom}</p>
      )}

      {showDashboardShell && (
        <>
          {/* 1. Phong lam viec va trang thai ca truc (BR-05, BR-19, BR-55) */}
          <WorkRoomCard
            canManage={canManage}
            currentShift={currentShift}
            handleManualRefresh={handleManualRefresh}
            hasOwnWork={hasOwnWork}
            isRefreshing={isRefreshing}
            lastRefreshedAt={lastRefreshedAt}
            loadingDashboard={loadingDashboard}
            room={room}
          />

          {/* 2. Bon the chi so trong ngay; bam vao the de mo man hinh tuong ung */}
          <DashboardStatCards navigate={navigate} resultsToEnter={resultsToEnter} stats={stats} />

          {/* 3. Benh nhan sap toi luot va ket qua dang cho nhap */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NextQueueSection
              groupedNextQueue={groupedNextQueue}
              loadingDashboard={loadingDashboard}
              navigate={navigate}
              room={room}
              stats={stats}
            />

            <PendingResultsSection
              groupedPendingResults={groupedPendingResults}
              loadingDashboard={loadingDashboard}
              navigate={navigate}
              resultsToEnter={resultsToEnter}
            />
          </div>
        </>
      )}

      {/* 4. Lich truc ca nhan sap toi (BR-55) */}
      <MyShiftsSection
        navigate={navigate}
        schedule={schedule}
        scheduleDays={scheduleDays}
        scheduleError={scheduleError}
      />
    </div>
  );
}

export default TechnicianDashboardPage;
