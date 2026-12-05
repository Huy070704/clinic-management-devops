import { formatAmount, defaultRoomId, roomOptionLabel } from './clinicalData';
import { X } from 'lucide-react';

const thClass = 'whitespace-nowrap px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500';

const moneyThClass = `${thClass} text-right`;

const tdClass = 'px-3 py-2.5 align-middle';

const moneyTdClass = `${tdClass} whitespace-nowrap text-right tabular-nums`;

/** Shown for a self-pay visit: its rooms are assigned when the Cashier confirms the payment (BR-50-02). */
const ROOM_AFTER_PAYMENT = 'Phân phòng sau khi thanh toán';

/**
 * The performing room the system assigns to a selected service (staffed room, fewest waiting, lower room code).
 * The Doctor does not choose it; the backend confirms the room when the order is created. A self-pay visit has no
 * room until the payment (BR-50-01).
 */
function AssignedRoom({ line, insured }) {
    if (!insured) return <span className="text-slate-500">{ROOM_AFTER_PAYMENT}</span>;
    const rooms = line.rooms ?? [];
    if (rooms.length === 0) return <span className="text-slate-400">Chưa có phòng hoạt động</span>;
    const room = rooms.find((option) => option.roomId === defaultRoomId(line)) ?? rooms[0];
    return (
        <span data-testid={`assigned-room-${line.id}`}>
            {roomOptionLabel(room)}
            {rooms.length > 1 && <span className="block text-[10px] text-slate-400">Hệ thống tự xếp phòng</span>}
        </span>
    );
}

export function SelectedServicesSection({ cost, coverage, insured, toggle }) {
  return (
    <section aria-labelledby="cls-selected-title" className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 id="cls-selected-title" className="text-sm font-bold">Dịch vụ đã chọn ({cost.lines.length})</h2>
        {coverage?.threshold != null && (
            // BR-27: the estimate uses the card's rate; below the threshold the visit is covered in full.
            <p className="mt-1 text-xs text-slate-500" data-testid="cls-exemption-note">
                Bệnh nhân có thể phải trả ít hơn nếu tổng chi phí BHYT của lượt khám dưới 15% mức lương cơ
                sở: {formatAmount(coverage.threshold)} đ.
            </p>
        )}

        <div className="mt-3 overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full min-w-[640px] text-xs">
                <thead className="bg-slate-50">
                    <tr>
                        <th scope="col" className={thClass}>Mã dịch vụ</th>
                        <th scope="col" className={thClass}>Tên dịch vụ</th>
                        <th scope="col" className={thClass}>Phòng thực hiện</th>
                        <th scope="col" className={moneyThClass}>Giá viện phí</th>
                        <th scope="col" className={moneyThClass}>Giá BHYT</th>
                        {insured ? (
                            <>
                                <th scope="col" className={moneyThClass}>BHYT trả</th>
                                <th scope="col" className={moneyThClass}>Bệnh nhân trả</th>
                            </>
                        ) : <th scope="col" className={moneyThClass}>Thành tiền</th>}
                        <th scope="col" className={`${thClass} w-12`}><span className="sr-only">Thao tác</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {cost.lines.length === 0 && (
                        <tr><td colSpan={insured ? 8 : 7} className="p-6 text-center text-slate-500">Chưa chọn dịch vụ nào.</td></tr>
                    )}
                    {cost.lines.map((line) => (
                        <tr key={line.id}>
                            <td className={`${tdClass} whitespace-nowrap font-mono text-[11px] text-slate-600`}>{line.code}</td>
                            <td className={`${tdClass} font-medium text-slate-800`}>{line.name}</td>
                            <td className={tdClass}>
                                <AssignedRoom line={line} insured={insured} />
                            </td>
                            <td className={moneyTdClass}>{formatAmount(line.clinicPrice)}</td>
                            <td className={moneyTdClass}>
                                {line.insurancePrice == null
                                    ? <span className="text-slate-400">Không thuộc BHYT</span>
                                    : formatAmount(line.insurancePrice)}
                            </td>
                            {insured ? (
                                <>
                                    <td className={moneyTdClass}>{formatAmount(line.insuranceAmount)}</td>
                                    <td className={moneyTdClass}>{formatAmount(line.patientAmount)}</td>
                                </>
                            ) : <td className={moneyTdClass}>{formatAmount(line.clinicPrice)}</td>}
                            <td className={`${tdClass} text-center`}>
                                <button
                                    type="button"
                                    onClick={() => toggle(line.id)}
                                    aria-label={`Gỡ ${line.name}`}
                                    className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                >
                                    <X aria-hidden="true" className="h-4 w-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
                <tfoot className="border-t border-slate-200 bg-slate-50 font-bold">
                    <tr>
                        <th scope="row" colSpan={2} className={`${tdClass} text-left`}>Tổng cộng</th>
                        <td />
                        <td className={moneyTdClass}>{formatAmount(cost.clinicTotal)}</td>
                        <td className={moneyTdClass}>{formatAmount(cost.insuranceTotal)}</td>
                        {insured ? (
                            <>
                                <td className={moneyTdClass} data-testid="cls-insurance-total">{formatAmount(cost.insuranceAmount)}</td>
                                <td className={`${moneyTdClass} text-teal-800`} data-testid="cls-total">{formatAmount(cost.patientAmount)}</td>
                            </>
                        ) : <td className={`${moneyTdClass} text-teal-800`} data-testid="cls-total">{formatAmount(cost.total)}</td>}
                        <td />
                    </tr>
                </tfoot>
            </table>
        </div>
    </section>
  );
}
