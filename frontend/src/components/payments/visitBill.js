// UC-70, UC-72: chia hoa don gop ca luot kham thanh nhom de hien thi / in.
// I. Kham lam sang; II. Can lam sang, chia tiep Xet nghiem / Chan doan hinh anh / Tham do chuc nang.

export const CLINICAL_LABEL = 'I. Khám lâm sàng';
export const PARACLINICAL_LABEL = 'II. Cận lâm sàng';
export const PARACLINICAL_GROUP_LABELS = {
    LAB: 'Xét nghiệm',
    IMAGING: 'Chẩn đoán hình ảnh',
    FUNCTIONAL: 'Thăm dò chức năng',
};
const PARACLINICAL_ORDER = ['LAB', 'IMAGING', 'FUNCTIONAL'];

const sum = (lines, field) => lines.reduce((total, line) => total + Number(line[field] ?? 0), 0);

function totals(lines) {
    return { amount: sum(lines, 'amount'), insurance: sum(lines, 'bhytChitra'), patient: sum(lines, 'patientAmount') };
}

/** Lines grouped for the bill; empty groups are left out. STT runs across the whole bill. */
export function groupVisitBill(bill) {
    const lines = bill?.lines ?? [];
    let stt = 0;
    const numbered = (items) => items.map((line) => ({ ...line, stt: ++stt }));

    const clinical = numbered(lines.filter((line) => line.group === 'EXAMINATION'));
    const subgroups = PARACLINICAL_ORDER
        .map((group) => ({
            group,
            label: PARACLINICAL_GROUP_LABELS[group],
            lines: numbered(lines.filter((line) => line.group === group)),
        }))
        .filter((subgroup) => subgroup.lines.length > 0);
    const paraclinicalLines = subgroups.flatMap((subgroup) => subgroup.lines);

    return {
        clinical: clinical.length ? { label: CLINICAL_LABEL, lines: clinical, totals: totals(clinical) } : null,
        paraclinical: paraclinicalLines.length
            ? { label: PARACLINICAL_LABEL, subgroups, totals: totals(paraclinicalLines) }
            : null,
    };
}

/** Text of a line's receipt state, for lines charged by another receipt of the visit. */
export function lineReceiptNote(line) {
    if (line.currentPayment) return '';
    if (line.paymentStatus === 'PAID' || line.paymentStatus === 'FEE_EXEMPT') {
        return line.receiptNumber ? `Đã thu (${line.receiptNumber})` : 'Đã thu';
    }
    return `Chưa thu (${line.paymentCode})`;
}

/**
 * So tien thu lan nay. Luot BHYT thu 1 lan cuoi cung: tong cac phieu cho thu cua luot (collectGroup), hoac tong cac
 * phieu da thu chung (bang ke); luot dich vu: so tien cua phieu.
 */
export function collectAmount(payment) {
    return payment?.collectGroup?.patientTotalAmount
        ?? payment?.visitBill?.currentAmount
        ?? payment?.patientTotalAmount;
}
