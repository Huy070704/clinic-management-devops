package clinic.backend.config;

import java.security.SecureRandom;
import java.time.ZoneId;
import java.time.Clock;

import clinic.backend.utils.UuidV7Generator;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

// Nhieu UC: cau hinh chung
@Configuration(proxyBeanMethods = false)
@EnableScheduling
public class ApplicationConfig {

    // Nhieu UC: dong ho he thong
    @Bean
    Clock clock() {
        return Clock.system(ZoneId.of("Asia/Ho_Chi_Minh"));
    }

    // UC-01, UC-11: bo sinh so ngau nhien an toan (BR-03)
    @Bean
    SecureRandom secureRandom() {
        return new SecureRandom();
    }

    // Nhieu UC: bo sinh khoa UUID
    @Bean
    UuidV7Generator uuidV7Generator(Clock clock, SecureRandom secureRandom) {
        return new UuidV7Generator(clock, secureRandom);
    }
}
