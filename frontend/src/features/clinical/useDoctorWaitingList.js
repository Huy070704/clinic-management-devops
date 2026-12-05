import { useLocation, useNavigate } from 'react-router';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { clinicalExaminationPath } from '../../routes/routes';
import { ApiError } from '../../apis/apiError';

const REFRESH_MS = 10_000;

// "Danh sách bệnh nhân" merges the waiting, in-examination and waiting-for-paraclinical visits;
// a visit leaves it once it is waiting for the conclusion.
const TABS = [
    { id: 'patients', apiValue: 'PATIENT_LIST', countKeys: ['waitingCount', 'inExaminationCount', 'waitingParaclinicalCount'], label: 'Danh sách bệnh nhân' },
    { id: 'conclusion', apiValue: 'WAITING_CONCLUSION', countKeys: ['waitingConclusionCount'], label: 'Chờ kết luận' },
    { id: 'skipped', apiValue: 'SKIPPED', countKeys: ['skippedCount'], label: 'Vắng mặt' },
];

// Older navigation state may still name the former "Chờ khám" / "Đang khám" tabs.
function resolveTab(tabId) {
    if (tabId === 'waiting' || tabId === 'in-examination') return 'patients';
    return TABS.some(({ id }) => id === tabId) ? tabId : 'patients';
}

// The examination opens for editing while in the room, and read-only while the patient is away for paraclinical services.
const OPENABLE_STATUSES = ['IN_EXAMINATION', 'WAITING_PARACLINICAL'];

export function canOpenExamination(visit) {
    return Boolean(visit) && !visit.isSkipped && OPENABLE_STATUSES.includes(visit.status);
}

const MSG12 = 'Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại.';

const MSG13 = 'Bạn không có quyền thực hiện thao tác này.';

const MSG23 = 'Bệnh nhân này đã được gọi.';

const MSG48 = 'Bạn không có ca làm việc vào lúc này. Bạn chỉ xem được danh sách, không gọi được bệnh nhân mới.';

const msg54 = (patientName) => `${patientName} không có mặt khi được gọi và đã được chuyển sang danh sách bỏ qua.`;

const MSG80 = 'Đã xảy ra lỗi. Vui lòng thử lại hoặc liên hệ quản trị viên.';

const MSG96 = 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.';

const MSG99 = 'Bạn chưa được phân công vào phòng nào. Vui lòng liên hệ quản trị viên.';

export function formatDateTime(value) {
    if (!value) return ['—', ''];
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return ['—', ''];
    return [
        date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
        date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }),
    ];
}

/** Maps a failed queue load or call action to its message; NOT_FOUND and unexpected errors show MSG80. */
function queueErrorMessage(error) {
    const code = error?.errorResponse?.code;
    if (code === 'ROOM_ASSIGNMENT_REQUIRED') return MSG99;
    if (code === 'DOCTOR_OFF_DUTY') return MSG48;
    if (code === 'FORBIDDEN') return MSG13;
    if (code === 'CONCURRENT_MODIFICATION') return MSG23;
    if (error?.status === 401) return MSG12;
    if (error instanceof ApiError && !error.errorResponse && error.status === undefined) return MSG96;
    return MSG80;
}

export function useDoctorWaitingList({ initialTab, loadProfile, visitApi }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [visits, setVisits] = useState([]);
  const [queueInfo, setQueueInfo] = useState(null);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeTab, setActiveTab] = useState(() => resolveTab(location.state?.activeTab ?? initialTab));
  const [search, setSearch] = useState('');
  const [priority, setPriority] = useState('ALL');
  const [visitType, setVisitType] = useState('ALL');
  const [interruptedStage, setInterruptedStage] = useState('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [calling, setCalling] = useState(false);
  const [processingVisitId, setProcessingVisitId] = useState(null);
  const latestQueueRequest = useRef(0);

  useEffect(() => {
      const controller = new AbortController();
      loadProfile(controller.signal).then(setProfile).catch(() => {});
      return () => controller.abort();
  }, [loadProfile]);

  const fetchQueue = useCallback(async (signal) => {
      const requestId = latestQueueRequest.current + 1;
      latestQueueRequest.current = requestId;
      try {
          const tab = TABS.find(({ id }) => id === activeTab) ?? TABS[0];
          const response = await visitApi.getDoctorQueue({
              tab: tab.apiValue,
              keyword: search.trim(),
              priority: priority === 'ALL' ? undefined : priority === 'PRIORITY',
              visitType: visitType === 'ALL' ? undefined : visitType,
              interruptedStage: activeTab === 'skipped' ? interruptedStage : undefined,
              page: page - 1,
              size: pageSize,
          }, signal);
          if (requestId !== latestQueueRequest.current) return;
          const pageData = response?.visits;
          const queueRows = Array.isArray(pageData?.content) ? pageData.content : [];
          setVisits(queueRows);
          // An older backend exposes the actual queue head on its unfiltered first page.
          const legacyQueueHead = activeTab === 'patients' && page === 1 && !search.trim()
              && priority === 'ALL' && visitType === 'ALL'
              ? queueRows.find((visit) => visit.status === 'WAITING' && !visit.isSkipped)?.id
              : undefined;
          setQueueInfo(response?.nextWaitingVisitId === undefined && response
              ? { ...response, nextWaitingVisitId: legacyQueueHead }
              : response ?? null);
          setTotalElements(pageData?.page?.totalElements ?? 0);
          setTotalPages(pageData?.page?.totalPages ?? 0);
          setLoadError('');
          setLastUpdated(response?.refreshedAt ? new Date(response.refreshedAt) : new Date());
      } catch (error) {
          if (error?.name !== 'AbortError' && requestId === latestQueueRequest.current) {
              setLoadError(queueErrorMessage(error));
          }
      } finally {
          if (requestId === latestQueueRequest.current) setLoading(false);
      }
  }, [activeTab, interruptedStage, page, pageSize, priority, search, visitApi, visitType]);

  useEffect(() => {
      const controller = new AbortController();
      const first = window.setTimeout(() => void fetchQueue(controller.signal), 0);
      const timer = window.setInterval(() => void fetchQueue(controller.signal), REFRESH_MS);
      return () => {
          controller.abort();
          window.clearTimeout(first);
          window.clearInterval(timer);
      };
  }, [fetchQueue]);

  const counts = Object.fromEntries(TABS.map((tab) => [
      tab.id,
      tab.countKeys.reduce((sum, key) => sum + (queueInfo?.[key] ?? 0), 0),
  ]));
  const waitingCount = queueInfo?.waitingCount ?? 0;
  const pageCount = Math.max(1, totalPages);
  const currentPage = Math.min(page, pageCount);
  const rows = visits;
  const resetFilters = () => {
      setSearch('');
      setPriority('ALL');
      setVisitType('ALL');
      setInterruptedStage('ALL');
      setPage(1);
  };

  const confirmPresent = useCallback(async (visit) => {
      if (!visit || calling) return;
      setCalling(true);
      setProcessingVisitId(visit.id);
      try {
          await visitApi.startExamination(visit.id);
          toast.success(visit.status === 'WAITING_CONCLUSION'
              ? `Bệnh nhân ${visit.patientName} đã có mặt, chuyển sang bước kết luận.`
              : `Bệnh nhân ${visit.patientName} đã có mặt, bắt đầu khám.`);
          navigate(
              clinicalExaminationPath(visit.id, visit.status === 'WAITING_CONCLUSION' ? 'conclusion' : 'clinical'),
              { state: { visitId: visit.id, stage: visit.status, visit, queueInfo, returnTab: activeTab } },
          );
      } catch (error) {
          toast.error(queueErrorMessage(error));
          await fetchQueue();
      } finally {
          setCalling(false);
          setProcessingVisitId(null);
      }
  }, [activeTab, calling, fetchQueue, navigate, queueInfo, visitApi]);

  const skipPatient = useCallback(async (visit) => {
      if (!visit || calling) return;
      setCalling(true);
      setProcessingVisitId(visit.id);
      try {
          await visitApi.skipVisit(visit.id);
          toast.success(msg54(visit.patientName));
          await fetchQueue();
      } catch (error) {
          toast.error(queueErrorMessage(error));
          await fetchQueue();
      } finally {
          setCalling(false);
          setProcessingVisitId(null);
      }
  }, [calling, fetchQueue, visitApi]);

  const acceptSkippedPatient = useCallback(async (visit) => {
      if (!visit || calling) return;
      setCalling(true);
      setProcessingVisitId(visit.id);
      try {
          await visitApi.acceptSkippedVisit(visit.id);
          toast.success(`Đã tiếp nhận lại bệnh nhân ${visit.patientName}.`);
          navigate(
              clinicalExaminationPath(visit.id, visit.status === 'WAITING_CONCLUSION' ? 'conclusion' : 'clinical'),
              { state: { visitId: visit.id, stage: visit.status, visit, queueInfo, acceptedFromSkipped: true, returnTab: activeTab } },
          );
      } catch (error) {
          toast.error(queueErrorMessage(error));
          await fetchQueue();
      } finally {
          setCalling(false);
          setProcessingVisitId(null);
      }
  }, [activeTab, calling, fetchQueue, navigate, queueInfo, visitApi]);

  const openClinicalExamination = useCallback((visit) => {
      if (!canOpenExamination(visit)) return;
      navigate(clinicalExaminationPath(visit.id), {
          state: { visitId: visit.id, stage: visit.status, visit, queueInfo, returnTab: activeTab },
      });
  }, [activeTab, navigate, queueInfo]);

  const [updatedTime, updatedDate] = formatDateTime(lastUpdated);
  const doctorName = queueInfo?.doctorName || (profile ? [profile.academicTitle, profile.fullName].filter(Boolean).join(' ') : '—');
  const roomName = queueInfo?.roomName || profile?.roomName;
  const filtersActive = search.trim() !== '' || priority !== 'ALL' || visitType !== 'ALL'
      || (activeTab === 'skipped' && interruptedStage !== 'ALL');
  // A first load that failed has no list to call empty; EF-02 shows only the error then.
  const showEmptyState = rows.length === 0 && !(loadError && !lastUpdated);
  const actionsBlocked = queueInfo?.onDuty === false;

  return {
    acceptSkippedPatient,
    actionsBlocked,
    activeTab,
    calling,
    confirmPresent,
    counts,
    currentPage,
    doctorName,
    fetchQueue,
    filtersActive,
    interruptedStage,
    lastUpdated,
    loadError,
    loading,
    openClinicalExamination,
    pageCount,
    pageSize,
    priority,
    processingVisitId,
    queueInfo,
    resetFilters,
    roomName,
    rows,
    search,
    setActiveTab,
    setInterruptedStage,
    setPage,
    setPageSize,
    setPriority,
    setSearch,
    setVisitType,
    showEmptyState,
    skipPatient,
    totalElements,
    updatedDate,
    updatedTime,
    visitType,
    waitingCount,
  };
}
