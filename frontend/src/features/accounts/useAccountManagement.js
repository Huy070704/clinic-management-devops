import { useLocation, useNavigate, generatePath } from 'react-router';
import { viewFromPath, readCache, useAccountTable, useAccountDetail, listAllAccounts, saveCache, fromApi } from './useAccounts';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { accountErrorMessage } from './useAccountForm';
import { ROUTES } from '../../routes/routes';

const { ADMIN } = ROUTES;

export function useAccountManagement({ accountApi }) {
  const location = useLocation();
  const navigate = useNavigate();
  const matchedView = viewFromPath(location.pathname);
  const view = matchedView || { name: "list" };

  const [reloadKey, setReloadKey] = useState(0);
  const [accounts, setAccounts] = useState(() => readCache(accountApi)?.accounts ?? []);
  const [profile, setProfile] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [lockTarget, setLockTarget] = useState(null);
  const [resetPasswordFor, setResetPasswordFor] = useState(null);

  const table = useAccountTable(accountApi, reloadKey);
  const detail = useAccountDetail(accountApi, view, reloadKey);
  const selected = detail.selected;

  // Danh sách đầy đủ chỉ dùng cho thống kê và kiểm tra trùng, nên tải sau bảng để không chậm lần hiển thị đầu.
  useEffect(() => {
    if (!table.tableReady) return undefined;
    const controller = new AbortController();
    listAllAccounts(accountApi, controller.signal)
      .then((items) => {
        setAccounts(items);
        saveCache(accountApi, { accounts: items });
      })
      .catch((error) => {
        if (error.name !== "AbortError") toast.error(accountErrorMessage(error));
      });
    return () => controller.abort();
  }, [accountApi, reloadKey, table.tableReady]);

  useEffect(() => {
    if (view.name !== "profile") return undefined;
    const controller = new AbortController();
    accountApi.profile(controller.signal)
      .then((value) => setProfile(fromApi(value)))
      .catch((error) => error.name !== "AbortError" && toast.error(accountErrorMessage(error)));
    return () => controller.abort();
  }, [accountApi, view.name]);

  function reloadAccounts() {
    detail.resetHistoryPage();
    setReloadKey((key) => key + 1);
  }

  // Mở thẳng URL thì không có trang trước trong app.
  const goBack = () =>
    location.key === "default" ? navigate(ADMIN.ACCOUNTS, { replace: true }) : navigate(-1);
  const showList = () => navigate(ADMIN.ACCOUNTS);
  const openDetail = (id, options) => navigate(generatePath(ADMIN.ACCOUNT_DETAIL, { id }), options);

  return {
    accounts,
    confirmDialog,
    detail,
    goBack,
    lockTarget,
    matchedView,
    navigate,
    openDetail,
    profile,
    reloadAccounts,
    resetPasswordFor,
    selected,
    setConfirmDialog,
    setLockTarget,
    setProfile,
    setResetPasswordFor,
    showList,
    table,
    view,
  };
}
