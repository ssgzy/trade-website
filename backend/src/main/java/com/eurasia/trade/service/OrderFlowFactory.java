package com.eurasia.trade.service;

import com.eurasia.trade.entity.Order;
import com.eurasia.trade.entity.OrderFlowStep;
import com.eurasia.trade.entity.enums.FlowStepStatus;
import com.eurasia.trade.entity.enums.FlowType;
import com.eurasia.trade.entity.enums.OrderStage;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Component;

@Component
public class OrderFlowFactory {
    private record FlowDef(FlowType type, OrderStage stage, String key, String label) {
    }

    private static final List<FlowDef> FLOWS = List.of(
        new FlowDef(FlowType.ORDER, OrderStage.INQUIRY, "inquiry", "询盘"),
        new FlowDef(FlowType.ORDER, OrderStage.QUOTE, "quote", "报价"),
        new FlowDef(FlowType.ORDER, OrderStage.CONTRACT, "contract", "合同"),
        new FlowDef(FlowType.FUNDS, OrderStage.SETTLEMENT, "settlement", "结算"),
        new FlowDef(FlowType.LOGISTICS, OrderStage.CONSOLIDATE, "consolidate", "集货"),
        new FlowDef(FlowType.LOGISTICS, OrderStage.SHIPPING, "shipping", "运输"),
        new FlowDef(FlowType.LOGISTICS, OrderStage.CUSTOMS, "customs", "清关"),
        new FlowDef(FlowType.CONTRACT, OrderStage.INSURANCE, "insurance", "履约保障"),
        new FlowDef(FlowType.ORDER, OrderStage.COMPLETED, "completed", "完成")
    );

    public List<OrderFlowStep> build(Order order) {
        List<OrderFlowStep> steps = new ArrayList<>();
        int orderIndex = order.getStage().index();
        for (int i = 0; i < FLOWS.size(); i++) {
            FlowDef def = FLOWS.get(i);
            OrderFlowStep step = new OrderFlowStep();
            step.setOrder(order);
            step.setFlowType(def.type());
            step.setStepKey(def.key());
            step.setLabel(def.label());
            step.setSortOrder(i + 1);
            int defIndex = def.stage().index();
            if (defIndex < orderIndex) {
                step.setStatus(FlowStepStatus.DONE);
                step.setTime(Instant.now());
            } else if (defIndex == orderIndex) {
                step.setStatus(FlowStepStatus.ACTIVE);
            } else {
                step.setStatus(FlowStepStatus.PENDING);
            }
            steps.add(step);
        }
        return steps;
    }

    public void rebuild(Order order) {
        order.getFlowSteps().clear();
        order.getFlowSteps().addAll(build(order));
    }
}
