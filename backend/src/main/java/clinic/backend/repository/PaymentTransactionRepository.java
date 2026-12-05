
package clinic.backend.repository;

import java.util.Optional;
import java.util.UUID;

import clinic.backend.entity.PaymentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

// UC-71: truy van giao dich PayOS
public interface PaymentTransactionRepository
        extends JpaRepository<PaymentTransaction, UUID> {

    // Nhieu UC: lay giao dich PayOS theo ma PayOS
    Optional<PaymentTransaction> findByProviderOrderCode(
            Long providerOrderCode
    );
}
