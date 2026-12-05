import { useEffect, useState } from 'react';
import { sameName } from './patientData';
import { SuggestField } from './SuggestField';

/**
 * UC-37, UC-38: Tỉnh/thành phố và Xã/phường gợi ý từ danh mục đơn vị hành chính (BR-46, BR-89).
 * Chọn một tên trong danh sách thì mã tự điền; đổi tỉnh thì xóa xã đã chọn.
 * Không tải được danh mục thì vẫn cho nhập tay (mã để trống).
 */
export function AdministrativeUnitFields({ form, fieldErrors, handleChange, handleBlur, required, unitApi }) {
    const [provinces, setProvinces] = useState([]);
    // xa/phuong cua tinh da tai; doi tinh thi danh sach cu khong con dung
    const [loadedWards, setLoadedWards] = useState({ provinceCode: '', items: [] });
    const [loadFailed, setLoadFailed] = useState(false);
    const provinceCode = form.tinhthanhMa ?? '';
    const wards = provinceCode && loadedWards.provinceCode === provinceCode ? loadedWards.items : [];

    useEffect(() => {
        const controller = new AbortController();
        unitApi.provinces(controller.signal)
            .then(setProvinces)
            .catch(() => { if (!controller.signal.aborted) setLoadFailed(true); });
        return () => controller.abort();
    }, [unitApi]);

    useEffect(() => {
        if (!provinceCode) return undefined;
        const controller = new AbortController();
        unitApi.wards(provinceCode, controller.signal)
            .then((items) => setLoadedWards({ provinceCode, items }))
            .catch(() => { if (!controller.signal.aborted) setLoadFailed(true); });
        return () => controller.abort();
    }, [unitApi, provinceCode]);

    const emit = (name, value) => handleChange({ target: { name, value } });

    const setProvince = (value, match) => {
        const code = match?.code ?? '';
        emit('tinhthanh', match ? match.name : value);
        if (code !== provinceCode) {
            emit('tinhthanhMa', code);
            emit('xaphuong', '');
            emit('xaphuongMa', '');
        }
    };

    const setWard = (value, match) => {
        emit('xaphuong', match ? match.name : value);
        emit('xaphuongMa', match?.code ?? '');
    };

    return (
        <>
            <SuggestField
                label="Tỉnh/thành phố"
                name="tinhthanh"
                form={form}
                errors={fieldErrors}
                required={required}
                placeholder="Gõ hoặc chọn tỉnh/thành phố"
                options={provinces}
                onType={(value) => setProvince(value, provinces.find((item) => sameName(item.name, value)))}
                onPick={(item) => setProvince(item.name, item)}
                onBlur={handleBlur}
                emptyText={loadFailed ? 'Không tải được danh mục' : 'Không có tỉnh/thành phố phù hợp'}
            />

            <SuggestField
                label="Xã/phường"
                name="xaphuong"
                form={form}
                errors={fieldErrors}
                required={required}
                placeholder={provinceCode ? 'Gõ hoặc chọn xã/phường' : 'Chọn tỉnh/thành phố trước'}
                options={wards}
                onType={(value) => setWard(value, wards.find((item) => sameName(item.name, value)))}
                onPick={(item) => setWard(item.name, item)}
                onBlur={handleBlur}
                emptyText={provinceCode ? 'Không có xã/phường phù hợp' : 'Chọn tỉnh/thành phố trước'}
            />

            {loadFailed && (
                <p className="text-xs text-amber-700 md:col-span-2 xl:col-span-3">
                    Không tải được danh mục đơn vị hành chính. Vẫn có thể nhập tay tỉnh/thành phố và xã/phường.
                </p>
            )}
        </>
    );
}
