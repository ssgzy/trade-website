package com.eurasia.trade.repository;

import com.eurasia.trade.entity.OrderFlowStep;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderFlowStepRepository extends JpaRepository<OrderFlowStep, String> {
}
