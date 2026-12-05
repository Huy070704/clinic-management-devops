import { useState, useCallback, useEffect, useMemo } from 'react';
import paymentApi from './paymentApi';
import { confirmedNoticeText, queueTicketVisitId as ticketVisitOf, confirmErrorMessage, MSG } from './paymentData';

// so dong moi trang cua 2 bang (cho thu / da thu)
const PENDING_PAGE_SIZE = 20;

// the thong ke: tai tung trang 100 phieu da thu (moi thu truoc) cho den khi het phieu cua hom nay
const PAID_LOAD_SIZE = 100;

// chan tren de khong lap vo han neu du lieu bat thuong
const MAX_PAID_PAGES = 50;

// 2 nua cua trang tong quan
const VIEW_PENDING = 'PENDING';

// lay mang phieu tu ket qua Page cua API
function contentOf(res) {
    return res?.content
        || res?.data?.content
        || (Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : []);
}

// tong so phieu khop bo loc (server dem)
function totalOf(res) {
    const page = res?.data ?? res;
    return page?.totalElements ?? page?.page?.totalElements ?? contentOf(res).length;
}

// tat ca phieu thu trong hom nay (cho the "Da thu hom nay" va doanh thu)
async function loadPaidToday() {
    const today = [];
    for (let page = 0; page < MAX_PAID_PAGES; page += 1) {
        const rows = contentOf(await paymentApi.list({
            status: 'PAID', page, size: PAID_LOAD_SIZE, sort: 'paidAt,desc',
        }));
        const paidToday = rows.filter((p) => isToday(p.paidAt));
        today.push(...paidToday);
        // het trang, hoac da gap phieu thu tu hom truoc -> dung
        if (rows.length < PAID_LOAD_SIZE || paidToday.length < rows.length) break;
    }
    return today;
}

// cung ngay (theo gio may) voi hom nay
function isToday(dateStr, today = new Date()) {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    return d.getFullYear() === today.getFullYear()
        && d.getMonth() === today.getMonth()
        && d.getDate() === today.getDate();
}

export function useCashierOverview() {
  // trang phieu cho thu dang xem + tong so phieu cho thu (server dem, khong gioi han)
  const [pendingRows, setPendingRows] = useState([]);
  const [pendingTotal, setPendingTotal] = useState(0);
  const [pendingCounts, setPendingCounts] = useState({ exam: 0, para: 0 });
  // phieu thu trong hom nay (cho 2 the thong ke)
  const [paidToday, setPaidToday] = useState([]);
  // nua "Da thu tien": trang dang xem + tong so phieu da thu (server dem)
  const [paidRows, setPaidRows] = useState([]);
  const [paidTotal, setPaidTotal] = useState(0);
  const [paidPage, setPaidPage] = useState(0);
  const [view, setView] = useState(VIEW_PENDING);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState('ALL'); // ALL, EXAMINATION_FEE, PARACLINICAL_FEE
  const [pendingPage, setPendingPage] = useState(0);
  const [notice, setNotice] = useState('');
  // luot kham can in phieu so thu tu sau khi thu phi kham
  const [queueTicketVisitId, setQueueTicketVisitId] = useState(null);
  const [error, setError] = useState('');

  // Modal Tien mat
  const [cashModal, setCashModal] = useState(null);
  const [cashReceived, setCashReceived] = useState('');
  const [confirmingCash, setConfirmingCash] = useState(false);

  // Modal PayOS QR
  const [qrModal, setQrModal] = useState(null);
  const [loadingQr, setLoadingQr] = useState(false);
  const [syncingQr, setSyncingQr] = useState(false);

  // Tai du lieu (goi song song): 1 trang phieu cho thu, 1 trang phieu da thu (moi thu truoc),
  // so phieu cho thu theo loai, phieu thu hom nay. Phan trang o server nen khong bo sot phieu nao.
  const fetchPayments = useCallback(async () => {
      setLoading(true);
      setError('');
      try {
          const [pageRes, paidRes, examRes, paraRes, todayRows] = await Promise.all([
              paymentApi.list({ status: 'PENDING', type: filterType, page: pendingPage, size: PENDING_PAGE_SIZE }),
              paymentApi.list({ status: 'PAID', page: paidPage, size: PENDING_PAGE_SIZE, sort: 'paidAt,desc' }),
              paymentApi.list({ status: 'PENDING', type: 'EXAMINATION_FEE', size: 1 }),
              paymentApi.list({ status: 'PENDING', type: 'PARACLINICAL_FEE', size: 1 }),
              loadPaidToday(),
          ]);
          const total = totalOf(pageRes);
          const lastPage = Math.max(0, Math.ceil(total / PENDING_PAGE_SIZE) - 1);
          // trang dang xem khong con phieu (vd vua thu phieu cuoi) -> lui ve trang cuoi
          if (pendingPage > lastPage) {
              setPendingPage(lastPage);
              return;
          }
          setPendingRows(contentOf(pageRes));
          setPendingTotal(total);
          setPaidRows(contentOf(paidRes));
          setPaidTotal(totalOf(paidRes));
          setPendingCounts({ exam: totalOf(examRes), para: totalOf(paraRes) });
          setPaidToday(todayRows);
      } catch (err) {
          setError(err?.message || 'Không thể tải danh sách phiếu thu');
      } finally {
          setLoading(false);
      }
  }, [filterType, pendingPage, paidPage]);

  useEffect(() => {
      const timer = window.setTimeout(() => {
          void fetchPayments();
      }, 0);
      return () => window.clearTimeout(timer);
  }, [fetchPayments]);

  // Thong ke nhanh: so cho thu do server dem; da thu / doanh thu = cac phieu thu hom nay
  const stats = useMemo(() => ({
      pendingExam: pendingCounts.exam,
      pendingPara: pendingCounts.para,
      pendingTotal: pendingCounts.exam + pendingCounts.para,
      paidCount: paidToday.length,
      totalRevenue: paidToday.reduce(
          (sum, p) => sum + Number(p.patientTotalAmount ?? p.totalAmount ?? p.amount ?? 0), 0),
  }), [pendingCounts, paidToday]);

  // phan trang (o server): 20 dong / trang, moi nua 1 bo dem trang rieng
  const pendingPageCount = Math.max(1, Math.ceil(pendingTotal / PENDING_PAGE_SIZE));
  const pendingCurrentPage = pendingPage;
  const pendingPageRows = pendingRows;
  const paidPageCount = Math.max(1, Math.ceil(paidTotal / PENDING_PAGE_SIZE));

  // doi loai phieu thi ve trang dau
  const chooseFilter = (type) => {
      setFilterType(type);
      setPendingPage(0);
  };

  // Xu ly mo Modal tien mat
  const handleOpenCashModal = (payment) => {
      setCashModal(payment);
      const amount = payment.patientTotalAmount ?? payment.totalAmount ?? payment.amount ?? 0;
      setCashReceived(String(amount || ''));
  };

  // Xac nhan thu tien mat
  const handleConfirmCash = async () => {
      if (!cashModal) return;
      const due = Number(cashModal.patientTotalAmount ?? cashModal.totalAmount ?? cashModal.amount ?? 0);
      const given = Number(cashReceived || 0);
      if (given < due) {
          alert('Số tiền khách đưa chưa đủ');
          return;
      }

      setConfirmingCash(true);
      try {
          const res = await paymentApi.confirm(cashModal.id, {
              paymentMethod: 'CASH',
              note: 'Thu tiền mặt tại quầy',
          });

          const confirmed = res?.data || res;
          setNotice(confirmedNoticeText(confirmed));
          setQueueTicketVisitId(ticketVisitOf(confirmed));
          setCashModal(null);
          fetchPayments();
      } catch (err) {
          alert(confirmErrorMessage(err));
          setCashModal(null);
          fetchPayments();
      } finally {
          setConfirmingCash(false);
      }
  };

  // Xu ly mo Modal PayOS QR
  const handleOpenQrModal = async (payment) => {
      setQrModal({ payment, qrData: null });
      setLoadingQr(true);
      try {
          const res = await paymentApi.createPayosQr(payment.id);
          const qrData = res?.data || res;
          setQrModal({ payment, qrData });
      } catch (err) {
          alert(err?.errorResponse?.code === 'PAYMENT_AWAITS_CONCLUSION'
              ? MSG.AWAITS_CONCLUSION
              : err?.message || 'Không thể tạo mã QR PayOS');
          setQrModal(null);
      } finally {
          setLoadingQr(false);
      }
  };

  // Kiem tra dong bo PayOS
  const handleSyncQr = async () => {
      if (!qrModal?.payment) return;
      setSyncingQr(true);
      try {
          const res = await paymentApi.syncPayos(qrModal.payment.id);
          const data = res?.data || res;
          if (data?.status === 'PAID') {
              const isExam = (qrModal.payment.type || qrModal.payment.paymentType) === 'EXAMINATION_FEE';
              setNotice(
                  isExam
                      ? `Thanh toán PayOS thành công cho ${qrModal.payment.patientName}! Bệnh nhân đã sẵn sàng vào phòng khám.`
                      : `Thanh toán PayOS thành công cho ${qrModal.payment.patientName}! Các chỉ định CLS đã sẵn sàng thực hiện.`
              );
              setQueueTicketVisitId(ticketVisitOf(qrModal.payment));
              setQrModal(null);
              fetchPayments();
          } else {
              setNotice('Hệ thống chưa ghi nhận tiền về cho mã giao dịch này. Vui lòng thử lại sau giây lát.');
          }
      } catch (err) {
          console.error('Lỗi sync PayOS:', err);
      } finally {
          setSyncingQr(false);
      }
  };

  // Polling tu dong khi modal QR mo
  useEffect(() => {
      if (!qrModal?.payment || qrModal?.qrData?.status === 'PAID') return undefined;

      const timer = setInterval(async () => {
          try {
              const res = await paymentApi.syncPayos(qrModal.payment.id);
              const data = res?.data || res;
              if (data?.status === 'PAID') {
                  const isExam = (qrModal.payment.type || qrModal.payment.paymentType) === 'EXAMINATION_FEE';
                  setNotice(
                      isExam
                          ? `Thanh toán PayOS thành công cho ${qrModal.payment.patientName}! Bệnh nhân đã sẵn sàng vào phòng khám.`
                          : `Thanh toán PayOS thành công cho ${qrModal.payment.patientName}! Các chỉ định CLS đã sẵn sàng thực hiện.`
                  );
                  setQueueTicketVisitId(ticketVisitOf(qrModal.payment));
                  setQrModal(null);
                  fetchPayments();
              }
          } catch {
              // loi khi hoi ngam thi bo qua
          }
      }, 3000);

      return () => clearInterval(timer);
  }, [qrModal, fetchPayments]);

  return {
    cashModal,
    cashReceived,
    chooseFilter,
    confirmingCash,
    error,
    fetchPayments,
    filterType,
    handleConfirmCash,
    handleOpenCashModal,
    handleOpenQrModal,
    handleSyncQr,
    loading,
    loadingQr,
    notice,
    paidPage,
    paidPageCount,
    paidRows,
    paidTotal,
    pendingCurrentPage,
    pendingPageCount,
    pendingPageRows,
    pendingTotal,
    qrModal,
    queueTicketVisitId,
    setCashModal,
    setCashReceived,
    setError,
    setNotice,
    setPaidPage,
    setPendingPage,
    setQrModal,
    setQueueTicketVisitId,
    setView,
    stats,
    syncingQr,
    view,
  };
}
