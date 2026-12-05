import { useState, useMemo } from 'react';
import { isShiftPast, getVietnamTodayStr } from '../../utils/vietnamTimeUtils';

function categorizeStaff({ roomId, roomObj, staffList = [] }) {
  if (!roomId && !roomObj) {
    return {
      availableStaff: [],
      isPrimary: false,
      roleName: '',
      isParaclinical: false,
    };
  }

  const roomCode = (roomObj?.code || roomObj?.roomCode || '').toUpperCase();
  const roomName = (roomObj?.name || roomObj?.roomName || '').toLowerCase();
  const deptName = (roomObj?.departmentName || '').toLowerCase();
  const roomType = (roomObj?.type || '').toUpperCase();

  // Xác định phòng có phải Cận lâm sàng / Kỹ thuật / Chẩn đoán hình ảnh
  const isParaclinical =
    roomType === 'PARACLINICAL' ||
    deptName.includes('hình ảnh') ||
    deptName.includes('chẩn đoán') ||
    deptName.includes('xét nghiệm') ||
    deptName.includes('cận lâm sàng') ||
    roomCode.startsWith('CDHA') ||
    roomCode.startsWith('XN') ||
    roomCode.startsWith('CLS');

  const requiredRole = isParaclinical ? 'TECHNICIAN' : 'DOCTOR';
  const roleName = isParaclinical ? 'Kỹ thuật viên' : 'Bác sĩ';

  // Lọc nghiêm ngặt: Phòng khám lâm sàng/nội CHỈ LẤY BÁC SĨ (DOCTOR), phòng Cận lâm sàng CHỈ LẤY KTV (TECHNICIAN)
  const roleFilteredStaff = staffList.filter(s => s.role === requiredRole);

  // CHỈ LẤY NHÂN VIÊN ĐƯỢC LIÊN KẾT VỚI PHÒNG ĐÓ TRONG DB (s.roomId === roomId hoặc mã phòng / tên phòng khớp, hoặc có tên trong danh sách nhân viên phòng)
  // KHÔNG FALLBACK SANG NHÂN VIÊN NGOÀI PHÒNG
  const targetRoomId = roomId ? String(roomId).toLowerCase() : '';
  const assignedStaff = roleFilteredStaff.filter(s => {
    const sRoomId = s.roomId ? String(s.roomId).toLowerCase() : '';
    const sCode = (s.roomCode || '').trim().toUpperCase();
    const sName = (s.roomName || '').trim().toLowerCase();
    // Ràng buộc nghiêm ngặt: 1 Bác sĩ / KTV chỉ thuộc về 1 phòng.
    // Nếu nhân viên đã có roomId và roomId đó khác targetRoomId -> tuyệt đối không hiển thị ở phòng này
    if (sRoomId && targetRoomId && sRoomId !== targetRoomId) {
      return false;
    }

    const matchesRoomId = Boolean(sRoomId && targetRoomId && sRoomId === targetRoomId);
    const matchesCode = Boolean(roomCode && sCode && sCode === roomCode);
    const matchesName = Boolean(roomName && sName && sName === roomName);

    let matchesHeadPerson = false;
    if (!sRoomId && roomObj?.headPerson && typeof roomObj.headPerson === 'string' && s.fullName) {
      const names = roomObj.headPerson.split(',').map(n => n.trim().toLowerCase());
      matchesHeadPerson = names.some(n => n === s.fullName.trim().toLowerCase());
    }

    return matchesRoomId || matchesCode || matchesName || matchesHeadPerson;
  });

  // Loại bỏ trùng lặp id (nếu có)
  const seenIds = new Set();
  const uniqueAssignedStaff = assignedStaff.filter(s => {
    if (!s.id || seenIds.has(s.id)) return false;
    seenIds.add(s.id);
    return true;
  });

  return {
    availableStaff: uniqueAssignedStaff,
    isPrimary: true,
    isParaclinical,
    roleName,
  };
}

function buildInitialFormData({ initialData, weekStartDate, staffList, roomList, existingSchedules }) {
  const todayStr = getVietnamTodayStr();
  const defaultDate = weekStartDate
    ? (typeof weekStartDate === 'string' ? weekStartDate.slice(0, 10) : todayStr)
    : todayStr;

  if (initialData) {
    let roomId = initialData.roomId || '';
    let staffAccountId = initialData.staffAccountId || '';

    const roomObj = roomList.find(r => String(r.id).toLowerCase() === String(roomId).toLowerCase());
    const { availableStaff } = categorizeStaff({
      roomId,
      roomObj,
      staffList,
      existingSchedules,
    });

    // Chỉ tự động chọn người đầu tiên nếu là tạo mới (chưa có ID ca trực)
    if (!initialData.id) {
      staffAccountId = '';
    }

    return {
      id: initialData.id || null,
      workDate: initialData.workDate || defaultDate,
      shift: initialData.shift || 'MORNING',
      staffAccountId,
      staffName: initialData.staffName || '',
      staffRole: initialData.staffRole || '',
      roomId,
      roomName: initialData.roomName || roomObj?.name || roomObj?.roomName || '',
      roomCode: initialData.roomCode || roomObj?.code || roomObj?.roomCode || '',
      notes: initialData.notes || '',
      assignedByName: initialData.assignedByName || '',
    };
  }

  // Phân công ca trực mới mặc định (không fallback sang phòng hay nhân viên ngẫu nhiên)
  return {
    id: null,
    workDate: defaultDate,
    shift: 'MORNING',
    staffAccountId: '',
    staffName: '',
    staffRole: '',
    roomId: '',
    roomName: '',
    roomCode: '',
    notes: '',
    assignedByName: '',
  };
}

export function useDutyScheduleForm({ existingSchedules, initialData, onSave, readOnly, roomList, shiftConfig, staffList, weekStartDate }) {
  const [formData, setFormData] = useState(() =>
    buildInitialFormData({ initialData, weekStartDate, staffList, roomList, existingSchedules })
  );

  const isPast = Boolean(formData.workDate && isShiftPast(formData.workDate, formData.shift, shiftConfig));

  const shiftTimeDisplay =
    formData.shift === 'MORNING'
      ? `${shiftConfig?.morningStartTime || '08:00'} - ${shiftConfig?.morningEndTime || '11:30'}`
      : `${shiftConfig?.afternoonStartTime || '13:00'} - ${shiftConfig?.afternoonEndTime || '17:30'}`;

  const [errors, setErrors] = useState({});

  // Thông tin nhân viên và phòng hiện tại được chọn
  const selectedStaff = useMemo(
    () => staffList.find(s => s.id === formData.staffAccountId),
    [staffList, formData.staffAccountId]
  );

  const selectedRoom = useMemo(
    () => roomList.find(r => String(r.id).toLowerCase() === String(formData.roomId).toLowerCase()),
    [roomList, formData.roomId]
  );

  // Danh sách nhân viên của phòng (1 bác sĩ chỉ liên kết với 1 phòng)
  const { availableStaff, isPrimary, roleName, isParaclinical } = useMemo(
    () =>
      categorizeStaff({
        roomId: formData.roomId,
        roomObj: selectedRoom,
        staffList,
        existingSchedules,
      }),
    [formData.roomId, selectedRoom, staffList, existingSchedules]
  );

  // Xử lý khi chọn Nhân viên phụ trách ca
  const handleStaffChange = (newStaffId) => {
    setFormData(prev => ({
      ...prev,
      staffAccountId: newStaffId,
    }));
    setErrors(prev => ({
      ...prev,
      staffAccountId: undefined,
    }));
  };

  // Kiểm tra trùng ca trực trong cùng buổi (Conflict check)
  const roomConflict = useMemo(() => {
    if (!formData.workDate || !formData.shift || !formData.roomId || !existingSchedules) return null;
    return existingSchedules.find(
      s => s.workDate === formData.workDate &&
           s.shift === formData.shift &&
           s.roomId === formData.roomId &&
           s.id !== formData.id
    );
  }, [formData.workDate, formData.shift, formData.roomId, formData.id, existingSchedules]);

  const staffConflict = useMemo(() => {
    if (!formData.workDate || !formData.shift || !formData.staffAccountId || !existingSchedules) return null;
    return existingSchedules.find(
      s => s.workDate === formData.workDate &&
           s.shift === formData.shift &&
           s.staffAccountId === formData.staffAccountId &&
           s.id !== formData.id
    );
  }, [formData.workDate, formData.shift, formData.staffAccountId, formData.id, existingSchedules]);

  const validate = () => {
    const errs = {};
    if (isPast) {
      errs.general = 'Không thể phân công hoặc chỉnh sửa lịch trực trong quá khứ';
    }
    if (!formData.staffAccountId) errs.staffAccountId = `Vui lòng chọn ${roleName || 'nhân viên'} trực`;
    if (!formData.roomId) errs.roomId = 'Vui lòng chọn phòng làm việc';

    // Ràng buộc nghiêm ngặt nghiệp vụ y tế: Phòng khám lâm sàng bắt buộc là Bác sĩ, Cận lâm sàng là KTV
    if (selectedStaff && isParaclinical && selectedStaff.role !== 'TECHNICIAN') {
      errs.staffAccountId = 'Phòng cận lâm sàng chỉ có thể phân công Kỹ thuật viên';
    }
    if (selectedStaff && !isParaclinical && selectedStaff.role !== 'DOCTOR') {
      errs.staffAccountId = 'Phòng khám lâm sàng bắt buộc phải phân công Bác sĩ';
    }

    if (roomConflict) {
      errs.roomConflict = `Phòng này đã có ${roomConflict.staffName || 'người khác'} trực trong ca này`;
    }
    if (staffConflict) {
      errs.staffConflict = `Nhân viên này đã được phân công ca trực này trong ngày`;
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (readOnly) return;
    if (!validate()) return;

    onSave({
      ...formData,
      id: formData.id || undefined,
      roomId: formData.roomId ? formData.roomId : null,
      notes: formData.notes || '',
      staffName: selectedStaff?.fullName || selectedStaff?.name || 'Nhân viên',
      staffRole: selectedStaff?.role || 'STAFF',
      roomName: selectedRoom?.name || selectedRoom?.roomName || null,
      roomCode: selectedRoom?.code || selectedRoom?.roomCode || null,
    });
  };

  // Xác định tên hiển thị của nhân viên (kể cả khi staffList trống ở role khác)
  const displayStaffName = selectedStaff?.fullName || selectedStaff?.name || formData.staffName;
  const displayStaffRole =
    selectedStaff?.role === 'DOCTOR' || formData.staffRole === 'DOCTOR'
      ? 'Bác sĩ'
      : selectedStaff?.role === 'TECHNICIAN' || formData.staffRole === 'TECHNICIAN'
        ? 'Kỹ thuật viên'
        : roleName || 'Nhân viên';

  const displayRoomTitle =
    (selectedRoom?.code || formData.roomCode ? `[${selectedRoom?.code || formData.roomCode}] ` : '') +
    (selectedRoom?.name || selectedRoom?.roomName || formData.roomName || 'Phòng làm việc');

  return {
    availableStaff,
    displayRoomTitle,
    displayStaffName,
    displayStaffRole,
    errors,
    formData,
    handleStaffChange,
    handleSubmit,
    isPast,
    isPrimary,
    roleName,
    roomConflict,
    selectedRoom,
    selectedStaff,
    setFormData,
    shiftTimeDisplay,
    staffConflict,
  };
}
