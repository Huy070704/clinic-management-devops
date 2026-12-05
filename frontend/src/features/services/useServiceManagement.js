import { useState, useEffect, useCallback, useMemo } from 'react';
import { PAGE_SIZE_OPTIONS } from '../accounts/accountData';
import { useLocation, useNavigate, matchPath } from 'react-router';
import { toast } from 'sonner';
import { serviceErrorMessage, formToServiceRequest, msg04, infoFormToRequest, msg03, priceFormToRequest, serviceStatusErrorMessage } from './useServiceForm';
import { ROUTES } from '../../routes/routes';

const { ADMIN } = ROUTES;

const SEARCH_DEBOUNCE_MS = 300;

const SUMMARY_PAGE_SIZE = 50;

async function listAllServices(serviceApi, signal) {
  const services = [];
  for (let page = 0; ; page += 1) {
    const result = await serviceApi.list({ page, size: SUMMARY_PAGE_SIZE }, signal);
    services.push(...result.content);
    if (page + 1 >= result.page.totalPages) return services;
  }
}

export function useServiceManagement({ currentAdmin, onChangePassword, onLogout, onNavigate, serviceApi }) {
  const [allServices, setAllServices] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [groups, setGroups] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [labParameters, setLabParameters] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE_OPTIONS[0]);
  const [tablePage, setTablePage] = useState({
    query: null,
    content: [],
    totalElements: 0,
    error: null,
  });

  // { id, service, error } of the detail screen; service is null while loading.
  const [detail, setDetail] = useState({ id: null, service: null, error: null });
  const [detailReloadKey, setDetailReloadKey] = useState(0);
  // UC-25: { target } once the server check passes (steps 2-3 or AF-01.2).
  const [statusConfirm, setStatusConfirm] = useState(null);
  const [statusBusy, setStatusBusy] = useState(false);
  // UC-25 inline message (MSG52 / MSG55 / MSG73) as { id, message }, shown only on that service.
  const [statusError, setStatusError] = useState({ id: null, message: null });

  // The URL decides whether the list, the create form, or a detail is shown.
  // "/new" also matches ":id", so the create route is checked first.
  const location = useLocation();
  const navigate = useNavigate();
  const creating = Boolean(matchPath(ADMIN.SERVICE_CREATE, location.pathname));
  const detailId = creating ? null : matchPath(ADMIN.SERVICE_DETAIL, location.pathname)?.params.id ?? null;
  const known = creating || detailId !== null || Boolean(matchPath(ADMIN.SERVICES, location.pathname));

  const showList = () => navigate(ADMIN.SERVICES);

  // A directly opened URL has no previous page in the app.
  const goBack = () =>
    location.key === "default"
      ? navigate(ADMIN.SERVICES, { replace: true })
      : navigate(-1);

  useEffect(() => {
    const handle = setTimeout(() => setDebouncedSearch(searchQuery.trim()), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [searchQuery]);

  const loadFormOptions = useCallback((signal) =>
    serviceApi.formOptions(signal).then((options) => {
      setGroups(options.serviceGroups ?? []);
      setDepartments(options.departments ?? []);
      setLabParameters(options.labParameters ?? []);
    }), [serviceApi]);

  useEffect(() => {
    const controller = new AbortController();
    loadFormOptions(controller.signal)
      .catch((error) => error.name !== "AbortError" && toast.error(serviceErrorMessage(error)));
    return () => controller.abort();
  }, [loadFormOptions]);

  useEffect(() => {
    const controller = new AbortController();
    listAllServices(serviceApi, controller.signal)
      .then(setAllServices)
      .catch((error) => error.name !== "AbortError" && toast.error(serviceErrorMessage(error)));
    return () => controller.abort();
  }, [serviceApi, reloadKey]);

  // UC-21: load the service the detail URL names.
  useEffect(() => {
    if (detailId === null) return undefined;
    const controller = new AbortController();
    serviceApi.detail(detailId, controller.signal)
      .then((service) => setDetail({ id: detailId, service, error: null }))
      .catch((error) => {
        if (error.name !== "AbortError") setDetail({ id: detailId, service: null, error });
      });
    return () => controller.abort();
  }, [serviceApi, detailId, detailReloadKey]);

  // UC-20: the server searches, filters, and pages the table.
  const tableQuery = JSON.stringify([debouncedSearch, typeFilter, groupFilter, statusFilter, page, pageSize, reloadKey]);
  const loading = tablePage.query !== tableQuery;
  const loadError = loading ? null : tablePage.error;
  const filtered =
    debouncedSearch !== "" || typeFilter !== "ALL" || groupFilter !== "ALL" || statusFilter !== "ALL";

  useEffect(() => {
    const controller = new AbortController();
    serviceApi.list({
      keyword: debouncedSearch,
      type: typeFilter === "ALL" ? undefined : typeFilter,
      group: groupFilter === "ALL" ? undefined : groupFilter,
      status: statusFilter === "ALL" ? undefined : statusFilter,
      page: page - 1,
      size: pageSize,
    }, controller.signal)
      .then((result) => {
        setTablePage({
          query: tableQuery,
          content: result.content,
          totalElements: result.page.totalElements,
          error: null,
        });
        // A filter change can leave the current page past the end.
        if (page > 1 && page > result.page.totalPages) {
          setPage(Math.max(result.page.totalPages, 1));
        }
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setTablePage((prev) => ({ ...prev, query: tableQuery, error: serviceErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [serviceApi, tableQuery, debouncedSearch, typeFilter, groupFilter, statusFilter, page, pageSize]);

  const stats = useMemo(() => {
    const total = allServices.length;
    const active = allServices.filter((s) => s.status === "ACTIVE").length;
    const insured = allServices.filter((s) => s.insurancePrice !== null && s.insurancePrice !== undefined).length;

    return { total, active, inactive: total - active, insured };
  }, [allServices]);

  // Filters change the result set, so return to the first page.
  const withFirstPage = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setTypeFilter("ALL");
    setGroupFilter("ALL");
    setStatusFilter("ALL");
    setPage(1);
  };

  const createService = async (form) => {
    const request = formToServiceRequest(form);
    await serviceApi.create(request);
    toast.success(msg04(`dịch vụ ${request.code.toUpperCase()}`)); // MSG04
    setReloadKey((key) => key + 1);
    navigate(ADMIN.SERVICES, { replace: true });
  };

  // UC-23 / UC-24 send the loaded version; a stale one (409) reloads the detail and keeps the dialog open.
  const updateDetail = async (send, message) => {
    const { id, service } = detail;
    try {
      const updated = await send(id, service.version);
      setDetail({ id, service: updated, error: null });
      setReloadKey((key) => key + 1);
      toast.success(message);
    } catch (error) {
      if (error.errorResponse?.code === "CONCURRENT_MODIFICATION") {
        setDetailReloadKey((key) => key + 1);
      }
      throw error;
    }
  };

  const updateInfo = (form) =>
    updateDetail(
      (id, version) => serviceApi.update(id, infoFormToRequest(form, version)),
      msg03(`Thông tin dịch vụ ${detail.service?.code ?? ""}`.trim()), // MSG03
    );

  const updatePrices = (form) =>
    updateDetail(
      (id, version) => serviceApi.updatePrices(id, priceFormToRequest(form, version)),
      msg03(`Giá dịch vụ ${detail.service?.code ?? ""}`.trim()), // MSG03
    );

  // UC-23: reference ranges are maintained from the LAB service detail screen.
  // Reference range configuration on the detail is hidden for now (BR-46).
  // Use the existing detail loader so a refresh failure cannot be mistaken for a failed save.
  // const refreshReferenceRanges = () => setDetailReloadKey((key) => key + 1);

  // UC-25: the server checks the change first, then the admin confirms it.
  const requestStatusChange = async () => {
    const { id, service } = detail;
    const deactivating = service.status === "ACTIVE";
    setStatusBusy(true);
    setStatusError({ id: null, message: null });
    try {
      const check = deactivating
        ? await serviceApi.checkDeactivation(id)
        : await serviceApi.checkActivation(id);
      setStatusConfirm({ target: check.targetStatus });
    } catch (error) {
      setStatusError({ id, message: serviceStatusErrorMessage(error, `Dịch vụ "${service.name}"`, service.name) });
    } finally {
      setStatusBusy(false);
    }
  };

  const confirmStatusChange = async () => {
    if (statusBusy) return;
    const { target } = statusConfirm;
    setStatusBusy(true);
    try {
      await updateDetail(
        (id, version) => serviceApi.updateStatus(id, { status: target, version }),
        msg03(`Trạng thái dịch vụ ${detail.service.code}`), // MSG03
      );
    } catch (error) {
      setStatusError({ id: detail.id, message: serviceStatusErrorMessage(error, `Dịch vụ "${detail.service.name}"`, detail.service.name) });
    } finally {
      setStatusBusy(false);
      setStatusConfirm(null);
    }
  };

  const layoutProps = {
    currentAdmin,
    onLogout,
    onChangePassword,
    onOpenProfile: () => navigate(ADMIN.PROFILE),
    onNavigate: (key) => {
      if (key === "services") showList();
      else onNavigate?.(key);
    },
    activeKey: "services",
  };

  return {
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
  };
}
