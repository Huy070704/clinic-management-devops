import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import VisitBillTable from './VisitBillTable';
import { groupVisitBill, lineReceiptNote } from './paymentData';

const line = (id, group, serviceName, amount, extra = {}) => ({
    id, group, serviceName, serviceCode: id, quantity: 1, unitPrice: amount, amount,
    bhytChitra: 0, patientAmount: amount, paymentCode: 'HD2', paymentStatus: 'PENDING', currentPayment: true,
    ...extra,
});

const BILL = {
    lines: [
        line('KB', 'EXAMINATION', 'Khám bệnh', 100000,
            { currentPayment: false, paymentStatus: 'PAID', receiptNumber: 'PT20261130-HD1', paymentCode: 'HD1' }),
        line('SA', 'IMAGING', 'Siêu âm ổ bụng', 120000),
        line('XN', 'LAB', 'Tổng phân tích máu', 90000),
    ],
    totalAmount: 310000,
    insuranceTotalAmount: 0,
    patientTotalAmount: 310000,
};

describe('visit bill (UC-70, UC-72)', () => {
    it('groups the clinical examination and the paraclinical services, lab before imaging', () => {
        const { clinical, paraclinical } = groupVisitBill(BILL);
        expect(clinical.lines.map((item) => item.serviceName)).toEqual(['Khám bệnh']);
        expect(paraclinical.subgroups.map((item) => item.label)).toEqual(['Xét nghiệm', 'Chẩn đoán hình ảnh']);
        expect(paraclinical.subgroups.flatMap((item) => item.lines.map((row) => row.stt))).toEqual([2, 3]);
        expect(paraclinical.totals.patient).toBe(210000);
    });

    it('notes the receipt of a line charged by another receipt', () => {
        expect(lineReceiptNote(BILL.lines[0])).toBe('Đã thu (PT20261130-HD1)');
        expect(lineReceiptNote({ ...BILL.lines[1], currentPayment: false })).toBe('Chưa thu (HD2)');
        expect(lineReceiptNote(BILL.lines[1])).toBe('');
    });

    it('shows the groups, the visit total and the amount of this receipt', () => {
        render(<VisitBillTable bill={BILL} currentAmount={210000} />);
        const table = screen.getByRole('table');
        expect(within(table).getByText('I. Khám lâm sàng')).toBeInTheDocument();
        expect(within(table).getByText('II. Cận lâm sàng')).toBeInTheDocument();
        expect(within(table).getByText('Xét nghiệm')).toBeInTheDocument();
        expect(within(table).getByText('Đã thu (PT20261130-HD1)')).toBeInTheDocument();
        expect(within(table).getByText('TỔNG CỘNG CẢ LƯỢT KHÁM')).toBeInTheDocument();
        expect(screen.getByTestId('bill-current-amount')).toHaveTextContent('210.000');
    });
});
