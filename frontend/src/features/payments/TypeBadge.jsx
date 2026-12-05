export function TypeBadge({ type, grouped = false }) {
    // luot BHYT thu 1 lan cuoi cung: phi kham + cac phieu CLS thu chung
    if (grouped) {
        return (
            <span className="inline-flex items-center rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
                Thu chung cả lượt BHYT
            </span>
        );
    }
    if (type === 'EXAMINATION_FEE') {
        return (
            <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-200">
                Lần 1: Phí khám
            </span>
        );
    }
    return (
        <span className="inline-flex items-center rounded-md bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 ring-1 ring-inset ring-purple-200">
            Lần 2: Cận lâm sàng (CLS)
        </span>
    );
}
