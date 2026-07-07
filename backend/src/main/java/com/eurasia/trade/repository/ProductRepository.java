package com.eurasia.trade.repository;

import com.eurasia.trade.entity.Product;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface ProductRepository extends JpaRepository<Product, String>, JpaSpecificationExecutor<Product> {
    List<Product> findBySupplier_Id(String supplierId);
    List<Product> findBySupplier_User_Id(String userId);
}
