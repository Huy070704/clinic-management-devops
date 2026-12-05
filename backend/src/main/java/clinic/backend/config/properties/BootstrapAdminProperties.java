package clinic.backend.config.properties;

import org.springframework.boot.context.properties.ConfigurationProperties;

// BR-112: cau hinh Admin dau tien
/**
 * First-Admin bootstrap settings. Both username and password must be set for bootstrap to run.
 */
@ConfigurationProperties(prefix = "clinic.bootstrap-admin")
public record BootstrapAdminProperties(String username, String password, String fullName) {

    // BR-112: da cau hinh Admin dau tien chua
    public boolean isConfigured() {
        return username != null && !username.isBlank() && password != null && !password.isEmpty();
    }

    // BR-03: khong in mat khau ra log
    @Override
    public String toString() {
        return "BootstrapAdminProperties[username=" + username + ", password=redacted]";
    }
}
