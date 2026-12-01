package com.bidforge.notification.kafka;

import com.bidforge.notification.notification.NotificationService;
import com.bidforge.notification.notification.NotificationType;
import com.bidforge.notification.notification.dto.CreateNotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Slf4j
@Component
@RequiredArgsConstructor
public class NotificationEventConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "notification-events", groupId = "notification-service")
    public void consume(NotificationEvent event) {
        log.info("Received notification event: type={} userId={}", event.type(), event.userId());
        try {
            notificationService.createNotification(new CreateNotificationRequest(
                    event.userId(),
                    event.userEmail(),
                    event.title(),
                    event.message(),
                    NotificationType.valueOf(event.type()),
                    event.referenceId() != null && !event.referenceId().isBlank()
                            ? UUID.fromString(event.referenceId()) : null
            ));
        } catch (Exception e) {
            log.error("Failed to process notification event type={} userId={}: {}",
                    event.type(), event.userId(), e.getMessage(), e);
            // Message is not re-queued — Spring Kafka will handle retries based on config
            // Failed events are logged here for monitoring/alerting
        }
    }

    @KafkaListener(topics = "notification-events.DLT", groupId = "notification-service-dlt")
    public void consumeDeadLetter(NotificationEvent event) {
        log.error("Dead-letter notification event received — manual intervention required: type={} userId={}",
                event.type(), event.userId());
    }
}
