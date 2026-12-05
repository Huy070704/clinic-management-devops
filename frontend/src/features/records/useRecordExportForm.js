import { useMemo, useState } from 'react';
import { medicalRecordApi } from './medicalRecordApi';
import { toast } from 'sonner';

export function useRecordExportForm({ patientCccd, patientName, recordId, recordNumber, visitCode }) {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [format, setFormat] = useState('XML'); // 'XML' | 'JSON'
  const [purpose, setPurpose] = useState('LIEN_THONG'); // 'LIEN_THONG' | 'LUU_TRU' | 'CUNG_CAP_NGUOI_BENH'

  // Trường cho mục đích LIEN_THONG
  const [transferFacilityName, setTransferFacilityName] = useState('');
  const [transferFacilityCode, setTransferFacilityCode] = useState('');

  // Trường cho mục đích CUNG_CAP_NGUOI_BENH
  const [recipientType, setRecipientType] = useState('SELF'); // 'SELF' | 'REPRESENTATIVE'
  const [representativeName, setRepresentativeName] = useState('');
  const [representativeCccd, setRepresentativeCccd] = useState('');
  const [documentDate, setDocumentDate] = useState('');

  // Trường cho mục đích CO_QUAN_CO_THAM_QUYEN
  const [authorityType, setAuthorityType] = useState('');
  const [authorityTypeOther, setAuthorityTypeOther] = useState('');
  const [authorityName, setAuthorityName] = useState('');
  const [documentNumber, setDocumentNumber] = useState('');
  const [authorityDocDate, setAuthorityDocDate] = useState('');
  const [documentNotes, setDocumentNotes] = useState('');

  // Trạng thái touched và submitted để kiểm soát thời điểm hiện thông báo lỗi
  const [touched, setTouched] = useState({});
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccessInfo, setExportSuccessInfo] = useState(null);

  const markTouched = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  /**
   * Đổi mục đích: Xóa sạch toàn bộ các trường và lỗi của mục đích cũ
   */
  const handlePurposeChange = (nextPurpose) => {
    setPurpose(nextPurpose);
    setTransferFacilityName('');
    setTransferFacilityCode('');
    setRecipientType('SELF');
    setRepresentativeName('');
    setRepresentativeCccd('');
    setDocumentDate('');
    setAuthorityType('');
    setAuthorityTypeOther('');
    setAuthorityName('');
    setDocumentNumber('');
    setAuthorityDocDate('');
    setDocumentNotes('');
    setTouched({});
    setHasSubmitted(false);
    setExportSuccessInfo(null);
  };

  /**
   * Tính toán và kiểm tra tính hợp lệ của các trường dữ liệu theo từng mục đích xuất:
   * 1. LIEN_THONG: Bắt buộc tên cơ sở KCB tiếp nhận (tối đa 255 ký tự), mã cơ sở tối đa 50 ký tự.
   * 2. CUNG_CAP_NGUOI_BENH:
   *    - Bản thân (SELF): Kiểm tra định dạng CCCD đúng 12 chữ số.
   *    - Người đại diện (REPRESENTATIVE): Bắt buộc họ tên, CCCD 12 số, ngày văn bản ủy quyền không được sau hôm nay.
   * 3. CO_QUAN_CO_THAM_QUYEN: Bắt buộc chọn loại cơ quan, tên cơ quan, số công văn và ngày ký văn bản.
   */
  const errors = useMemo(() => {
    const errs = {};

    if (purpose === 'LIEN_THONG') {
      const trimmedFacility = transferFacilityName.trim();
      if (!trimmedFacility) {
        errs.transferFacilityName = 'Tên cơ sở khám bệnh, chữa bệnh nhận là bắt buộc.';
      } else if (trimmedFacility.length > 255) {
        errs.transferFacilityName = 'Tên cơ sở KCB không được vượt quá 255 ký tự.';
      }
      if (transferFacilityCode.trim().length > 50) {
        errs.transferFacilityCode = 'Mã cơ sở KCB không được vượt quá 50 ký tự.';
      }
    } else if (purpose === 'CUNG_CAP_NGUOI_BENH') {
      if (recipientType === 'SELF') {
        const cccd = patientCccd?.trim();
        if (cccd && !/^\d{12}$/.test(cccd)) {
          errs.selfCccd = 'Số CCCD trong hồ sơ bệnh nhân không hợp lệ (phải gồm đúng 12 chữ số).';
        }
      } else if (recipientType === 'REPRESENTATIVE') {
        const trimmedRepName = representativeName.trim();
        if (!trimmedRepName) {
          errs.representativeName = 'Họ và tên người đại diện là bắt buộc.';
        } else if (trimmedRepName.length > 255) {
          errs.representativeName = 'Họ tên không được vượt quá 255 ký tự.';
        }

        const trimmedRepCccd = representativeCccd.trim();
        if (!trimmedRepCccd) {
          errs.representativeCccd = 'Số CCCD của người đại diện là bắt buộc.';
        } else if (!/^\d{12}$/.test(trimmedRepCccd)) {
          errs.representativeCccd = 'Số CCCD phải gồm đúng 12 chữ số.';
        }

        if (documentDate && documentDate > todayStr) {
          errs.documentDate = 'Ngày văn bản không được sau ngày hiện tại.';
        }
      }
    } else if (purpose === 'CO_QUAN_CO_THAM_QUYEN') {
      if (!authorityType) {
        errs.authorityType = 'Vui lòng chọn loại cơ quan.';
      } else if (authorityType === 'KHAC') {
        const trimmedOther = authorityTypeOther.trim();
        if (!trimmedOther) {
          errs.authorityTypeOther = 'Vui lòng nhập loại cơ quan cụ thể.';
        } else if (trimmedOther.length > 100) {
          errs.authorityTypeOther = 'Loại cơ quan không được vượt quá 100 ký tự.';
        }
      }

      const trimmedAuthName = authorityName.trim();
      if (!trimmedAuthName) {
        errs.authorityName = 'Tên cơ quan / đơn vị là bắt buộc.';
      } else if (trimmedAuthName.length > 255) {
        errs.authorityName = 'Tên cơ quan không được vượt quá 255 ký tự.';
      }
      const trimmedDocNum = documentNumber.trim();
      if (!trimmedDocNum) {
        errs.documentNumber = 'Số văn bản yêu cầu là bắt buộc.';
      } else if (trimmedDocNum.length > 100) {
        errs.documentNumber = 'Số văn bản không được vượt quá 100 ký tự.';
      }
      if (!authorityDocDate) {
        errs.authorityDocDate = 'Ngày văn bản là bắt buộc.';
      } else if (authorityDocDate > todayStr) {
        errs.authorityDocDate = 'Ngày văn bản không được sau ngày hiện tại.';
      }
    }

    return errs;
  }, [
    purpose,
    transferFacilityName,
    transferFacilityCode,
    recipientType,
    patientCccd,
    representativeName,
    representativeCccd,
    documentDate,
    authorityType,
    authorityTypeOther,
    authorityName,
    documentNumber,
    authorityDocDate,
    todayStr,
  ]);

  // Form hợp lệ khi không có lỗi nào tồn tại
  const isFormValid = Object.keys(errors).length === 0;

  // Quyết định có hiển thị lỗi hay không: chỉ hiện khi đã blur rời ô hoặc đã bấm nút
  const getFieldError = (field) => {
    if (touched[field] || hasSubmitted) {
      return errors[field] || '';
    }
    return '';
  };

  /**
   * Tạo Object URL tạm thời từ Blob nhị phân trả về từ API và kích hoạt thẻ <a> để tải file về máy.
   * Tự động thu hồi Object URL sau 1 giây để giải phóng bộ nhớ RAM trình duyệt.
   */
  const handleDownloadFile = (blob, fileName) => {
    if (typeof window === 'undefined') return;
    const createUrl = window.URL?.createObjectURL || globalThis.URL?.createObjectURL;
    if (typeof createUrl !== 'function') return;
    const url = createUrl(blob);
    const link = document.createElement('a');
    link.style.display = 'none';
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    const revokeUrl = window.URL?.revokeObjectURL || globalThis.URL?.revokeObjectURL;
    if (typeof revokeUrl === 'function') {
      setTimeout(() => {
        try {
          revokeUrl(url);
        } catch {
          // bỏ qua
        }
      }, 1000);
    }
  };

  /**
   * Xử lý gửi yêu cầu xuất dữ liệu bệnh án EMR (XML / JSON):
   * 1. Xác thực form: nếu còn lỗi hoặc thiếu mã hồ sơ thì chặn lại.
   * 2. Chuẩn hóa payload: map các trường tương ứng theo từng mục đích xuất.
   * 3. Gọi API exportMedicalRecordData: nhận Blob file nhị phân và mã SHA-256 từ response header.
   * 4. Gọi handleDownloadFile để tải tệp về máy tính người dùng.
   * 5. Xử lý bắt lỗi chi tiết từ backend:
   *    - EXPORT_RECORD_NOT_CLOSED: Hồ sơ chưa đóng.
   *    - EXPORT_INVALID: Sai định dạng CCCD hoặc ngày tương lai.
   *    - EXPORT_FAILED: Sai mã băm SHA-256 (PACKAGE_HASH_MISMATCH), thiếu file gói lưu trữ (PACKAGE_UNREADABLE)...
   */
  const handleExportData = async () => {
    setHasSubmitted(true);
    if (!recordId || !isFormValid) return;

    setIsExporting(true);
    setExportSuccessInfo(null);

    // Xây dựng payload theo đúng mục đích
    const payload = {
      format,
      purpose,
      recipientType: purpose === 'CUNG_CAP_NGUOI_BENH' ? recipientType : null,
      recipientName:
        purpose === 'CUNG_CAP_NGUOI_BENH'
          ? recipientType === 'SELF'
            ? patientName
            : representativeName.trim()
          : null,
      recipientCccd:
        purpose === 'CUNG_CAP_NGUOI_BENH'
          ? recipientType === 'SELF'
            ? patientCccd || null
            : representativeCccd.trim()
          : null,
      documentDate:
        purpose === 'CUNG_CAP_NGUOI_BENH' && recipientType === 'REPRESENTATIVE' && documentDate
          ? documentDate
          : purpose === 'CO_QUAN_CO_THAM_QUYEN' && authorityDocDate
          ? authorityDocDate
          : null,
      transferFacilityName: purpose === 'LIEN_THONG' ? transferFacilityName.trim() : null,
      transferFacilityCode:
        purpose === 'LIEN_THONG' && transferFacilityCode.trim()
          ? transferFacilityCode.trim()
          : null,
      authorityType: purpose === 'CO_QUAN_CO_THAM_QUYEN' ? authorityType : null,
      authorityTypeOther:
        purpose === 'CO_QUAN_CO_THAM_QUYEN' && authorityType === 'KHAC'
          ? authorityTypeOther.trim()
          : null,
      authorityName: purpose === 'CO_QUAN_CO_THAM_QUYEN' ? authorityName.trim() : null,
      documentNumber: purpose === 'CO_QUAN_CO_THAM_QUYEN' ? documentNumber.trim() : null,
      documentNotes:
        purpose === 'CO_QUAN_CO_THAM_QUYEN' && documentNotes.trim()
          ? documentNotes.trim()
          : null,
      recipient:
        purpose === 'LIEN_THONG'
          ? transferFacilityName.trim()
          : purpose === 'LUU_TRU'
          ? 'Lưu trữ nội bộ'
          : purpose === 'CUNG_CAP_NGUOI_BENH'
          ? recipientType === 'SELF'
            ? patientName
            : representativeName.trim()
          : `[${
              authorityType === 'CONG_AN'
                ? 'Công an'
                : authorityType === 'TOA_AN'
                ? 'Tòa án'
                : authorityType === 'VIEN_KIEM_SAT'
                ? 'Viện kiểm sát'
                : authorityType === 'THANH_TRA'
                ? 'Thanh tra'
                : authorityTypeOther.trim() || 'Cơ quan khác'
            }] ${authorityName.trim()} - Số: ${documentNumber.trim()}`,
    };

    try {
      const result = await medicalRecordApi.exportMedicalRecordData(recordId, payload);

      const fallbackName = `HoSoBenhAn_${recordNumber || 'BA'}_${visitCode || 'DK'}.${format.toLowerCase()}`;
      const finalFileName = result?.fileName || fallbackName;

      if (result?.blob) {
        handleDownloadFile(result.blob, finalFileName);
      }

      setExportSuccessInfo({
        fileName: finalFileName,
        sha256: result?.sha256 || null,
        format,
      });

      toast.success(`Đã kết xuất dữ liệu ${format} thành công.`);
    } catch (err) {
      console.error('Lỗi xuất dữ liệu bệnh án:', err);
      const code = err?.errorResponse?.code;
      if (code === 'EXPORT_RECORD_NOT_CLOSED') {
        toast.error('Chỉ được kết xuất dữ liệu đối với hồ sơ bệnh án đã đóng.');
      } else if (code === 'EXPORT_INVALID') {
        const reason = err?.errorResponse?.details?.reason || '';
        if (reason === 'INVALID_CCCD') {
          toast.error('Số CCCD không hợp lệ (phải gồm đúng 12 chữ số).');
        } else if (reason === 'FUTURE_DATE') {
          toast.error('Ngày văn bản không được sau ngày hiện tại.');
        } else {
          toast.error('Thông tin người/cơ quan tiếp nhận không hợp lệ theo quy định.');
        }
      } else if (code === 'EXPORT_FAILED') {
        const reason = err?.errorResponse?.details?.reason || '';
        if (reason === 'PACKAGE_HASH_MISMATCH') {
          toast.error('Cảnh báo toàn vẹn dữ liệu: Gói lưu trữ hồ sơ bệnh án không khớp mã băm SHA-256.');
        } else if (reason === 'PACKAGE_UNREADABLE') {
          toast.error('Không tìm thấy hoặc không thể đọc tệp gói lưu trữ hồ sơ bệnh án trên máy chủ.');
        } else if (reason === 'PACKAGE_INVALID') {
          toast.error('Dữ liệu gói lưu trữ hồ sơ bệnh án không hợp lệ.');
        } else {
          toast.error('Không thể xuất dữ liệu hồ sơ bệnh án. Vui lòng thử lại sau.');
        }
      } else {
        toast.error('Không thể xuất dữ liệu hồ sơ bệnh án. Vui lòng thử lại sau.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  return {
    authorityDocDate,
    authorityName,
    authorityType,
    authorityTypeOther,
    documentDate,
    documentNotes,
    documentNumber,
    exportSuccessInfo,
    format,
    getFieldError,
    handleExportData,
    handlePurposeChange,
    isExporting,
    isFormValid,
    markTouched,
    purpose,
    recipientType,
    representativeCccd,
    representativeName,
    setAuthorityDocDate,
    setAuthorityName,
    setAuthorityType,
    setAuthorityTypeOther,
    setDocumentDate,
    setDocumentNotes,
    setDocumentNumber,
    setExportSuccessInfo,
    setFormat,
    setRecipientType,
    setRepresentativeCccd,
    setRepresentativeName,
    setTouched,
    setTransferFacilityCode,
    setTransferFacilityName,
    todayStr,
    transferFacilityCode,
    transferFacilityName,
  };
}
