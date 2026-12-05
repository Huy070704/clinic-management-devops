package clinic.backend.service;

// UC-67: luu anh ket qua noi soi, sieu am len Cloudinary (BR-105)
/** UC-67: where the images of an imaging or functional result are kept (Cloudinary in the SRS). */
public interface ResultImageStorage {

    // UC-67: da cau hinh Cloudinary chua
    boolean isConfigured();

    // UC-67: thu muc luu anh
    /** The folder new images go to; part of their public id. */
    String folder();

    // UC-67: tai anh len (BR-105)
    /** Stores the image under {@code publicId} and returns its HTTPS address. */
    String upload(String publicId, byte[] content, String contentType);

    // UC-67: xoa anh khi chua gui ket qua (BR-105)
    /** Removes the image; a missing image is not an error. */
    void delete(String publicId);

    // UC-52, UC-67: tai anh ve de xem (BR-105, BR-120)
    /**
     * UC-52 BR-52-06: reads an image this storage returned from {@link #upload}, so the backend can serve it after
     * checking access. Any other address is refused, so a stored value cannot make the server fetch elsewhere.
     */
    byte[] download(String url);
}
