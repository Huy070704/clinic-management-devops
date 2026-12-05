package clinic.backend.service;

import clinic.backend.dto.response.RoomResponse;
import java.util.List;

// UC-40: phong kham co the dang ky (BR-96)
public interface RoomService {

    // UC-40 buoc 8: phong kham hoat dong co bac si trong ca (BR-07, BR-55, BR-96)
    List<RoomResponse> getActiveExaminationRooms();
}
