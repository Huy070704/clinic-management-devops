package clinic.backend.repository;

import java.util.List;
import java.util.UUID;

import clinic.backend.entity.MedicineCatalog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;

// UC-82, UC-83: truy van thuoc (BR-79)
public interface MedicineCatalogRepository
        extends JpaRepository<MedicineCatalog, UUID>, JpaSpecificationExecutor<MedicineCatalog> {

    // UC-82: da co thuoc theo ma thuoc (BR-79)
    boolean existsByMathuocvattuBv(String code);

    // UC-82: da co thuoc theo so dang ky (BR-79)
    boolean existsBySoDangKy(String soDangKy);

    // UC-83: da co thuoc theo so dang ky (tru ban ghi dang sua) (BR-79)
    boolean existsBySoDangKyAndIdNot(String soDangKy, UUID id);

    // UC-82: cac don vi tinh dang dung (BR-79)
    /** Units in use, offered by the unit filter of UC-81 (I1-D46). */
    @Query("select distinct medicine.donvitinh from MedicineCatalog medicine order by medicine.donvitinh")
    List<String> findDistinctUnits();
}
