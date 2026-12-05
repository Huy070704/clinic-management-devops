import { Fragment } from 'react';
import { formatMoney } from '../visits/visitData';
import { groupVisitBill, lineReceiptNote } from './paymentData';

const money = (value) => formatMoney(Number(value ?? 0));

/**
 * UC-70, UC-72: bang ke chi phi ca luot kham. BHYT tinh tren tong ca luot kham (BR-27) nen liet ke het:
 * I. Kham lam sang, II. Can lam sang (chia Xet nghiem / CDHA / TDCN, tung dich vu). Dong cua phieu thu khac
 * ghi ro da thu / chua thu; cuoi bang la tong ca luot kham va so tien phieu nay thu.
 * `print` dung kieu chu nho, vien mong cho phieu in; `lineDetail(line)` them dong phu (vd phong thuc hien CLS).
 */
export function VisitBillTable({ bill, currentAmount, print = false, lineDetail }) {
    const { clinical, paraclinical } = groupVisitBill(bill);
    const cell = print ? 'py-1 pr-2' : 'px-5 py-3';
    const groupRow = print
        ? 'border-b border-slate-300 font-bold uppercase'
        : 'bg-[#f1f7f5] text-xs font-bold uppercase tracking-wide text-teal-800';
    const subgroupRow = print ? 'font-semibold italic' : 'text-xs font-semibold text-slate-600';
    const subtotalRow = print ? 'border-b border-slate-300 font-semibold' : 'bg-slate-50/60 text-sm font-semibold text-slate-700';

    const lineRow = (line) => (
        <tr key={line.id} className={print ? 'border-b border-slate-100 align-top' : 'hover:bg-slate-50/50'}>
            <td className={`${cell} ${print ? '' : 'text-slate-400'}`}>{line.stt}</td>
            <td className={cell}>
                <span className={print ? '' : 'font-semibold text-slate-800'}>{line.serviceName}</span>
                {!line.currentPayment && (
                    <span className={`block ${print ? 'text-[11px] text-slate-600' : 'text-xs text-slate-500'}`}>
                        {lineReceiptNote(line)}
                    </span>
                )}
                {line.currentPayment && lineDetail?.(line) && (
                    <span className={`block ${print ? 'text-[11px] text-slate-600' : 'text-xs text-slate-500'}`}>
                        {lineDetail(line)}
                    </span>
                )}
            </td>
            {!print && <td className={`${cell} font-mono text-xs text-slate-500`}>{line.serviceCode}</td>}
            <td className={`${cell} text-right`}>{Number(line.quantity ?? 0)}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(line.unitPrice)}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(line.amount)}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(line.bhytChitra)}</td>
            <td className={`${cell} text-right tabular-nums ${print ? '' : 'font-bold text-slate-800'}`}>
                {money(line.patientAmount)}
            </td>
        </tr>
    );

    const columns = print ? 7 : 8;
    const labelSpan = columns - 3;
    const subtotal = (label, sums) => (
        <tr className={subtotalRow}>
            <td colSpan={labelSpan} className={`${cell} text-right`}>{label}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(sums.amount)}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(sums.insurance)}</td>
            <td className={`${cell} text-right tabular-nums`}>{money(sums.patient)}</td>
        </tr>
    );

    return (
        <table className={print ? 'mt-4 w-full border-collapse' : 'w-full min-w-[760px] text-left text-sm'}>
            <thead className={print ? '' : 'bg-[#f8fbfa] text-xs uppercase tracking-wide text-[#60737d]'}>
                <tr className={print ? 'border-b border-slate-300 text-left' : ''}>
                    <th className={`${cell} font-semibold`}>STT</th>
                    <th className={`${cell} font-semibold`}>{print ? 'Dịch vụ' : 'Tên dịch vụ'}</th>
                    {!print && <th className={`${cell} font-semibold`}>Mã DV</th>}
                    <th className={`${cell} text-right font-semibold`}>SL</th>
                    <th className={`${cell} text-right font-semibold`}>Đơn giá</th>
                    <th className={`${cell} text-right font-semibold`}>Thành tiền</th>
                    <th className={`${cell} text-right font-semibold`}>BHYT trả</th>
                    <th className={`${cell} text-right font-semibold`}>BN trả</th>
                </tr>
            </thead>
            <tbody className={print ? '' : 'divide-y divide-[#edf2f0]'}>
                {!clinical && !paraclinical && (
                    <tr>
                        <td colSpan={columns} className={`${cell} text-center text-slate-400`}>
                            Không có danh sách chi tiết dịch vụ.
                        </td>
                    </tr>
                )}
                {clinical && (
                    <>
                        <tr className={groupRow}><td colSpan={columns} className={cell}>{clinical.label}</td></tr>
                        {clinical.lines.map(lineRow)}
                        {subtotal('Cộng khám lâm sàng', clinical.totals)}
                    </>
                )}
                {paraclinical && (
                    <>
                        <tr className={groupRow}><td colSpan={columns} className={cell}>{paraclinical.label}</td></tr>
                        {paraclinical.subgroups.map((subgroup) => (
                            <Fragment key={subgroup.group}>
                                <tr className={subgroupRow}>
                                    <td colSpan={columns} className={cell}>{subgroup.label}</td>
                                </tr>
                                {subgroup.lines.map(lineRow)}
                            </Fragment>
                        ))}
                        {subtotal('Cộng cận lâm sàng', paraclinical.totals)}
                    </>
                )}
            </tbody>
            <tfoot>
                <tr className={print ? 'font-bold' : 'border-t-2 border-slate-200 bg-slate-50 font-bold'}>
                    <td colSpan={labelSpan} className={`${cell} text-right`}>TỔNG CỘNG CẢ LƯỢT KHÁM</td>
                    <td className={`${cell} text-right tabular-nums`}>{money(bill?.totalAmount)}</td>
                    <td className={`${cell} text-right tabular-nums`}>{money(bill?.insuranceTotalAmount)}</td>
                    <td className={`${cell} text-right tabular-nums`}>{money(bill?.patientTotalAmount)}</td>
                </tr>
                <tr className={print ? 'font-bold' : 'bg-slate-50 font-bold'}>
                    <td colSpan={columns - 1} className={`${cell} text-right`}>SỐ TIỀN PHIẾU NÀY THU:</td>
                    <td
                        className={`${cell} text-right tabular-nums ${print ? '' : 'text-lg text-teal-800'}`}
                        data-testid="bill-current-amount"
                    >
                        {money(currentAmount)}
                    </td>
                </tr>
            </tfoot>
        </table>
    );
}

export default VisitBillTable;
