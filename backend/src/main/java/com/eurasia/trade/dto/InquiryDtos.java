package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Inquiry;
import java.time.Instant;

public final class InquiryDtos {
    private InquiryDtos() {
    }

    public record CreateRequest(
        String buyerId,
        String supplierId,
        String productId,
        String buyerCountry,
        String qty,
        String targetPrice,
        String message
    ) {
    }

    public record ReplyRequest(String status, String message) {
    }

    public record Response(
        String id,
        String buyerId,
        String supplierId,
        String productId,
        String buyerCountry,
        String qty,
        String targetPrice,
        String message,
        String status,
        Instant createdAt
    ) {
        public static Response from(Inquiry inquiry) {
            return new Response(
                inquiry.getId(),
                inquiry.getBuyer().getId(),
                inquiry.getSupplier().getId(),
                inquiry.getProduct().getId(),
                inquiry.getBuyerCountry(),
                inquiry.getQty(),
                inquiry.getTargetPrice(),
                inquiry.getMessage(),
                inquiry.getStatus().name(),
                inquiry.getCreatedAt()
            );
        }
    }
}
