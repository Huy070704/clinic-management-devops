import { Users, UserCheck, Lock, KeyRound, Plus, House, ChevronRight, CheckCircle2 } from 'lucide-react';
import { percentOf } from './accountData';
import { StatCard } from "../../components/StatCard";
import { AccountFilterBar } from './AccountFilterBar';
import { AccountTable } from './AccountTable';

// UC-5: màn danh sách tài khoản (thống kê, bộ lọc, bảng).
export function AccountListView({ accounts, table, notice, onHome, onCreate, onView }) {
  const total = accounts.length;
  const active = accounts.filter((a) => a.status === "ACTIVE").length;
  const locked = accounts.filter((a) => a.status === "LOCKED").length;
  const pending = accounts.filter((a) => a.passwordChangeRequired).length;

  return (
    <div className="px-6 pb-8 space-y-6">
      {table.loading && table.rows.length > 0 && (
        <div role="status" className="p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs font-semibold text-teal-700">
          Đang cập nhật danh sách tài khoản…
        </div>
      )}
      {table.loadError && (
        <div role="alert" className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-700">
          Không thể tải tài khoản: {table.loadError}
        </div>
      )}
      {notice && (
        <div role="status" className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#127e7a]" />
          <span>{notice}</span>
        </div>
      )}

      <div className="flex flex-col items-start gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
          <button type="button" aria-label="Trang chủ" onClick={onHome} className="cursor-pointer hover:text-[#127e7a]">
            <House className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-700 font-medium">Quản lý tài khoản</span>
        </nav>

        <div>
          <h1 className="text-2xl! leading-8! font-extrabold! text-[#1b2533] tracking-tight">
            Quản lý tài khoản
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Quản lý tài khoản người dùng, vai trò và quyền truy cập hệ thống
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Tổng tài khoản"
          value={total}
          icon={Users}
          iconTone="bg-[#e7f0fd] text-[#3b7be0]"
          note="Tất cả tài khoản nhân viên"
        />
        <StatCard
          title="Đang hoạt động"
          value={active}
          icon={UserCheck}
          iconTone="bg-[#e2f5ee] text-[#1f9d70]"
          highlight={percentOf(active, total)}
          highlightTone="text-[#1f9d70]"
          note="trên tổng số tài khoản"
        />
        <StatCard
          title="Đã khóa"
          value={locked}
          icon={Lock}
          iconTone="bg-[#fde9eb] text-[#e5484d]"
          highlight={percentOf(locked, total)}
          highlightTone="text-[#e5484d]"
          note="trên tổng số tài khoản"
        />
        <StatCard
          title="Chờ đổi mật khẩu"
          value={pending}
          icon={KeyRound}
          iconTone="bg-[#fdf1dc] text-[#e9a23b]"
          highlight={percentOf(pending, total)}
          highlightTone="text-slate-600"
          note="cần đổi khi đăng nhập"
        />
      </div>

      <section className="bg-white rounded-2xl border border-slate-200/70 shadow-2xs p-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base! leading-6! font-bold! text-[#1b2533]">Danh sách tài khoản</h2>
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#127e7a] hover:bg-[#0e6b67] rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo tài khoản</span>
          </button>
        </div>

        <AccountFilterBar
          searchQuery={table.searchQuery}
          setSearchQuery={table.setSearchQuery}
          roleFilter={table.roleFilter}
          setRoleFilter={table.setRoleFilter}
          statusFilter={table.statusFilter}
          setStatusFilter={table.setStatusFilter}
          departmentFilter={table.departmentFilter}
          setDepartmentFilter={table.setDepartmentFilter}
          departments={table.departments}
          onReset={table.resetFilters}
        />

        <AccountTable
          accounts={table.rows}
          loading={table.loading}
          totalCount={table.totalElements}
          page={table.page}
          pageSize={table.pageSize}
          onPageChange={table.setPage}
          onPageSizeChange={table.setPageSize}
          onView={(account) => onView(account.id)}
          sort={table.sort}
          onSortChange={table.setSort}
        />
      </section>
    </div>
  );
}
