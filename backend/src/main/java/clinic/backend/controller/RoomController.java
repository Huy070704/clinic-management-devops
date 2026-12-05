package clinic.backend.controller;

import clinic.backend.dto.response.RoomResponse;
import clinic.backend.service.RoomService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// UC-40: API phong kham de dang ky (BR-96)
@RestController
@RequestMapping("/api/v1/rooms")
public class RoomController {

    @Autowired
    private RoomService roomService;

    // UC-40 buoc 8: phong kham hoat dong co bac si trong ca (BR-07, BR-55, BR-96)
    @GetMapping("/active-examination")
    public List<RoomResponse> getActiveExaminationRooms() {
        return roomService.getActiveExaminationRooms();
    }
}
