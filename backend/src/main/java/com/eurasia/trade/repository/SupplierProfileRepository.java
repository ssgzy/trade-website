package com.eurasia.trade.repository;

import com.eurasia.trade.entity.SupplierProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SupplierProfileRepository extends JpaRepository<SupplierProfile, String> {
    Optional<SupplierProfile> findByUser_Id(String userId);
}
