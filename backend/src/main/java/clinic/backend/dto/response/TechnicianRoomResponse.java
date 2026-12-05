package clinic.backend.dto.response;

import java.util.UUID;

// UC-63, UC-64: response phong CLS cua KTV (BR-19)
public record TechnicianRoomResponse(
        UUID id,
        String code,
        String name,
        String location,
        String activeTech,
        boolean isAssigned,
        boolean hasOwnWork
) {
    // UC-63, UC-64: khoi tao phong CLS cua KTV (BR-19)
    public TechnicianRoomResponse(UUID id, String code, String name, String location, String activeTech) {
        this(id, code, name, location, activeTech, false);
    }

    // UC-63, UC-64: khoi tao phong CLS cua KTV (BR-19)
    public TechnicianRoomResponse(UUID id, String code, String name, String location, String activeTech,
                                  boolean isAssigned) {
        this(id, code, name, location, activeTech, isAssigned, false);
    }
}

