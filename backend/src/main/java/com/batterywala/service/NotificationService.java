package com.batterywala.service;

import com.batterywala.entity.Notification;
import com.batterywala.repository.NotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Service
public class NotificationService {

    private static final Logger log = LoggerFactory.getLogger(NotificationService.class);

    private final NotificationRepository notificationRepository;
    private final JavaMailSender mailSender;
    private final String smtpFrom;
    private final String smtpUsername;
    private final String whatsappApiUrl;
    private final String whatsappApiToken;
    private final String whatsappPhoneNumberId;

    public NotificationService(
            NotificationRepository notificationRepository,
            ObjectProvider<JavaMailSender> mailSenderProvider,
            @Value("${app.mail.from:noreply@batterywala.local}") String smtpFrom,
            @Value("${spring.mail.username:}") String smtpUsername,
            @Value("${app.whatsapp.api-url:}") String whatsappApiUrl,
            @Value("${app.whatsapp.api-token:}") String whatsappApiToken,
            @Value("${app.whatsapp.phone-number-id:}") String whatsappPhoneNumberId) {
        this.notificationRepository = notificationRepository;
        this.mailSender = mailSenderProvider.getIfAvailable();
        this.smtpFrom = smtpFrom;
        this.smtpUsername = smtpUsername;
        this.whatsappApiUrl = whatsappApiUrl;
        this.whatsappApiToken = whatsappApiToken;
        this.whatsappPhoneNumberId = whatsappPhoneNumberId;
    }

    @Async
    public void sendEmail(String to, String subject, String body, String refType, String refId) {
        if (to == null || to.isBlank()) return;
        Notification n = new Notification();
        n.setChannel("EMAIL");
        n.setRecipient(to);
        n.setSubject(subject);
        n.setMessage(body);
        n.setReferenceType(refType);
        n.setReferenceId(refId);

        if (mailSender == null || smtpUsername == null || smtpUsername.isBlank()) {
            n.setStatus("SKIPPED_NO_CONFIG");
            n.setErrorMessage("SMTP credentials not configured");
            notificationRepository.save(n);
            return;
        }

        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(smtpFrom);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            n.setStatus("SENT");
        } catch (Exception e) {
            log.warn("Email send failed to {}: {}", to, e.getMessage());
            n.setStatus("FAILED");
            n.setErrorMessage(e.getMessage());
        }
        notificationRepository.save(n);
    }

    @Async
    public void sendWhatsApp(String phone, String message, String refType, String refId) {
        if (phone == null || phone.isBlank()) return;
        Notification n = new Notification();
        n.setChannel("WHATSAPP");
        n.setRecipient(phone);
        n.setMessage(message);
        n.setReferenceType(refType);
        n.setReferenceId(refId);

        if (whatsappApiUrl == null || whatsappApiUrl.isBlank() || whatsappApiToken == null || whatsappApiToken.isBlank()) {
            n.setStatus("FALLBACK_CLICK_TO_CHAT");
            n.setErrorMessage("WhatsApp Business API credentials not configured");
            notificationRepository.save(n);
            return;
        }

        try {
            String normalized = phone.replaceAll("[^0-9]", "");
            if (normalized.length() == 10) normalized = "91" + normalized;

            RestClient client = RestClient.create();
            client.post()
                    .uri(whatsappApiUrl + "/" + whatsappPhoneNumberId + "/messages")
                    .header("Authorization", "Bearer " + whatsappApiToken)
                    .body(Map.of(
                            "messaging_product", "whatsapp",
                            "to", normalized,
                            "type", "text",
                            "text", Map.of("body", message)
                    ))
                    .retrieve()
                    .toBodilessEntity();
            n.setStatus("SENT");
        } catch (Exception e) {
            log.warn("WhatsApp send failed to {}: {}", phone, e.getMessage());
            n.setStatus("FAILED");
            n.setErrorMessage(e.getMessage());
        }
        notificationRepository.save(n);
    }
}
