import { AdminLayout } from '../../layouts/AdminLayout';
import { ROUTES } from '../../routes/routes';
import { ConfirmModal } from '../../components/ConfirmModal';
import { DepartmentStatCards } from './DepartmentStatCards';
import { RoomFilterBar } from './RoomFilterBar';
import { DepartmentFilterBar } from './DepartmentFilterBar';
import { RoomTable } from './RoomTable';
import { DepartmentTable } from './DepartmentTable';
import { DepartmentFormModal } from './DepartmentFormModal';
import { DepartmentDetailModal } from './DepartmentDetailModal';
import { RoomAssignmentDialog } from './RoomAssignmentDialog';
import { createAccountApi } from '../accounts/accountApi';
import { apiClient } from '../../apis/session';
import { Building2, DoorOpen, ChevronRight, House } from 'lucide-react';
import { useDepartmentManagement } from './useDepartmentManagement';

const { ADMIN } = ROUTES;
const defaultAccountApi = createAccountApi(apiClient);


export function DepartmentManagementPage({ currentAdmin, onLogout, onChangePassword, accountApi = defaultAccountApi }) {
  const {
    activeTab,
    allRoomsList,
    confirmDialog,
    currentDeptPage,
    currentRoomPage,
    currentStats,
    departmentsList,
    deptPageSize,
    deptSearchQuery,
    deptStatusFilter,
    deptTypeFilter,
    detailModalOpen,
    editingItem,
    filteredDepartments,
    filteredRooms,
    formModalOpen,
    formMode,
    formTargetType,
    handleConfirmRoomAssignment,
    handleOpenCreateDept,
    handleOpenCreateRoom,
    handleOpenEdit,
    handleOpenRoomAssignment,
    handleOpenView,
    handleResetDeptFilters,
    handleResetRoomFilters,
    handleSaveForm,
    handleSelectDepartmentRooms,
    handleToggleStatus,
    items,
    layoutProps,
    loading,
    navigate,
    pagedDepartments,
    pagedRooms,
    roomAssignment,
    roomDeptFilter,
    roomPageSize,
    roomSearchQuery,
    roomStatusFilter,
    roomTypeFilter,
    selectedStaffIds,
    setActiveTab,
    setConfirmDialog,
    setDeptPage,
    setDeptPageSize,
    setDeptSearchQuery,
    setDeptStatusFilter,
    setDeptTypeFilter,
    setDetailModalOpen,
    setFormModalOpen,
    setRoomAssignment,
    setRoomDeptFilter,
    setRoomPage,
    setRoomPageSize,
    setRoomSearchQuery,
    setRoomStatusFilter,
    setRoomTypeFilter,
    setSelectedStaffIds,
    setStaffOptions,
    staffLoading,
    staffOptions,
    viewingItem,
  } = useDepartmentManagement({ accountApi, currentAdmin, onChangePassword, onLogout });

  return (
    <AdminLayout {...layoutProps}>
      <div className="px-6 pb-8 space-y-6">
        {/* Breadcrumb & Header */}
        <div className="space-y-1.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-400">
            <button
              type="button"
              aria-label="Trang chủ"
              onClick={() => navigate(ADMIN.DASHBOARD)}
              className="hover:text-slate-600 transition-colors cursor-pointer flex items-center gap-1"
            >
              <House className="w-3.5 h-3.5" />
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-700">Khoa / Phòng</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div>
              <h1 className="text-2xl font-extrabold text-[#142534] tracking-tight">
                Quản lý khoa/phòng
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Quản lý danh sách khoa chuyên môn và phòng chức năng của bệnh viện
              </p>
            </div>
          </div>
        </div>

        {/* 4 Thẻ thống kê KPI */}
        <DepartmentStatCards stats={currentStats} />

        {/* Container Bảng dữ liệu với Tabs phân tách */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs p-5 space-y-4">
          {/* Tabs phân tách ở ngay trên bảng dữ liệu */}
          <div className="flex items-center gap-2 border-b border-slate-200/80 pb-0">
            {/* Tab 1: Phòng chức năng (Mặc định) */}
            <button
              type="button"
              onClick={() => setActiveTab('rooms')}
              className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'rooms'
                  ? 'border-[#127e7a] text-[#127e7a]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <DoorOpen className="w-4 h-4" />
              <span>Phòng chức năng</span>
              <span
                className={`ml-1 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
                  activeTab === 'rooms'
                    ? 'bg-teal-50 text-[#127e7a] border border-teal-200/60'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {allRoomsList.length}
              </span>
            </button>

            {/* Tab 2: Chuyên khoa */}
            <button
              type="button"
              onClick={() => setActiveTab('departments')}
              className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === 'departments'
                  ? 'border-[#127e7a] text-[#127e7a]'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Chuyên khoa</span>
              <span
                className={`ml-1 px-2 py-0.5 text-[11px] rounded-full font-semibold ${
                  activeTab === 'departments'
                    ? 'bg-teal-50 text-[#127e7a] border border-teal-200/60'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {departmentsList.length}
              </span>
            </button>
          </div>

          {/* Nội dung TAB 1: PHÒNG CHỨC NĂNG */}
          {activeTab === 'rooms' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Bộ lọc Tab Phòng */}
              <RoomFilterBar
                searchQuery={roomSearchQuery}
                setSearchQuery={(val) => {
                  setRoomSearchQuery(val);
                  setRoomPage(1);
                }}
                departmentFilter={roomDeptFilter}
                setDepartmentFilter={(val) => {
                  setRoomDeptFilter(val);
                  setRoomPage(1);
                }}
                roomTypeFilter={roomTypeFilter}
                setRoomTypeFilter={(val) => {
                  setRoomTypeFilter(val);
                  setRoomPage(1);
                }}
                statusFilter={roomStatusFilter}
                setStatusFilter={(val) => {
                  setRoomStatusFilter(val);
                  setRoomPage(1);
                }}
                departments={departmentsList}
                onReset={handleResetRoomFilters}
                onAdd={handleOpenCreateRoom}
              />

              {/* Bảng dữ liệu Phòng */}
              <RoomTable
                items={pagedRooms}
                totalCount={filteredRooms.length}
                page={currentRoomPage}
                pageSize={roomPageSize}
                onPageChange={setRoomPage}
                onPageSizeChange={(size) => {
                  setRoomPageSize(size);
                  setRoomPage(1);
                }}
                onView={handleOpenView}
                onEdit={handleOpenEdit}
                onAssignRoom={handleOpenRoomAssignment}
                onToggleStatus={handleToggleStatus}
              />
            </div>
          )}

          {/* Nội dung TAB 2: CHUYÊN KHOA */}
          {activeTab === 'departments' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Bộ lọc Tab Khoa */}
              <DepartmentFilterBar
                searchQuery={deptSearchQuery}
                setSearchQuery={(val) => {
                  setDeptSearchQuery(val);
                  setDeptPage(1);
                }}
                typeFilter={deptTypeFilter}
                setTypeFilter={(val) => {
                  setDeptTypeFilter(val);
                  setDeptPage(1);
                }}
                statusFilter={deptStatusFilter}
                setStatusFilter={(val) => {
                  setDeptStatusFilter(val);
                  setDeptPage(1);
                }}
                onReset={handleResetDeptFilters}
                onAdd={handleOpenCreateDept}
              />

              {/* Bảng dữ liệu Khoa */}
              <DepartmentTable
                items={pagedDepartments}
                totalCount={filteredDepartments.length}
                page={currentDeptPage}
                pageSize={deptPageSize}
                onPageChange={setDeptPage}
                onPageSizeChange={(size) => {
                  setDeptPageSize(size);
                  setDeptPage(1);
                }}
                onView={handleOpenView}
                onEdit={handleOpenEdit}
                onToggleStatus={handleToggleStatus}
                onSelectDepartmentRooms={handleSelectDepartmentRooms}
              />
            </div>
          )}
        </section>
      </div>

      {/* Modal Thêm mới / Chỉnh sửa */}
      <DepartmentFormModal
        isOpen={formModalOpen}
        mode={formMode}
        targetType={formTargetType}
        initialData={editingItem}
        departments={departmentsList}
        existingItems={items}
        onSave={handleSaveForm}
        onClose={() => setFormModalOpen(false)}
      />

      {/* Modal Xem chi tiết */}
      <DepartmentDetailModal
        isOpen={detailModalOpen}
        item={viewingItem}
        rooms={allRoomsList}
        onEdit={(item) => {
          handleOpenEdit(item);
        }}
        onClose={() => setDetailModalOpen(false)}
      />

      {/* Modal Xác nhận đổi trạng thái / Vô hiệu hóa (Soft delete) */}
      {confirmDialog && (
        <ConfirmModal
          isOpen={Boolean(confirmDialog)}
          title={confirmDialog.title}
          description={confirmDialog.description}
          confirmText={confirmDialog.confirmText}
          variant={confirmDialog.variant}
          onConfirm={confirmDialog.onConfirm}
          onClose={() => setConfirmDialog(null)}
        />
      )}

      {roomAssignment && (
        <RoomAssignmentDialog
          room={roomAssignment}
          staffOptions={staffOptions}
          loading={staffLoading}
          selectedStaffIds={selectedStaffIds}
          onToggle={(staffId) =>
            setSelectedStaffIds((prev) =>
              prev.includes(staffId) ? prev.filter((id) => id !== staffId) : [...prev, staffId]
            )
          }
          onConfirm={handleConfirmRoomAssignment}
          onClose={() => {
            setRoomAssignment(null);
            setSelectedStaffIds([]);
            setStaffOptions([]);
          }}
        />
      )}
    </AdminLayout>
  );
}

export default DepartmentManagementPage;
