package clinic.backend.repository;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.Payment;
import clinic.backend.enums.PaymentMethod;
import clinic.backend.enums.PaymentStatus;
import clinic.backend.enums.PaymentType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// UC-40, UC-49, UC-69 -> UC-73: truy van khoan thu (BR-37)
public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    // UC-43: lay khoan thu theo luot kham, loai, da thu (BR-18)
    List<Payment> findAllByVisitIdInAndTypeAndPaidAtIsNotNull(
            Collection<UUID> visitIds, PaymentType type);

    // UC-36, UC-41: lay khoan thu theo luot kham, loai (BR-37)
    Optional<Payment> findByVisitIdAndType(
            UUID visitId,
            PaymentType type
    );

    // UC-69: lay khoan thu theo trang thai, loai (BR-37)
    Page<Payment> findByStatusAndType(
            PaymentStatus status,
            PaymentType type,
            Pageable pageable
    );

    // BR-37: lay khoan thu theo trang thai
    Page<Payment> findByStatus(
            PaymentStatus status,
            Pageable pageable
    );

    // BR-37: lay khoan thu theo loai
    Page<Payment> findByType(
            PaymentType type,
            Pageable pageable
    );

    // UC-69, UC-70: tim phieu theo trang thai, loai, ngay tao
    // tu khoa khop 1 phan: ma phieu, so bien lai, ma luot kham, ma BN, ho ten (khong dau)
    @Query("""
            select p from Payment p
            join Visit v on v.id = p.visitId
            join Patient patient on patient.id = v.patientId
            where p.status in :statuses
              and (:type is null or p.type = :type)
              and p.createdAt >= :fromTime and p.createdAt < :toTime
              and (
                    cast(:search as String) is null
                    or lower(p.paymentCode) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(p.receiptNumber, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(v.sovaovien, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(patient.mabenhnhan) like lower(concat('%', cast(:search as String), '%'))
                    or lower(function('unaccent', patient.hoten))
                        like lower(function('unaccent', concat('%', cast(:search as String), '%')))
                  )
              and (
                    :type is not null
                    or cast(:search as String) is not null
                    or p.status <> clinic.backend.enums.PaymentStatus.PENDING
                    or v.doituongbnLoai <> clinic.backend.enums.VisitDoituongbnLoai.BHYT
                    or not exists (
                        select o.id from Payment o
                        where o.visitId = p.visitId
                          and o.status = clinic.backend.enums.PaymentStatus.PENDING
                          and (o.createdAt < p.createdAt
                               or (o.createdAt = p.createdAt and o.paymentCode < p.paymentCode))
                    )
                  )
            """)
    // luot BHYT thu 1 lan cuoi cung: danh sach chung (khong loc loai, khong tim kiem) chi hien 1 dong cho cac phieu
    // con cho thu cua 1 luot BHYT - phieu tao som nhat; cac phieu kia gop vao dong do (PaymentResponse.collectGroup)
    Page<Payment> search(
            @Param("statuses") Collection<PaymentStatus> statuses,
            @Param("type") PaymentType type,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime,
            @Param("search") String search,
            Pageable pageable
    );

    // UC-73: phieu da thu / da huy theo ngay thu hoac ngay huy, tu khoa giong UC-70
    @Query("""
            select p from Payment p
            join Visit v on v.id = p.visitId
            join Patient patient on patient.id = v.patientId
            where p.status in :statuses
              and (:type is null or p.type = :type)
              and (:method is null or p.paymentMethod = :method)
              and (:cashierId is null or p.cashierAccountId = :cashierId)
              and coalesce(p.paidAt, p.cancelledAt) >= :fromTime
              and coalesce(p.paidAt, p.cancelledAt) < :toTime
              and (
                    cast(:search as String) is null
                    or lower(p.paymentCode) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(p.receiptNumber, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(v.sovaovien, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(patient.mabenhnhan) like lower(concat('%', cast(:search as String), '%'))
                    or lower(function('unaccent', patient.hoten))
                        like lower(function('unaccent', concat('%', cast(:search as String), '%')))
                  )
            """)
    Page<Payment> history(
            @Param("statuses") Collection<PaymentStatus> statuses,
            @Param("type") PaymentType type,
            @Param("method") PaymentMethod method,
            @Param("cashierId") UUID cashierId,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime,
            @Param("search") String search,
            Pageable pageable
    );

    // UC-73: tong tien benh nhan tra theo tung phuong thuc (chi phieu da thu)
    @Query("""
            select p.paymentMethod as method, sum(p.patientTotalAmount) as total, count(p) as count
            from Payment p
            join Visit v on v.id = p.visitId
            join Patient patient on patient.id = v.patientId
            where p.status = clinic.backend.enums.PaymentStatus.PAID
              and (:type is null or p.type = :type)
              and (:method is null or p.paymentMethod = :method)
              and (:cashierId is null or p.cashierAccountId = :cashierId)
              and p.paidAt >= :fromTime and p.paidAt < :toTime
              and (
                    cast(:search as String) is null
                    or lower(p.paymentCode) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(p.receiptNumber, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(coalesce(v.sovaovien, '')) like lower(concat('%', cast(:search as String), '%'))
                    or lower(patient.mabenhnhan) like lower(concat('%', cast(:search as String), '%'))
                    or lower(function('unaccent', patient.hoten))
                        like lower(function('unaccent', concat('%', cast(:search as String), '%')))
                  )
            group by p.paymentMethod
            """)
    List<MethodTotal> historyTotals(
            @Param("type") PaymentType type,
            @Param("method") PaymentMethod method,
            @Param("cashierId") UUID cashierId,
            @Param("fromTime") Instant fromTime,
            @Param("toTime") Instant toTime,
            @Param("search") String search
    );

    // UC-73: du lieu truy van - tong theo hinh thuc thanh toan (BR-109)
    interface MethodTotal {
        PaymentMethod getMethod();

        BigDecimal getTotal();

        Long getCount();
    }

    // UC-49, UC-58, UC-71, UC-72, UC-76: lay khoan thu theo luot kham (BR-37)
    List<Payment> findByVisitId(UUID visitId);

    // UC-69: lay khoan thu theo luot kham, trang thai (BR-15)
    // phieu cho thu cua nhieu luot (gop phieu luot BHYT tren 1 trang danh sach)
    List<Payment> findByVisitIdInAndStatus(Collection<UUID> visitIds, PaymentStatus status);

    // UC-71: lay khoan thu theo ma PayOS (BR-37)
    Optional<Payment> findByPayosOrderCode(Long payosOrderCode);

    // UC-71: da co khoan thu theo ma PayOS (BR-37)
    boolean existsByPayosOrderCode(Long payosOrderCode);

    // UC-71: khoa dong de sua (BR-37)
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Payment p WHERE p.id = :paymentId")
    Optional<Payment> findByIdForUpdate(
            @Param("paymentId") UUID paymentId
    );
}
