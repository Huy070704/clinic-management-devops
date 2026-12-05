package clinic.backend.dto.request;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// UC-49: request chi dinh CLS (BR-25, BR-101)
/**
 * UC-49: the services to order, each with the paraclinical room the Doctor chose for it (I1-D47).
 */
public record CreateParaclinicalOrderRequest(
        // UC-49: luot kham
        @NotNull(message = "Lượt khám không được để trống")
        UUID visitId,
        // UC-49: chan doan ban dau (BR-100)
        @Size(max = 500, message = "Chẩn đoán sơ bộ không quá 500 ký tự")
        String chandoansobo,
        // UC-49: muc do chi dinh
        String mucdochidinh,
        // UC-49: cac dich vu, it nhat 1, khong trung (BR-101)
        @NotEmpty(message = "Danh sách dịch vụ chỉ định không được để trống")
        List<@Valid @NotNull Item> items
) {

    // UC-49: 1 dich vu duoc chi dinh (BR-101)
    /**
     * One ordered service. {@code roomId} is the chosen performing room; when it is empty the least busy Active room
     * of the service's group is used (BR-50-01 default).
     */
    public record Item(
            @NotNull(message = "Dịch vụ không được để trống")
            UUID serviceId,
            UUID roomId,
            // sang loc truoc chup MRI (in tren phieu MRI): bat buoc voi dich vu MRI, dich vu khac phai de trong
            Boolean hasMetalImplant,
            // ket qua XN, CDHA da co: khong bat buoc, khong gioi han ky tu (cot prior_results la TEXT)
            String priorResults
    ) {
        // UC-49: 1 dich vu khong kem sang loc MRI (BR-101)
        /** Request line without the MRI screening (every non-MRI service). */
        public Item(UUID serviceId, UUID roomId) {
            this(serviceId, roomId, null, null);
        }
    }
}
