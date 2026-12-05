package clinic.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

// Nhieu UC: khoi dong ung dung
@SpringBootApplication
@ConfigurationPropertiesScan
public class ClinicManagementApplication {

    // Nhieu UC: khoi dong ung dung
    public static void main(String[] args) {
        SpringApplication.run(ClinicManagementApplication.class, args);
    }
}
