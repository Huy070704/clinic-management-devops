package clinic.backend.dto.request;

import java.util.UUID;
import clinic.backend.enums.ActivationStatus;
import clinic.backend.enums.RoomType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

// UC-17, UC-18: request tao / sua phong (BR-71 -> BR-74)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomRequest {

    // UC-17, UC-18: ma phong (BR-71)
    @Size(min = 2, max = 20, message = "Mã phòng phải từ 2 đến 20 ký tự")
    @Pattern(regexp = "^[A-Z0-9-]+$", message = "Mã phòng chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)")
    private String roomCode;

    // UC-17, UC-18: ma phong (BR-71)
    @Size(min = 2, max = 20, message = "Mã phòng phải từ 2 đến 20 ký tự")
    @Pattern(regexp = "^[A-Z0-9-]+$", message = "Mã phòng chỉ bao gồm chữ in hoa, chữ số hoặc gạch ngang (-)")
    private String maphongkham;

    // UC-17, UC-18: ten phong (BR-72)
    @Size(min = 2, max = 100, message = "Tên phòng phải từ 2 đến 100 ký tự")
    private String roomName;

    // UC-17, UC-18: ten phong (BR-72)
    @Size(min = 2, max = 100, message = "Tên phòng phải từ 2 đến 100 ký tự")
    private String phongkham;

    // UC-17, UC-18: khoa (BR-115)
    @NotNull(message = "Khoa trực thuộc không được để trống")
    private UUID departmentId;

    // UC-17, UC-18: nhom dich vu (BR-06, BR-74)
    private UUID serviceGroupId;

    // UC-17, UC-18: vi tri phong (BR-73)
    @Size(min = 2, max = 255, message = "Vị trí buồng phải từ 2 đến 255 ký tự")
    private String location;

    // UC-17, UC-18: loai phong (BR-115)
    @NotNull(message = "Loại phòng không được để trống")
    private RoomType type;

    // UC-17, UC-18: nguoi phu trach
    private String headPerson;

    // UC-17, UC-18: trang thai (BR-07)
    @Builder.Default
    private ActivationStatus status = ActivationStatus.ACTIVE;

    // UC-17, UC-18: phien ban, chong ghi de (BR-119)
    private Long version;

    // UC-17: ma phong (BR-71)
    public String getRoomCode() {
        if (roomCode != null && !roomCode.isBlank()) {
            return roomCode;
        }
        return maphongkham;
    }

    // UC-17: ma phong (BR-71)
    public String getMaphongkham() {
        return getRoomCode();
    }

    // UC-17, UC-18: ten phong (BR-72)
    public String getRoomName() {
        if (roomName != null && !roomName.isBlank()) {
            return roomName;
        }
        return phongkham;
    }

    // UC-17, UC-18: ten phong (BR-72)
    public String getPhongkham() {
        return getRoomName();
    }
}
