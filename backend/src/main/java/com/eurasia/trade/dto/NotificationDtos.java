package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Notification;
import java.time.LocalDate;

public final class NotificationDtos {
    private NotificationDtos() {
    }

    public record CreateRequest(String userId, String category, String title, String link, LocalDate time) {
    }

    public record Response(
        String id,
        String userId,
        String category,
        String title,
        String link,
        LocalDate time,
        boolean read
    ) {
        public static Response from(Notification notification) {
            return new Response(
                notification.getId(),
                notification.getUser() == null ? null : notification.getUser().getId(),
                notification.getCategory().name(),
                notification.getTitle(),
                notification.getLink(),
                notification.getTime(),
                notification.isRead()
            );
        }
    }
}
