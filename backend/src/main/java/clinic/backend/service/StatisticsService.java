package clinic.backend.service;

import java.time.LocalDate;

import clinic.backend.dto.response.DashboardStatisticsResponse;
import clinic.backend.dto.response.DepartmentStatisticsResponse;
import clinic.backend.dto.response.DiagnosisStatisticsResponse;
import clinic.backend.dto.response.DoctorStatisticsResponse;
import clinic.backend.dto.response.ParaclinicalStatisticsResponse;
import clinic.backend.dto.response.RevenueStatisticsResponse;
import clinic.backend.dto.response.VisitStatisticsResponse;
import clinic.backend.enums.StatisticsGroupBy;

// UC-26 -> UC-32: so lieu thong ke cua Admin theo khoang ngay (BR-02, BR-111)
/** Admin statistics: UC-26 dashboard, UC-27 visit statistics, UC-28 doctor statistics, UC-29 department and room statistics, UC-30 paraclinical service statistics, UC-31 revenue statistics, UC-32 diagnosis statistics. */
public interface StatisticsService {

    // UC-26: bang thong ke tong quan (luot kham, doanh thu da thu, CLS) trong khoang ngay (BR-111)
    /**
     * Overview for {@code [from, to]}, both inclusive. A missing {@code from} means the first day of
     * the current month; a missing {@code to} means today.
     */
    DashboardStatisticsResponse getDashboard(LocalDate from, LocalDate to);

    // UC-27: luot kham theo ngay / thang, ket qua, doi tuong (BR-111)
    /**
     * UC-27 View Patient Visit Statistics for {@code [from, to]}, bucketed by day or month (default day).
     * Missing dates default as in {@link #getDashboard}.
     */
    VisitStatisticsResponse getVisitStatistics(LocalDate from, LocalDate to, StatisticsGroupBy groupBy);

    // UC-28: so luot kham va so benh nhan cua tung bac si (BR-111)
    /** UC-28 View Doctor Statistics for {@code [from, to]}; missing dates default as in {@link #getDashboard}. */
    DoctorStatisticsResponse getDoctorStatistics(LocalDate from, LocalDate to);

    // UC-29: khoi luong cong viec cua tung khoa, tung phong (BR-111)
    /** UC-29 View Department and Room Statistics for {@code [from, to]}; missing dates default as in {@link #getDashboard}. */
    DepartmentStatisticsResponse getDepartmentStatistics(LocalDate from, LocalDate to);

    // UC-30: dich vu CLS da thuc hien theo loai, nhom, phong (BR-111)
    /** UC-30 View Paraclinical Service Statistics for {@code [from, to]}; missing dates default as in {@link #getDashboard}. */
    ParaclinicalStatisticsResponse getParaclinicalStatistics(LocalDate from, LocalDate to);

    // UC-31: doanh thu da thu, tach phan BHYT chi tra va benh nhan tra (BR-27, BR-36, BR-111)
    /**
     * UC-31 View Revenue Statistics for {@code [from, to]}, by day or month (default day); missing dates default as
     * in {@link #getDashboard}.
     */
    RevenueStatisticsResponse getRevenueStatistics(LocalDate from, LocalDate to, StatisticsGroupBy groupBy);

    // UC-32: benh thuong gap theo ma ICD-10 (BR-31, BR-111)
    /**
     * UC-32 View Diagnosis Statistics for {@code [from, to]}: the {@code limit} most common diagnoses (default 10,
     * 1 to 100); missing dates default as in {@link #getDashboard}.
     */
    DiagnosisStatisticsResponse getDiagnosisStatistics(LocalDate from, LocalDate to, Integer limit);
}
