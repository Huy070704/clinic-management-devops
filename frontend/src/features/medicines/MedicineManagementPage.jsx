import { Navigate, generatePath } from "react-router";
import { Plus } from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { AccountPageHeader } from "../../components/FormParts";
import { MedicineDetailView } from "./MedicineDetailView";
import { MedicineFilterBar } from "./MedicineFilterBar";
import { MedicineFormModal } from "./MedicineFormModal";
import { MedicineTable } from "./MedicineTable";
import { MSG80, msg06, msg39 } from "../services/useServiceForm";
import { ConfirmModal } from "../../components/ConfirmModal";
import { createMedicineApi } from "./medicineApi";
import { apiClient } from "../../apis/session";
import { ROUTES } from "../../routes/routes";
import { useMedicineManagement } from './useMedicineManagement';

const { ADMIN } = ROUTES;
const defaultMedicineApi = createMedicineApi(apiClient);
const NO_FILTERS = {
  keyword: "",
  route: "ALL",
  unit: "ALL",
  controlGroup: "ALL",
  status: "ALL",
};

/** UC-81 to UC-84: the Admin views, creates, updates, activates and deactivates medicines. */
export function MedicineManagementPage({
  currentAdmin,
  onLogout,
  onChangePassword,
  onNavigate,
  medicineApi = defaultMedicineApi,
}) {
  const {
    changeFilters,
    confirmStatusChange,
    createMedicine,
    creating,
    detail,
    detailId,
    editing,
    filtered,
    filters,
    known,
    layoutProps,
    loading,
    navigate,
    options,
    page,
    pageSize,
    setCreating,
    setEditing,
    setPage,
    setPageSize,
    setStatusConfirm,
    showList,
    statusBusy,
    statusConfirm,
    statusError,
    tablePage,
    updateMedicine,
  } = useMedicineManagement({ currentAdmin, medicineApi, onChangePassword, onLogout, onNavigate });

  if (!known) return <Navigate to={ADMIN.MEDICINES} replace />;

  if (detailId !== null) {
    const current =
      detail.id === detailId ? detail : { medicine: null, error: null };
    const notFound =
      current.error?.status === 404 || current.error?.status === 400;
    let content;
    if (current.medicine) {
      const deactivating = statusConfirm?.target === "INACTIVE";
      content = (
        <>
          <MedicineDetailView
            medicine={current.medicine}
            onGoToList={showList}
            onEdit={() => setEditing(true)}
            onToggleStatus={() =>
              setStatusConfirm({
                target:
                  current.medicine.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
              })
            }
            statusBusy={statusBusy}
            statusError={statusError}
          />
          {editing && (
            <MedicineFormModal
              medicine={current.medicine}
              routes={options.routes}
              units={options.units}
              onSubmit={updateMedicine}
              onClose={() => setEditing(false)}
            />
          )}
          <ConfirmModal
            isOpen={Boolean(statusConfirm)}
            title={deactivating ? "Ngừng sử dụng thuốc" : "Kích hoạt thuốc"}
            description={msg06(
              `${deactivating ? "ngừng sử dụng" : "kích hoạt"} thuốc "${current.medicine.name}"`,
            )}
            confirmText={
              statusBusy
                ? "Đang cập nhật…"
                : deactivating
                  ? "Ngừng sử dụng"
                  : "Kích hoạt"
            }
            variant={deactivating ? "destructive" : "mint"}
            onConfirm={confirmStatusChange}
            onClose={() => !statusBusy && setStatusConfirm(null)}
          />
        </>
      );
    } else if (current.error) {
      content = (
        <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-10 text-center">
          <h1 role="alert" className="text-xl! font-extrabold! text-[#1b2533]">
            {notFound ? msg39("thuốc") : MSG80}
          </h1>
          <button
            type="button"
            onClick={showList}
            className="mt-5 px-4 py-2.5 text-sm font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl cursor-pointer"
          >
            Về danh mục thuốc
          </button>
        </section>
      );
    } else {
      content = (
        <p role="status" className="p-10 text-center text-sm text-slate-400">
          Đang tải thông tin thuốc…
        </p>
      );
    }
    return (
      <AdminLayout {...layoutProps}>
        <div className="px-6 pb-8">{content}</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout {...layoutProps}>
      <div className="px-6 pb-8 space-y-6">
        <AccountPageHeader
          title="Danh mục thuốc"
          description="Thuốc dùng để kê đơn; cơ sở không bán và không cấp phát thuốc"
          crumbs={[{ label: "Danh mục thuốc" }]}
        />
        <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base! leading-6! font-bold! text-[#1b2533]">
              Danh sách thuốc
            </h2>
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm thuốc</span>
            </button>
          </div>
          <MedicineFilterBar
            filters={filters}
            onChange={changeFilters}
            onReset={() => changeFilters(NO_FILTERS)}
            routes={options.routes}
            units={options.units}
          />
          <MedicineTable
            medicines={tablePage.content}
            loading={loading}
            error={loading ? null : tablePage.error}
            filtered={filtered}
            totalCount={tablePage.totalElements}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            onView={(medicine) =>
              navigate(generatePath(ADMIN.MEDICINE_DETAIL, { id: medicine.id }))
            }
          />
        </section>
      </div>
      {creating && (
        <MedicineFormModal
          routes={options.routes}
          units={options.units}
          onSubmit={createMedicine}
          onClose={() => setCreating(false)}
        />
      )}
    </AdminLayout>
  );
}

export default MedicineManagementPage;
