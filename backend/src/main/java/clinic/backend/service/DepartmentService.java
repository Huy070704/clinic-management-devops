package clinic.backend.service;

import java.util.List;
import java.util.UUID;
import clinic.backend.dto.request.DepartmentRequest;
import clinic.backend.dto.request.RoomRequest;
import clinic.backend.dto.response.DepartmentRoomItemResponse;
import clinic.backend.dto.response.DepartmentStatsResponse;

// UC-12 -> UC-14, UC-16 -> UC-19: quan ly khoa va phong (BR-06, BR-07, BR-67 -> BR-74, BR-114, BR-115)
public interface DepartmentService {

    // UC-12 buoc 2-3, UC-16 buoc 1-2: danh sach khoa va phong (BR-02)
    List<DepartmentRoomItemResponse> getAllItems();

    // UC-12 buoc 2, UC-16: cac the so lieu khoa / phong
    DepartmentStatsResponse getStats();

    // UC-17 buoc 2: danh sach khoa de chon
    List<DepartmentRoomItemResponse> getDepartmentOptions();

    // UC-12 (AF-04): them khoa (BR-67 -> BR-70)
    DepartmentRoomItemResponse createDepartment(DepartmentRequest request);

    // UC-14 buoc 4-6: sua khoa (BR-07, BR-68, BR-70, BR-114, BR-119)
    DepartmentRoomItemResponse updateDepartment(UUID id, DepartmentRequest request);

    // UC-14 (AF-02, AF-03): khoa / mo khoa khoa (BR-07)
    DepartmentRoomItemResponse toggleDepartmentStatus(UUID id);

    // UC-17 buoc 7-8: tao phong (BR-06, BR-71 -> BR-74)
    DepartmentRoomItemResponse createRoom(RoomRequest request);

    // UC-18 buoc 5-7: sua phong (BR-07, BR-72, BR-73, BR-115, BR-119)
    DepartmentRoomItemResponse updateRoom(UUID id, RoomRequest request);

    // UC-18 (AF-02, AF-03), UC-19: ngung / kich hoat phong (BR-07)
    DepartmentRoomItemResponse toggleRoomStatus(UUID id);
}
