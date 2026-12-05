package clinic.backend.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.ImagingResultImage;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-52, UC-67, UC-68: truy van anh ket qua (BR-105)
public interface ImagingResultImageRepository extends JpaRepository<ImagingResultImage, UUID> {

    // UC-67, UC-68: lay anh ket qua theo phieu ket qua (BR-105)
    /** UC-67: the images of one result in their printed order. */
    List<ImagingResultImage> findByImagingResultIdOrderByDisplayOrderAsc(UUID imagingResultId);

    // UC-67: lay anh ket qua theo ma, phieu ket qua (BR-105)
    Optional<ImagingResultImage> findByIdAndImagingResultId(UUID id, UUID imagingResultId);

    // UC-52: lay anh ket qua theo phieu ket qua (BR-105)
    /** UC-52: the images of several results in one query, in their printed order. */
    List<ImagingResultImage> findByImagingResultIdInOrderByDisplayOrderAsc(Collection<UUID> imagingResultIds);
}
