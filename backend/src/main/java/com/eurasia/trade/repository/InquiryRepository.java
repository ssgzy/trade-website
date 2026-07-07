package com.eurasia.trade.repository;

import com.eurasia.trade.entity.Inquiry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface InquiryRepository extends JpaRepository<Inquiry, String>, JpaSpecificationExecutor<Inquiry> {
    List<Inquiry> findByBuyer_Id(String buyerId);
    List<Inquiry> findBySupplier_Id(String supplierId);
    List<Inquiry> findBySupplier_User_Id(String userId);
}
