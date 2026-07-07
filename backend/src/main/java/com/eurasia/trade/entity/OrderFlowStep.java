package com.eurasia.trade.entity;

import com.eurasia.trade.entity.enums.FlowStepStatus;
import com.eurasia.trade.entity.enums.FlowType;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class OrderFlowStep extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
    @Enumerated(EnumType.STRING)
    private FlowType flowType;
    private String stepKey;
    private String label;
    @Enumerated(EnumType.STRING)
    private FlowStepStatus status;
    private Instant time;
    private int sortOrder;
}
