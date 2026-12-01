package com.bidforge.contract.payment;

import com.stripe.Stripe;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Transfer;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.TransferCreateParams;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;

@Slf4j
@Service
public class StripeService {

    @Value("${stripe.secret-key:}")
    private String secretKey;

    @PostConstruct
    public void init() {
        if (secretKey != null && !secretKey.isBlank()) {
            Stripe.apiKey = secretKey;
            log.info("Stripe initialized with secret key");
        } else {
            log.warn("STRIPE_SECRET_KEY not configured — Stripe calls will return mock IDs");
        }
    }

    public String createPaymentIntent(Double amount, String currency) {
        if (secretKey == null || secretKey.isBlank()) {
            String mockId = "mock_" + UUID.randomUUID();
            log.info("Mock PaymentIntent created: {}", mockId);
            return mockId;
        }
        try {
            long amountInCents = Math.round(amount * 100);
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(amountInCents)
                    .setCurrency(currency)
                    .build();
            PaymentIntent intent = PaymentIntent.create(params);
            log.info("Stripe PaymentIntent created: id={} amount={}", intent.getId(), amountInCents);
            return intent.getId();
        } catch (Exception e) {
            log.error("Failed to create Stripe PaymentIntent: {}", e.getMessage());
            throw new RuntimeException("Stripe payment creation failed: " + e.getMessage());
        }
    }

    public Map<String, Object> createPaymentIntentWithSecret(Double amount, String currency) {
        if (secretKey == null || secretKey.isBlank()) {
            String mockId = "mock_pi_" + UUID.randomUUID();
            log.info("Mock PaymentIntent created: {}", mockId);
            return Map.of("intentId", mockId, "clientSecret", mockId + "_secret", "amount", amount);
        }
        try {
            long amountInCents = Math.round(amount * 100);
            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                    .setAmount(amountInCents)
                    .setCurrency(currency)
                    .build();
            PaymentIntent intent = PaymentIntent.create(params);
            log.info("Stripe PaymentIntent created: id={}", intent.getId());
            return Map.of("intentId", intent.getId(), "clientSecret", intent.getClientSecret(), "amount", amount);
        } catch (Exception e) {
            log.error("Failed to create Stripe PaymentIntent: {}", e.getMessage());
            throw new RuntimeException("Stripe payment creation failed: " + e.getMessage());
        }
    }

    public void releasePayment(String paymentIntentId, String freelancerStripeAccountId, Double amount) {
        if (secretKey == null || secretKey.isBlank()) {
            log.info("Mock payment released: {}", paymentIntentId);
            return;
        }
        if (freelancerStripeAccountId == null || freelancerStripeAccountId.isBlank()) {
            log.warn("Freelancer has no Stripe Connect account; marking payment as released without transfer for PaymentIntent {}", paymentIntentId);
            return;
        }
        try {
            PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
            String chargeId = intent.getLatestCharge();
            TransferCreateParams.Builder paramsBuilder = TransferCreateParams.builder()
                    .setAmount(Math.round(amount * 100))
                    .setCurrency("usd")
                    .setDestination(freelancerStripeAccountId);
            if (chargeId != null) {
                paramsBuilder.setSourceTransaction(chargeId);
            }
            Transfer transfer = Transfer.create(paramsBuilder.build());
            log.info("Stripe Transfer created: id={} destination={}", transfer.getId(), freelancerStripeAccountId);
        } catch (Exception e) {
            log.error("Failed to create Stripe Transfer for PaymentIntent {}: {}", paymentIntentId, e.getMessage());
            throw new RuntimeException("Stripe transfer failed: " + e.getMessage());
        }
    }
}
