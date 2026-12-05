import { matchPath } from "react-router";
import { ROUTES } from "../../routes/routes";
import { REASON_LENGTH_MESSAGE, accountErrorMessage } from "./useAccountForm";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { PAGE_SIZE_OPTIONS } from "./accountData";

const { ADMIN } = ROUTES;

// BR-97: lý do khóa dài 5–500 ký tự sau khi bỏ khoảng trắng.
export const LOCK_REASON_MIN = 5;
export const LOCK_REASON_MAX = 500;

export function lockReasonMessage(reason) {
  if (!reason) return "Vui lòng nhập lý do."; // MSG31
  return reason.length < LOCK_REASON_MIN ? REASON_LENGTH_MESSAGE : "";
}

// Đổi tên field backend sang tên form dùng.
export function fromApi(account) {
  if (!account) return account;
  return {
    ...account,
    phone: account.phoneNumber ?? account.phone ?? "",
    title: account.academicTitle ?? account.title,
    practiceLicenseNo: account.practiceLicenseNo ?? "",
    maLienthongBacsi: account.maLienthongBacsi ?? "",
    citizenId: account.citizenId ?? "",
    failedLoginCount: account.failedLoginAttempts ?? account.failedLoginCount ?? 0,
  };
}

export function accountRequest(form) {
  return {
    fullName: form.fullName.trim(),
    academicTitle: form.title.trim() || null,
    practiceLicenseNo: form.practiceLicenseNo.trim() || null,
    dateOfBirth: form.dateOfBirth || null,
    gender: form.gender || null,
    phoneNumber: form.phone.trim(),
    email: form.email.trim() || null,
    address: form.address.trim() || null,
  };
}

export function isMissingAccountError(error) {
  return error?.status === 404 ||
    ["ACCOUNT_NOT_FOUND", "NOT_FOUND"].includes(error?.errorResponse?.code);
}

export function isUuid(value) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value ?? "");
}

// Lấy hết tài khoản (từng trang 50) để làm thống kê và kiểm tra trùng.
export async function listAllAccounts(accountApi, signal) {
  const accounts = [];
  for (let page = 0; ; page += 1) {
    const result = await accountApi.list({ page, size: 50 }, signal);
    accounts.push(...result.content.map(fromApi));
    if (page + 1 >= result.page.totalPages) return accounts;
  }
}

// URL quyết định màn hình nào; null nếu không phải đường dẫn của trang này.
export function viewFromPath(path) {
  if (matchPath(ADMIN.ACCOUNTS, path)) return { name: "list" };
  if (matchPath(ADMIN.ACCOUNT_CREATE, path)) return { name: "create" };
  if (matchPath(ADMIN.PROFILE, path)) return { name: "profile" };
  const assignRole = matchPath(ADMIN.ACCOUNT_ASSIGN_ROLE, path);
  if (assignRole) return { name: "assign-role", id: assignRole.params.id };
  const edit = matchPath(ADMIN.ACCOUNT_EDIT, path);
  if (edit) return { name: "edit", id: edit.params.id };
  const detail = matchPath(ADMIN.ACCOUNT_DETAIL, path);
  if (detail) return { name: "detail", id: detail.params.id };
  return null;
}

// Giữ dữ liệu đã tải khi quay lại trang để khỏi nháy trắng.
const cache = new WeakMap();

export function readCache(accountApi) {
  return cache.get(accountApi);
}

export function saveCache(accountApi, values) {
  cache.set(accountApi, { ...cache.get(accountApi), ...values });
}

// UC-5: tìm kiếm, lọc, sắp xếp và phân trang do server làm.
export function useAccountTable(accountApi, reloadKey) {
  const cached = readCache(accountApi);
  const [tablePage, setTablePage] = useState(() => cached?.tablePage ?? {
    query: null, content: [], totalElements: 0, error: null,
  });
  const [tableReady, setTableReady] = useState(() => cached?.tablePage?.query != null);
  const [departments, setDepartments] = useState(() => cached?.departments ?? []);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [sort, setSort] = useState("createdAt,desc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const controller = new AbortController();
    accountApi.departments(controller.signal)
      .then((items) => {
        const active = items.filter((item) => item.active);
        setDepartments(active);
        saveCache(accountApi, { departments: active });
      })
      .catch((error) => error.name !== "AbortError" && toast.error(accountErrorMessage(error)));
    return () => controller.abort();
  }, [accountApi]);

  const query = JSON.stringify([debouncedSearch, roleFilter, departmentFilter, statusFilter, sort, page, pageSize, reloadKey]);
  const loading = tablePage.query !== query;
  const loadError = loading ? null : tablePage.error;

  useEffect(() => {
    const controller = new AbortController();
    accountApi.list({
      search: debouncedSearch,
      role: roleFilter === "ALL" ? undefined : roleFilter,
      departmentId: departmentFilter === "ALL" ? undefined : departmentFilter,
      status: statusFilter === "ALL" ? undefined : statusFilter,
      sort,
      page: page - 1,
      size: pageSize,
    }, controller.signal)
      .then((result) => {
        const next = {
          query,
          content: result.content.map(fromApi),
          totalElements: result.page.totalElements,
          error: null,
        };
        setTablePage(next);
        setTableReady(true);
        saveCache(accountApi, { tablePage: next });
        // Đổi bộ lọc hoặc khóa tài khoản có thể làm trang hiện tại vượt quá trang cuối.
        if (page > 1 && page > result.page.totalPages) {
          setPage(Math.max(result.page.totalPages, 1));
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setTablePage((prev) => ({ ...prev, query, error: accountErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [accountApi, query, debouncedSearch, roleFilter, departmentFilter, statusFilter, sort, page, pageSize]);

  // Đổi bộ lọc thì quay về trang 1.
  const firstPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  function resetFilters() {
    setSearchQuery("");
    setRoleFilter("ALL");
    setDepartmentFilter("ALL");
    setStatusFilter("ALL");
    setSort("createdAt,desc");
    setPage(1);
  }

  return {
    rows: tablePage.content,
    totalElements: tablePage.totalElements,
    loading,
    loadError,
    tableReady,
    departments,
    searchQuery, setSearchQuery: firstPage(setSearchQuery),
    roleFilter, setRoleFilter: firstPage(setRoleFilter),
    statusFilter, setStatusFilter: firstPage(setStatusFilter),
    departmentFilter, setDepartmentFilter: firstPage(setDepartmentFilter),
    sort, setSort: firstPage(setSort),
    page, setPage,
    pageSize, setPageSize: firstPage(setPageSize),
    resetFilters,
  };
}

// UC-6: tải chi tiết, lịch sử đăng nhập, công việc đang làm và lịch sử thay đổi của một tài khoản.
export function useAccountDetail(accountApi, view, reloadKey) {
  const [details, setDetails] = useState({});
  const [missingIds, setMissingIds] = useState([]);
  const [activities, setActivities] = useState([]);
  const [workInProgress, setWorkInProgress] = useState(null);
  const [changeHistory, setChangeHistory] = useState([]);
  const [historyPage, setHistoryPage] = useState({ accountId: null, page: 0, totalPages: 0 });

  const id = view.id;
  const isDetail = view.name === "detail" && isUuid(id);

  useEffect(() => {
    if (!isUuid(id)) return undefined;
    const controller = new AbortController();
    accountApi.detail(id, controller.signal)
      .then((account) => {
        if (!account) {
          setMissingIds((prev) => [...new Set([...prev, id])]);
          return;
        }
        setMissingIds((prev) => prev.filter((item) => item !== id));
        setDetails((prev) => ({ ...prev, [id]: fromApi(account) }));
      })
      .catch((error) => {
        if (isMissingAccountError(error)) setMissingIds((prev) => [...new Set([...prev, id])]);
        else if (error.name !== "AbortError") toast.error(accountErrorMessage(error));
      });
    return () => controller.abort();
  }, [accountApi, id]);

  useEffect(() => {
    if (!isDetail) return undefined;
    const controller = new AbortController();
    Promise.all([
      accountApi.activities(id, 100, controller.signal),
      accountApi.workInProgress(id, controller.signal),
    ])
      .then(([items, work]) => {
        setActivities(items.map((item) => ({
          ...item,
          time: item.occurredAt,
          title: item.type,
          detail: item.ipAddress || item.outcome,
        })));
        setWorkInProgress(work);
      })
      .catch((error) => error.name !== "AbortError" && toast.error(accountErrorMessage(error)));
    return () => controller.abort();
  }, [accountApi, id, isDetail, reloadKey]);

  // Lịch sử thay đổi có phân trang; sang tài khoản khác thì bắt đầu lại từ trang 0.
  const requestedPage = historyPage.accountId === id ? historyPage.page : 0;
  useEffect(() => {
    if (!isDetail) return undefined;
    const controller = new AbortController();
    accountApi.changeHistory(id, requestedPage, 5, controller.signal)
      .then((history) => {
        setChangeHistory(history.content);
        setHistoryPage({
          accountId: id,
          page: history.page?.number ?? requestedPage,
          totalPages: history.page?.totalPages ?? 1,
        });
      })
      .catch((error) => error.name !== "AbortError" && toast.error(accountErrorMessage(error)));
    return () => controller.abort();
  }, [accountApi, id, isDetail, requestedPage, reloadKey]);

  function saveDetail(account) {
    setDetails((prev) => ({ ...prev, [account.id]: account }));
  }

  return {
    selected: details[id],
    isMissing: missingIds.includes(id),
    activities,
    workInProgress,
    changeHistory,
    historyPage: historyPage.accountId === id ? historyPage : null,
    setHistoryPage: (page) => setHistoryPage({ ...historyPage, accountId: id, page }),
    resetHistoryPage: () => setHistoryPage((prev) => ({ ...prev, page: 0 })),
    saveDetail,
  };
}
