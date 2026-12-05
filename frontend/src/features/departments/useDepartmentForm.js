import { useState, useEffect, useMemo } from 'react';
import { useDepartmentServices } from './useDepartmentServices';
import { doesServiceGroupMatchDepartment, getParaclinicalDepartmentType } from '../services/serviceData';
import { createServiceApi } from '../services/serviceApi';
import { apiClient } from '../../apis/session';

const serviceApi = createServiceApi(apiClient);

function getDepartmentCategory(dept) {
  if (!dept) return 'CLINICAL';
  if (dept.type === 'PARACLINICAL') return 'PARACLINICAL';
  // the stored type wins; the name is only a fallback for items without one
  if (dept.type === 'CLINICAL') return 'CLINICAL';
  const paraclinicalType = getParaclinicalDepartmentType(dept);
  return paraclinicalType ? 'PARACLINICAL' : 'CLINICAL';
}

function buildInitialForm({ initialData, departments, isRoom }) {
  if (initialData) {
    return {
      code: initialData.code || '',
      name: initialData.name || '',
      departmentId: initialData.departmentId || (departments[0]?.id || ''),
      serviceGroupId: initialData.serviceGroupId || '',
      type: initialData.type || (isRoom ? '' : 'CLINICAL'),
      location: initialData.location || '',
      description: initialData.description || '',
      status: initialData.status || 'ACTIVE',
      version: initialData.version ?? null,
    };
  }

  // Khi THÊM MỚI PHÒNG: mặc định là chưa chọn loại phòng ('')
  return {
    code: '',
    name: '',
    departmentId: '',
    serviceGroupId: '',
    type: isRoom ? '' : 'CLINICAL',
    location: '',
    description: '',
    status: 'ACTIVE',
    version: null,
  };
}

export function useDepartmentForm({ departments, existingItems, initialData, mode, onClose, onSave, targetType }) {
  const isEdit = mode === 'EDIT';
  const isRoom = targetType === 'ROOM';

  const [formData, setFormData] = useState(() =>
    buildInitialForm({ initialData, departments, isRoom })
  );
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Danh sách các nhóm dịch vụ kỹ thuật (service_groups) từ backend
  const [serviceGroups, setServiceGroups] = useState([]);
  useEffect(() => {
    let isMounted = true;
    serviceApi.formOptions()
      .then((data) => {
        if (isMounted && Array.isArray(data?.serviceGroups)) {
          setServiceGroups(data.serviceGroups);
        }
      })
      .catch((err) => {
        console.error('Không thể tải nhóm dịch vụ:', err);
      });
    return () => { isMounted = false; };
  }, []);

  // Nhóm dịch vụ kỹ thuật của phòng cận lâm sàng
  const effectiveServiceGroupId = useMemo(() => {
    if (formData.serviceGroupId) return formData.serviceGroupId;
    if (initialData?.serviceGroupId) return initialData.serviceGroupId;
    return '';
  }, [formData.serviceGroupId, initialData]);

  // Lấy dịch vụ thật từ backend theo đúng loại phòng và nhóm dịch vụ (không dùng mock)
  const { services: deptServices, loading: deptServicesLoading, error: deptServicesError } =
    useDepartmentServices(
      isRoom
        ? {
            departmentId: formData.departmentId || null,
            serviceGroupId: effectiveServiceGroupId || null,
            roomType: formData.type || 'EXAMINATION',
          }
        : null
    );

  // Danh sách dịch vụ được gán cho phòng theo quy tắc nghiệp vụ BR-28:
  // - Phòng khám lâm sàng: Dịch vụ khám chung (EXAMINATION)
  // - Phòng cận lâm sàng: Toàn bộ dịch vụ thuộc nhóm kỹ thuật (serviceGroupId) của phòng
  const assignedServices = useMemo(() => {
    if (!isRoom) return [];
    if (Array.isArray(deptServices) && deptServices.length > 0) {
      return deptServices;
    }
    if (isEdit && Array.isArray(initialData?.assignedServices) && initialData.assignedServices.length > 0) {
      return initialData.assignedServices;
    }
    return [];
  }, [isRoom, deptServices, isEdit, initialData?.assignedServices]);

  // Khoa hiện tại mà phòng trực thuộc
  const currentDeptObj = useMemo(() => {
    return departments.find((d) => d.id === formData.departmentId) || null;
  }, [departments, formData.departmentId]);

  // Hiển thị đầy đủ cả Khoa lâm sàng và Khoa cận lâm sàng trong danh sách chọn.
  // Khi tạo phòng mới (!isEdit), chỉ hiển thị các chuyên khoa đang hoạt động (ACTIVE)
  // để không cho phép tạo phòng trong chuyên khoa đang tạm ngưng.
  const clinicalDepartments = useMemo(() => {
    return departments.filter(
      (d) => getDepartmentCategory(d) === 'CLINICAL' && (isEdit || d.status === 'ACTIVE' || d.active === true)
    );
  }, [departments, isEdit]);

  const paraclinicalDepartments = useMemo(() => {
    return departments.filter(
      (d) => getDepartmentCategory(d) === 'PARACLINICAL' && (isEdit || d.status === 'ACTIVE' || d.active === true)
    );
  }, [departments, isEdit]);

  // Lọc nhóm dịch vụ kỹ thuật tương ứng chính xác với Chuyên khoa cận lâm sàng đang chọn
  const filteredServiceGroups = useMemo(() => {
    if (!formData.departmentId) return [];
    const selectedDept = departments.find((d) => d.id === formData.departmentId);
    if (!selectedDept) return serviceGroups;

    const matched = serviceGroups.filter((g) => doesServiceGroupMatchDepartment(g, selectedDept));
    if (isEdit && effectiveServiceGroupId) {
      const current = serviceGroups.find((g) => g.id === effectiveServiceGroupId);
      if (current && !matched.some((g) => g.id === current.id)) {
        return [current, ...matched];
      }
    }
    return matched;
  }, [departments, formData.departmentId, serviceGroups, isEdit, effectiveServiceGroupId]);

  // Nhóm dịch vụ kỹ thuật hiện tại của phòng cận lâm sàng
  const currentGroupObj = useMemo(() => {
    return serviceGroups.find((g) => g.id === effectiveServiceGroupId) || null;
  }, [serviceGroups, effectiveServiceGroupId]);

  // Xử lý đổi chuyên khoa trực thuộc -> tự động cập nhật loại phòng theo chuyên khoa đã chọn
  const handleDepartmentChange = (deptId) => {
    if (isEdit) return; // Không được sửa chuyên khoa khi edit
    if (!deptId) {
      setFormData((prev) => ({
        ...prev,
        departmentId: '',
        type: '',
        serviceGroupId: '',
      }));
      return;
    }

    const selectedDept = departments.find((d) => d.id === deptId);
    const category = getDepartmentCategory(selectedDept);

    if (category === 'PARACLINICAL') {
      setFormData((prev) => ({
        ...prev,
        departmentId: deptId,
        type: 'PARACLINICAL',
        serviceGroupId: '', // Reset nhóm kỹ thuật để chọn đúng nhóm của chuyên khoa này
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        departmentId: deptId,
        type: 'EXAMINATION',
        serviceGroupId: '',
      }));
    }
    if (errors.departmentId || errors.type || errors.serviceGroupId) {
      setErrors((prev) => ({ ...prev, departmentId: null, type: null, serviceGroupId: null }));
    }
  };

  // Xử lý đổi loại phòng -> kiểm tra tính tương thích với chuyên khoa
  const handleRoomTypeChange = (newType) => {
    if (isEdit) return; // Không được sửa loại phòng khi edit

    if (!newType) {
      setFormData((prev) => ({
        ...prev,
        type: '',
        serviceGroupId: '',
      }));
      return;
    }

    const currentDept = departments.find((d) => d.id === formData.departmentId);
    const currentCategory = currentDept ? getDepartmentCategory(currentDept) : null;

    let targetDeptId = formData.departmentId;
    // Nếu loại phòng chọn không tương thích với khoa hiện tại thì reset để người dùng chọn lại từ danh mục đầy đủ
    if (newType === 'EXAMINATION' && currentCategory === 'PARACLINICAL') {
      targetDeptId = '';
    } else if (newType === 'PARACLINICAL' && currentCategory === 'CLINICAL') {
      targetDeptId = '';
    }

    setFormData((prev) => ({
      ...prev,
      type: newType,
      departmentId: targetDeptId,
      serviceGroupId: newType === 'PARACLINICAL' ? prev.serviceGroupId : '',
    }));
    if (errors.type) {
      setErrors((prev) => ({ ...prev, type: null }));
    }
  };

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'type' && value !== 'PARACLINICAL') {
        next.serviceGroupId = '';
      }
      return next;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const validate = () => {
    const newErrors = {};
    const code = (formData.code || '').trim().toUpperCase();
    const name = (formData.name || '').trim();

    // BR-67 (Khoa: 2-50 ký tự, regex ^[A-Z0-9-]+$) & BR-71 (Phòng: 2-20 ký tự, regex ^[A-Z0-9-]+$)
    if (!code) {
      newErrors.code = isRoom ? 'Vui lòng nhập mã phòng' : 'Vui lòng nhập mã chuyên khoa';
    } else if (isRoom) {
      if (code.length < 2 || code.length > 20) {
        newErrors.code = 'Mã phòng phải từ 2 đến 20 ký tự';
      } else if (!/^[A-Z0-9-]+$/.test(code)) {
        newErrors.code = 'Mã phòng chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)';
      }
    } else {
      if (code.length < 2 || code.length > 50) {
        newErrors.code = 'Mã chuyên khoa phải từ 2 đến 50 ký tự';
      } else if (!/^[A-Z0-9-]+$/.test(code)) {
        newErrors.code = 'Mã chuyên khoa chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)';
      }
    }

    if (!newErrors.code && existingItems && existingItems.length > 0) {
      const isDuplicateCode = existingItems.some(
        (item) =>
          item.unitType === targetType &&
          (!isEdit || item.id !== initialData?.id) &&
          (item.code || '').trim().toUpperCase() === code
      );
      if (isDuplicateCode) {
        newErrors.code = isRoom
          ? 'Mã phòng khám đã tồn tại trong hệ thống'
          : 'Mã chuyên khoa đã tồn tại trong hệ thống';
      }
    }

    // BR-68 (Khoa: 2-100 ký tự) & BR-72 (Phòng: 2-100 ký tự)
    if (!name) {
      newErrors.name = isRoom ? 'Vui lòng nhập tên phòng' : 'Vui lòng nhập tên chuyên khoa';
    } else if (name.length < 2 || name.length > 100) {
      newErrors.name = isRoom
        ? 'Tên phòng phải từ 2 đến 100 ký tự'
        : 'Tên chuyên khoa phải từ 2 đến 100 ký tự';
    }

    if (!newErrors.name && existingItems && existingItems.length > 0) {
      const isDuplicateName = existingItems.some(
        (item) =>
          item.unitType === targetType &&
          (!isEdit || item.id !== initialData?.id) &&
          (item.name || '').trim().toLowerCase() === name.toLowerCase()
      );
      if (isDuplicateName) {
        newErrors.name = isRoom
          ? 'Tên phòng khám đã tồn tại trong hệ thống'
          : 'Tên chuyên khoa đã tồn tại trong hệ thống';
      }
    }

    if (isRoom) {
      if (!formData.departmentId) {
        newErrors.departmentId = 'Vui lòng chọn chuyên khoa trực thuộc';
      } else if (!isEdit) {
        const dept = departments.find((d) => d.id === formData.departmentId);
        if (dept && (dept.status === 'INACTIVE' || dept.active === false)) {
          newErrors.departmentId = 'Không thể tạo phòng trong chuyên khoa đang tạm ngưng hoạt động';
        }
      }
      if (!formData.type) {
        newErrors.type = 'Vui lòng chọn loại phòng';
      }
      if (formData.departmentId && formData.type) {
        const dept = departments.find((d) => d.id === formData.departmentId);
        const deptCat = getDepartmentCategory(dept);
        if (formData.type === 'EXAMINATION' && deptCat !== 'CLINICAL') {
          newErrors.type = 'Phòng khám lâm sàng phải trực thuộc Khoa lâm sàng';
        } else if (formData.type === 'PARACLINICAL' && deptCat !== 'PARACLINICAL') {
          newErrors.type = 'Phòng khám cận lâm sàng phải trực thuộc Khoa cận lâm sàng';
        }
      }
      if (formData.type === 'PARACLINICAL' && !effectiveServiceGroupId) {
        newErrors.serviceGroupId = 'Vui lòng chọn nhóm dịch vụ kỹ thuật cho phòng cận lâm sàng';
      }
      // BR-73 (Vị trí: 2-255 ký tự)
      const location = (formData.location || '').trim();
      if (!location) {
        newErrors.location = 'Vui lòng nhập vị trí/buồng (ví dụ: Tòa A - Tầng 1 - P.102)';
      } else if (location.length < 2 || location.length > 255) {
        newErrors.location = 'Vị trí buồng phải từ 2 đến 255 ký tự';
      }
      if (
        isEdit &&
        initialData?.status === 'ACTIVE' &&
        formData.status === 'INACTIVE' &&
        (initialData?.hasDoctorOnDutyToday || initialData?.doctorOnDutyToday || initialData?.hasActiveVisitsToday || initialData?.hasFutureDutySchedules)
      ) {
        newErrors.status =
          (initialData?.hasDoctorOnDutyToday || initialData?.doctorOnDutyToday || initialData?.hasActiveVisitsToday || initialData?.hasFutureDutySchedules)
            ? 'Không được phép tạm ngừng phòng nếu phòng đó đang có bác sĩ trực trong ngày'
            : initialData?.hasActiveVisitsToday
            ? 'Không được phép tạm ngừng phòng nếu phòng vẫn còn bệnh nhân chờ hoặc đang khám dở trong ngày'
            : 'Không được phép tạm ngừng phòng nếu phòng vẫn còn nhân viên được xếp ca trực trong các ngày tới';
      }
    } else {
      // BR-70 (Mô tả khoa: tối đa 500 ký tự)
      if (formData.description && formData.description.length > 500) {
        newErrors.description = 'Mô tả chuyên khoa tối đa 500 ký tự';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      await onSave(
        {
          ...formData,
          serviceGroupId:
            isRoom && formData.type === 'PARACLINICAL'
              ? (effectiveServiceGroupId || null)
              : null,
          assignedServices: isRoom ? assignedServices : [],
          unitType: targetType,
        },
        targetType,
        isEdit
      );
      onClose();
    } catch (err) {
      if (err?.errorResponse?.details && typeof err.errorResponse.details === 'object') {
        const details = err.errorResponse.details;
        const mappedErrors = {};
        if (details.roomCode || details.departmentCode) {
          mappedErrors.code = details.roomCode || details.departmentCode;
        }
        if (details.roomName || details.departmentName) {
          mappedErrors.name = details.roomName || details.departmentName;
        }
        if (details.departmentId) mappedErrors.departmentId = details.departmentId;
        if (details.serviceGroupId) mappedErrors.serviceGroupId = details.serviceGroupId;
        if (details.location) mappedErrors.location = details.location;
        if (details.description) mappedErrors.description = details.description;
        if (details.type) mappedErrors.type = details.type;
        setErrors((prev) => ({ ...prev, ...mappedErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return {
    assignedServices,
    clinicalDepartments,
    currentGroupObj,
    deptServicesError,
    deptServicesLoading,
    effectiveServiceGroupId,
    errors,
    filteredServiceGroups,
    formData,
    handleChange,
    handleDepartmentChange,
    handleRoomTypeChange,
    handleSubmit,
    isEdit,
    isRoom,
    paraclinicalDepartments,
    submitting,
  };
}
