
package clinic.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import vn.payos.PayOS;

// UC-71: cau hinh PayOS
@Configuration
public class PayOSConfig {

    // UC-71: ket noi PayOS
    @Bean
    public PayOS payOS() {
        return PayOS.fromEnv();
    }
}
