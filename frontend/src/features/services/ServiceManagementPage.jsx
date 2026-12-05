import { Navigate, generatePath } from "react-router";
import { FileText, CircleCheck, CircleMinus, ShieldPlus, Plus } from "lucide-react";
import { AdminLayout } from "../../layouts/AdminLayout";
import { StatCard } from "../../components/StatCard";
import { AccountPageHeader } from "../../components/FormParts";
import { percentOf } from "../accounts/accountData";
import { ServiceFilterBar } from "./ServiceFilterBar";
import { ServiceTable } from "./ServiceTable";
import { ServiceCreateView } from "./ServiceCreateView";
import { ServiceDetailView } from "./ServiceDetailView";
import { ConfirmModal } from "../../components/ConfirmModal";
import { msg39, MSG80, msg06 } from "./useServiceForm";
import { createServiceApi } from "./serviceApi";
import { apiClient } from "../../apis/session";
import { ROUTES } from "../../routes/routes";
import { useServiceManagement } from './useServiceManagement';

const { ADMIN } = ROUTES;

const defaultServiceApi = createServiceApi(apiClient);

export function ServiceManagementPage({
  currentAdmin,
  onLogout,
  onChangePassword,
  onNavigate,
  serviceApi = defaultServiceApi,
}) {
  const {
    confirmStatusChange,
    createService,
    creating,
    departments,
    detail,
    detailId,
    filtered,
    goBack,
    groupFilter,
    groups,
    known,
    labParameters,
    layoutProps,
    loadError,
    loading,
    navigate,
    page,
    pageSize,
    requestStatusChange,
    resetFilters,
    searchQuery,
    setGroupFilter,
    setPage,
    setPageSize,
    setSearchQuery,
    setStatusConfirm,
    setStatusFilter,
    setTypeFilter,
    showList,
    stats,
    statusBusy,
    statusConfirm,
    statusError,
    statusFilter,
    tablePage,
    typeFilter,
    updateInfo,
    updatePrices,
    withFirstPage,
  } = useServiceManagement({ currentAdmin, onChangePassword, onLogout, onNavigate, serviceApi });

  if (!known) {
    return <Navigate to={ADMIN.SERVICES} replace />;
  }

  if (creating) {
    return (
      <AdminLayout {...layoutProps}>
        <div className="px-6 pb-8">
          <ServiceCreateView
            groups={groups}
            departments={departments}
            labParameters={labParameters}
            onCreate={createService}
            onCancel={goBack}
            onGoToList={showList}
          />
        </div>
      </AdminLayout>
    );
  }

  if (detailId !== null) {
    const current = detail.id === detailId ? detail : { service: null, error: null };
    const notFound = current.error?.status === 404 || current.error?.status === 400;

    let content;
    if (current.service) {
      const deactivating = statusConfirm?.target === "INACTIVE";
      content = (
        <>
          <ServiceDetailView
            service={current.service}
            onGoToList={showList}
            onUpdateInfo={updateInfo}
            onUpdatePrices={updatePrices}
            onToggleStatus={requestStatusChange}
            // referenceRangeApi={serviceApi}
            // onReferenceRangesChanged={refreshReferenceRanges}
            statusBusy={statusBusy}
            statusError={statusError.id === detailId ? statusError.message : null}
          />
          <ConfirmModal
            isOpen={Boolean(statusConfirm)}
            title={deactivating ? "Ngừng hoạt động dịch vụ" : "Kích hoạt dịch vụ"}
            description={
              deactivating
                ? msg06(`ngừng hoạt động dịch vụ "${current.service.name}"`)
                : msg06(`kích hoạt dịch vụ "${current.service.name}"`)
            }
            confirmText={statusBusy ? "Đang cập nhật…" : deactivating ? "Ngừng hoạt động" : "Kích hoạt"}
            variant={deactivating ? "destructive" : "mint"}
            onConfirm={confirmStatusChange}
            onClose={() => !statusBusy && setStatusConfirm(null)}
          />
        </>
      );
    } else if (current.error) {
      content = (
        <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-10 text-center">
          {notFound ? (
            // UC-21 EF-02: MSG39 as a page notice.
            <h1 role="alert" className="text-xl! font-extrabold! text-[#1b2533]">{msg39("dịch vụ")}</h1>
          ) : (
            <>
              <h1 className="text-xl! font-extrabold! text-[#1b2533]">Không tải được dịch vụ</h1>
              <p role="alert" className="text-sm text-slate-500 mt-1">
                {MSG80}
              </p>
            </>
          )}
          <button
            type="button"
            onClick={showList}
            className="mt-5 px-4 py-2.5 text-sm font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl cursor-pointer"
          >
            Về danh sách dịch vụ
          </button>
        </section>
      );
    } else {
      content = (
        <p role="status" className="p-10 text-center text-sm text-slate-400">
          Đang tải thông tin dịch vụ…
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
          title="Quản lý dịch vụ và giá"
          description="Danh mục dịch vụ khám và cận lâm sàng, giá viện phí và giá BHYT"
          crumbs={[{ label: "Quản lý dịch vụ và giá" }]}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Tổng số dịch vụ"
            value={stats.total}
            icon={FileText}
            iconTone="bg-[#e7f0fd] text-[#3b7be0]"
            note="trong danh mục"
          />
          <StatCard
            title="Đang hoạt động"
            value={stats.active}
            icon={CircleCheck}
            iconTone="bg-[#e2f5ee] text-[#1f9d70]"
            highlight={percentOf(stats.active, stats.total)}
            highlightTone="text-[#1f9d70]"
            note="hiển thị khi chỉ định"
          />
          <StatCard
            title="Ngừng hoạt động"
            value={stats.inactive}
            icon={CircleMinus}
            iconTone="bg-slate-100 text-slate-500"
            highlight={percentOf(stats.inactive, stats.total)}
            highlightTone="text-slate-600"
            note="ẩn khỏi danh sách chỉ định"
          />
          <StatCard
            title="Thuộc phạm vi BHYT"
            value={stats.insured}
            icon={ShieldPlus}
            iconTone="bg-[#fdf1dc] text-[#e9a23b]"
            highlight={percentOf(stats.insured, stats.total)}
            highlightTone="text-[#c98a1b]"
            note="có giá BHYT"
          />
        </div>

        <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-4 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base! leading-6! font-bold! text-[#1b2533]">
              Danh sách dịch vụ
            </h2>
            <button
              type="button"
              onClick={() => navigate(ADMIN.SERVICE_CREATE)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm dịch vụ</span>
            </button>
          </div>

          <ServiceFilterBar
            searchQuery={searchQuery}
            setSearchQuery={withFirstPage(setSearchQuery)}
            typeFilter={typeFilter}
            setTypeFilter={withFirstPage(setTypeFilter)}
            groupFilter={groupFilter}
            setGroupFilter={withFirstPage(setGroupFilter)}
            statusFilter={statusFilter}
            setStatusFilter={withFirstPage(setStatusFilter)}
            onReset={resetFilters}
            groups={groups}
          />

          <ServiceTable
            services={tablePage.content}
            loading={loading}
            error={loadError}
            filtered={filtered}
            totalCount={tablePage.totalElements}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            onView={(service) => navigate(generatePath(ADMIN.SERVICE_DETAIL, { id: service.id }))}
          />
        </section>
      </div>
    </AdminLayout>
  );
}

export default ServiceManagementPage;
