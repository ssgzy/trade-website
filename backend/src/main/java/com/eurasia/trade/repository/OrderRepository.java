package com.eurasia.trade.repository;

import com.eurasia.trade.entity.Order;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface OrderRepository extends JpaRepository<Order, String>, JpaSpecificationExecutor<Order> {
    List<Order> findByBuyer_Id(String buyerId);
    List<Order> findBySupplier_Id(String supplierId);
    List<Order> findBySupplier_User_Id(String userId);
}
