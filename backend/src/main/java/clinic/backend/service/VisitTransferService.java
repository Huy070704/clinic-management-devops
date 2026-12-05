package clinic.backend.service;

import java.util.List;
import java.util.UUID;

import clinic.backend.dto.request.TransferVisitRequest;
import clinic.backend.dto.response.TransferRoomOptionResponse;
import clinic.backend.dto.response.VisitTransferResponse;
import clinic.backend.security.user.StaffPrincipal;

// UC-48: chuyen benh nhan sang phong khac (BR-18, BR-24)
/** UC-48 Transfer Patient to Another Room. */
public interface VisitTransferService {

    // UC-48 buoc 3-5: phong co the chuyen den (BR-24, BR-55, BR-96)
    /** Rooms that can receive the visit now: other active examination rooms with a Doctor on duty (BR-96). */
    List<TransferRoomOptionResponse> getTransferRooms(StaffPrincipal principal, UUID visitId);

    // UC-48 buoc 8-11: chuyen phong, cap so moi (BR-18, BR-24, BR-97)
    /** Moves the called-in visit to another room with that room's next queue number (V11, BR-24). */
    VisitTransferResponse transfer(StaffPrincipal principal, UUID visitId, TransferVisitRequest request);
}
