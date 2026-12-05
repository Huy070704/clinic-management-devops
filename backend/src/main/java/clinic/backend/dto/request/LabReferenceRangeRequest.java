package clinic.backend.dto.request;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import clinic.backend.enums.LabReferenceType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

// UC-93: request khoang tham chieu (BR-136)
public record LabReferenceRangeRequest(
        // UC-93: dang khoang (BR-136)
        @NotNull LabReferenceType referenceType,
        // UC-93: can duoi (BR-136)
        BigDecimal lowerBound,
        // UC-93: can tren (BR-136)
        BigDecimal upperBound,
        // UC-93: co tinh can duoi (BR-136)
        Boolean lowerInclusive,
        // UC-93: co tinh can tren (BR-136)
        Boolean upperInclusive,
        // UC-93: gia tri binh thuong (BR-136)
        List<@NotBlank @Size(max = 100) String> normalValues,
        // UC-93: mo ta bang chu (BR-136)
        @Size(max = 255) String referenceText,
        // UC-93: gioi tinh ap dung (BR-136)
        @Min(1) @Max(3) Short sex,
        // UC-93: tuoi tu, theo ngay (BR-136)
        @PositiveOrZero Integer ageMinDays,
        // UC-93: tuoi den, theo ngay (BR-136)
        @PositiveOrZero Integer ageMaxDays,
        // UC-93: ngay bat dau hieu luc (BR-136)
        @NotNull LocalDate effectiveFrom,
        // UC-93: ngay ket thuc hieu luc (BR-136)
        LocalDate effectiveTo,
        // UC-93: nguon tham chieu (BR-136)
        @NotBlank @Size(max = 255) String source,
        // UC-93: con dung
        boolean active,
        // UC-93: phien ban, chong ghi de (BR-119)
        Long version) {
}
