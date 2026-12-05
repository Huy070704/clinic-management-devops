
package clinic.backend.dto.request;

import clinic.backend.enums.VisitDoituongbnLoai;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

import java.util.UUID;

// UC-40: request dang ky luot kham (BR-94 -> BR-96)
public record CreateVisitRequest(

        // UC-40: benh nhan (BR-17)
        @NotNull(message = "Vui lòng chọn bệnh nhân")
        UUID patientId,

        // UC-40: phong kham (BR-96)
        @NotNull(message = "Vui lòng chọn phòng khám")
        UUID roomId,

        // UC-40: luot BHYT hay dich vu (BR-11, BR-94)
        @NotNull(message = "Vui lòng chọn đối tượng bệnh nhân")
        VisitDoituongbnLoai doituongbnLoai,

        // UC-40: ma the BHYT (BR-50)
        @Size(max = 15, message = "Mã BHYT hoặc mã BHXH không được vượt quá 15 ký tự")
        @Pattern(regexp = "^(?:[0-9]{10}|[A-Z]{2}[0-9]{13})$", message = "Mã BHYT hoặc mã BHXH không đúng định dạng")
        String mabhyt,

        // UC-40: ly do kham (BR-95)
        @NotBlank(message = "Vui lòng nhập lý do vào viện")
        String lydovaovien,

        // UC-40: ly do tiep nhan
        @Size(max = 255, message = "Lý do tiếp nhận không được vượt quá 255 ký tự")
        String lydotiepnhan,

        // UC-40: noi gioi thieu (BR-94)
        @Size(max = 200, message = "Nơi giới thiệu không được vượt quá 200 ký tự")
        String noigioithieuLoai,

        // UC-40: chan doan noi gioi thieu (BR-129)
        /** BR-129: required (2–1.000 characters) when noigioithieuLoai is CO_SO_Y_TE; ignored otherwise. */
        @Size(max = 1000, message = "Chẩn đoán của nơi giới thiệu không được vượt quá 1.000 ký tự")
        String chandoancuanoigioithieu,

        // UC-40: uu tien (BR-14)
        Boolean isPriority,

        // UC-40: ly do uu tien (BR-14, BR-94)
        String priorityReason,

        // UC-40: lich hen tai kham (BR-34, BR-124)
        UUID followUpAppointmentId,

        // UC-40: phien ban, chong ghi de (BR-119)
        Long followUpAppointmentVersion
) {
}
