package clinic.backend.enums;

// UC-40 buoc 4: ly do uu tien (BR-14, BR-94)
/**
 * Why a visit is a priority case (BR-14): the legal priority groups that fit this clinic, which takes no
 * emergency cases. ELDERLY and FRAIL_DISABLED are legacy values kept for visits recorded before V46.
 */
public enum PriorityReason {
    CHILD_UNDER_6("Trẻ em dưới 06 tuổi"),
    PREGNANT("Phụ nữ có thai"),
    EXTREME_DISABILITY("Người khuyết tật đặc biệt nặng"),
    SEVERE_DISABILITY("Người khuyết tật nặng"),
    AGED_75_PLUS("Người từ đủ 75 tuổi trở lên"),
    MERITORIOUS("Người có công với cách mạng"),
    ELDERLY("Người cao tuổi", true),
    FRAIL_DISABLED("Người suy kiệt / khuyết tật", true);

    private final String label;
    private final boolean legacy;

    // UC-40 buoc 4: ly do uu tien (BR-14, BR-94)
    PriorityReason(String label) {
        this(label, false);
    }

    // UC-40: khai bao 1 ly do uu tien
    PriorityReason(String label, boolean legacy) {
        this.label = label;
        this.legacy = legacy;
    }

    // UC-40, UC-41: nhan ly do uu tien (BR-14)
    /** Vietnamese label printed on tickets and lists. */
    public String label() {
        return label;
    }

    // UC-40: ly do cu, khong chon moi (BR-14)
    /** A legacy reason can still be read but is no longer chosen for a new visit. */
    public boolean isLegacy() {
        return legacy;
    }
}
