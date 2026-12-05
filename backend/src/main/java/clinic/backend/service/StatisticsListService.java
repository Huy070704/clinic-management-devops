package clinic.backend.service;

import java.time.LocalDate;

import clinic.backend.dto.response.DepartmentStatisticsOverviewResponse;
import clinic.backend.dto.response.DepartmentStatisticsResponse.DepartmentRow;
import clinic.backend.dto.response.DiagnosisStatisticsOverviewResponse;
import clinic.backend.dto.response.DiagnosisStatisticsResponse.CategoryRow;
import clinic.backend.dto.response.DiagnosisStatisticsResponse.DiagnosisRow;
import clinic.backend.dto.response.DiagnosisStatisticsResponse.SecondaryRow;
import clinic.backend.dto.response.DoctorStatisticsOverviewResponse;
import clinic.backend.dto.response.DoctorStatisticsResponse.DoctorRow;
import clinic.backend.dto.response.PageResponse;
import clinic.backend.dto.response.ParaclinicalStatisticsOverviewResponse;
import clinic.backend.dto.response.ParaclinicalStatisticsResponse.ServiceCount;
import clinic.backend.dto.response.RevenueStatisticsResponse.PeriodAmounts;
import clinic.backend.dto.response.VisitStatisticsResponse.VisitPeriod;
import clinic.backend.enums.DepartmentType;
import clinic.backend.enums.StatisticsGroupBy;

// UC-27 -> UC-32: bang chi tiet thong ke, tim kiem va phan trang o server (BR-111)
/**
 * Statistics pages (UC-27 to UC-32) as the browser shows them: a summary for the cards and charts, and the tables
 * filtered and cut into pages on the server, so the browser only receives the rows on screen. Page numbers start at 0;
 * the size defaults to 20.
 */
public interface StatisticsListService {

    // UC-27: bang luot kham theo ngay / thang, phan trang
    PageResponse<VisitPeriod> getVisitRows(
            LocalDate from, LocalDate to, StatisticsGroupBy groupBy, Integer page, Integer size);

    // UC-31: bang doanh thu theo ngay / thang, phan trang
    PageResponse<PeriodAmounts> getRevenueRows(
            LocalDate from, LocalDate to, StatisticsGroupBy groupBy, Integer page, Integer size);

    // UC-28: so lieu tong va 10 bac si kham nhieu nhat
    DoctorStatisticsOverviewResponse getDoctorOverview(LocalDate from, LocalDate to);

    // UC-28: bang bac si, tim theo ten, phan trang
    PageResponse<DoctorRow> getDoctorRows(LocalDate from, LocalDate to, String search, Integer page, Integer size);

    // UC-29: so lieu tong va bieu do cac khoa
    DepartmentStatisticsOverviewResponse getDepartmentOverview(LocalDate from, LocalDate to);

    // UC-29: bang khoa va phong, loc theo loai khoa, phan trang
    PageResponse<DepartmentRow> getDepartmentRows(
            LocalDate from, LocalDate to, DepartmentType type, Integer page, Integer size);

    // UC-30: so lieu tong theo loai, nhom va 10 phong lam nhieu nhat
    ParaclinicalStatisticsOverviewResponse getParaclinicalOverview(LocalDate from, LocalDate to);

    // UC-30: bang dich vu CLS, tim theo ten / ma, phan trang
    PageResponse<ServiceCount> getParaclinicalServiceRows(
            LocalDate from, LocalDate to, String search, Integer page, Integer size);

    // UC-32: so lieu tong va 10 benh chinh thuong gap
    DiagnosisStatisticsOverviewResponse getDiagnosisOverview(LocalDate from, LocalDate to, Integer limit);

    // UC-32: bang benh chinh (top N), phan trang
    PageResponse<DiagnosisRow> getMainDiagnosisRows(
            LocalDate from, LocalDate to, Integer limit, Integer page, Integer size);

    // UC-32: bang nhom benh (3 ky tu dau ma ICD-10), phan trang
    PageResponse<CategoryRow> getDiagnosisCategoryRows(
            LocalDate from, LocalDate to, Integer limit, Integer page, Integer size);

    // UC-32: bang benh kem theo, phan trang
    PageResponse<SecondaryRow> getSecondaryDiagnosisRows(
            LocalDate from, LocalDate to, Integer limit, Integer page, Integer size);
}
