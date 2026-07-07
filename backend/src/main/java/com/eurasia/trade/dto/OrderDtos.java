package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Order;
import com.eurasia.trade.entity.OrderFlowStep;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;

public final class OrderDtos {
    private OrderDtos() {
    }

    public record CreateRequest(
        String buyerId,
        String supplierId,
        String productId,
        String inquiryId,
        String title,
        String amount,
        String qty,
        String buyerCountry,
        String stage
    ) {
    }

    public record FlowStep(String flowType, String stepKey, String label, String status, Instant time, int sortOrder) {
        public static FlowStep from(OrderFlowStep step) {
            return new FlowStep(
                step.getFlowType().name(),
                step.getStepKey(),
                step.getLabel(),
                step.getStatus().name(),
                step.getTime(),
                step.getSortOrder()
            );
        }
    }

    public record Response(
        String id,
        String buyerId,
        String supplierId,
        String productId,
        String inquiryId,
        String title,
        String amount,
        String qty,
        String buyerCountry,
        String stage,
        List<FlowStep> flows,
        Instant createdAt
    ) {
        public static Response from(Order order) {
            return new Response(
                order.getId(),
                order.getBuyer().getId(),
                order.getSupplier().getId(),
                order.getProduct().getId(),
                order.getInquiry() == null ? null : order.getInquiry().getId(),
                order.getTitle(),
                order.getAmount(),
                order.getQty(),
                order.getBuyerCountry(),
                order.getStage().name(),
                order.getFlowSteps().stream().sorted(Comparator.comparingInt(OrderFlowStep::getSortOrder)).map(FlowStep::from).toList(),
                order.getCreatedAt()
            );
        }
    }
}
