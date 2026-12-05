import { useEffect, useId, useMemo, useState } from 'react';
import { CheckCircle2, LoaderCircle } from 'lucide-react';
import visitApi from '../visits/visitApi';
import { MSG, estimate, filterServices, groupOptions, hasOnDutyRoom, orderErrorMessage, orderItems, screeningErrors, toServiceList } from './clinicalData';
import { PrintOrderButton } from './ParaclinicalOrderSlip';
import { MriScreeningSection } from './MriScreeningSection';
import { SelectedServicesSection } from './SelectedServicesSection';
import { ServiceCatalogSection } from './ServiceCatalogSection';

const PAGE_SIZE = 10;

/** UC-49 step 10 and UC-50 AF-01: the order is created; the Doctor prints the slip before leaving. */
function OrderCreated({ order, api, onDone }) {
    return (
        <section aria-labelledby="cls-created-title" className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4 shadow-sm">
            <h2 id="cls-created-title" className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 aria-hidden="true" className="h-4 w-4" />Đã tạo chỉ định cận lâm sàng {order.sophieu}.
            </h2>
            <p className="text-xs text-slate-600">In phiếu chỉ định để bệnh nhân mang đến các phòng cận lâm sàng.</p>
            <PrintOrderButton orderId={order.id} api={api} />
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={onDone}
                    className="min-h-11 rounded-lg bg-teal-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-teal-800"
                >
                    Về danh sách chờ
                </button>
            </div>
        </section>
    );
}

/**
 * UC-49 Order Paraclinical Services, shown inline in the clinical examination: the paged service catalogue on top,
 * the selection with its estimated cost and performing room below. UC-50: the slip is printed once the order exists.
 */
export function ParaclinicalOrderPanel({
    visit, preliminaryDiagnosis = '', api = visitApi, initialServices = null, blocked = false, onCancel, onCreated,
}) {
    const searchId = useId();
    const typeId = useId();
    const groupId = useId();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState('');
    const [type, setType] = useState('');
    const [group, setGroup] = useState('');
    const [page, setPage] = useState(1);
    const [selectedIds, setSelectedIds] = useState([]);
    const [created, setCreated] = useState(null);
    // The order carries the preliminary diagnosis of the examination (or the reason for visit); it is not edited here.
    const diagnosis = preliminaryDiagnosis || visit.lydovaovien || '';
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [reloadKey, setReloadKey] = useState(0);
    // sang loc truoc chup MRI theo tung dich vu MRI da chon: { [serviceId]: { hasMetalImplant, priorResults } }
    const [screening, setScreening] = useState({});
    const [screeningTouched, setScreeningTouched] = useState(false);

    useEffect(() => {
        let active = true;
        // The first load can reuse a request the page started earlier (while saving the examination).
        const request = reloadKey === 0 && initialServices ? initialServices : api.getParaclinicalServices();
        request
            .then((response) => {
                if (active) setServices(toServiceList(response));
            })
            .catch(() => {
                if (active) setError(MSG.LOAD_FAILED);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [api, initialServices, reloadKey]);

    const reloadServices = () => {
        setLoading(true);
        setReloadKey((key) => key + 1);
    };

    const groups = useMemo(() => groupOptions(services), [services]);
    const rows = useMemo(
        () => filterServices(services, { keyword, type, groupId: group }),
        [services, keyword, type, group],
    );
    const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const currentPage = Math.min(page, pageCount);
    const pageRows = rows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
    // A new search or filter starts again from the first page.
    const changeFilter = (setter) => (event) => {
        setter(event.target.value);
        setPage(1);
    };
    const insured = visit.doituongbnLoai === 'BHYT';
    const coverage = useMemo(() => (insured && visit.insuranceCoverageRate ? {
        cardRate: visit.insuranceCoverageRate,
        scopeTotal: visit.insuranceScopeTotal ?? 0,
        threshold: visit.coPaymentExemptionThreshold ?? null,
    } : null), [insured, visit.insuranceCoverageRate, visit.insuranceScopeTotal, visit.coPaymentExemptionThreshold]);
    const cost = useMemo(() => estimate(services, selectedIds, coverage), [services, selectedIds, coverage]);

    const mriSelected = useMemo(
        () => services.filter((service) => service.mriScreening && selectedIds.includes(service.id)),
        [services, selectedIds],
    );
    const shownScreeningErrors = screeningTouched ? screeningErrors(selectedIds, services, screening) : {};
    const setAnswer = (serviceId, field, value) => setScreening((current) => ({
        ...current, [serviceId]: { ...current[serviceId], [field]: value },
    }));

    const toggle = (id) => {
        const target = services.find((s) => s.id === id);
        if (target && !hasOnDutyRoom(target)) return;
        setSelectedIds((current) => (
            current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
        ));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (selectedIds.length === 0) {
            setError(MSG.NONE_SELECTED);
            return;
        }
        // MRI: phai chon co / khong di vat kim loai truoc khi chi dinh (giong backend)
        setScreeningTouched(true);
        if (Object.keys(screeningErrors(selectedIds, services, screening)).length > 0) {
            setError(MSG.METAL_REQUIRED);
            return;
        }
        setSubmitting(true);
        setError('');
        try {
            const order = await api.orderParaclinical({
                visitId: visit.id,
                chandoansobo: diagnosis.trim() || undefined,
                items: orderItems(selectedIds, services, screening),
            });
            setCreated(order);
        } catch (err) {
            setError(orderErrorMessage(err));
            // I1-D47: a room changed meanwhile; reload the rooms shown
            if (err?.errorResponse?.code === 'PARACLINICAL_ROOM_NOT_ELIGIBLE') reloadServices();
            // EF-02: bỏ dịch vụ vừa ngừng hoạt động khỏi lựa chọn và tải lại danh mục
            const inactiveId = err?.errorResponse?.code === 'SERVICE_INACTIVE'
                ? err.errorResponse.details?.serviceId
                : null;
            if (inactiveId) {
                setSelectedIds((current) => current.filter((id) => id !== inactiveId));
                reloadServices();
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (created) {
        return <OrderCreated order={created} api={api} onDone={() => onCreated(created)} />;
    }

    return (
        <form noValidate onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-3">
                <ServiceCatalogSection
                  changeFilter={changeFilter}
                  currentPage={currentPage}
                  group={group}
                  groupId={groupId}
                  groups={groups}
                  keyword={keyword}
                  loading={loading}
                  pageCount={pageCount}
                  pageRows={pageRows}
                  rows={rows}
                  searchId={searchId}
                  selectedIds={selectedIds}
                  services={services}
                  setGroup={setGroup}
                  setKeyword={setKeyword}
                  setPage={setPage}
                  setType={setType}
                  toggle={toggle}
                  type={type}
                  typeId={typeId}
                />

                <SelectedServicesSection cost={cost} coverage={coverage} insured={insured} toggle={toggle} />
            </div>

            {mriSelected.length > 0 && (
                <MriScreeningSection
                  mriSelected={mriSelected}
                  screening={screening}
                  setAnswer={setAnswer}
                  shownScreeningErrors={shownScreeningErrors}
                />
            )}

            {error && (
                <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">{error}</p>
            )}

            <div className="flex flex-wrap justify-end gap-2">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={submitting}
                    className="min-h-11 rounded-lg border border-slate-300 px-5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                    Hủy
                </button>
                <button
                    type="submit"
                    disabled={submitting || blocked || selectedIds.length === 0}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-teal-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {submitting || blocked
                        ? <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                        : <CheckCircle2 aria-hidden="true" className="h-4 w-4" />}
                    {submitting ? 'Đang tạo chỉ định…' : blocked ? 'Đang lưu hồ sơ khám…' : 'Xác nhận chỉ định'}
                </button>
            </div>
        </form>
    );
}

export default ParaclinicalOrderPanel;
