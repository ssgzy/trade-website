package com.eurasia.trade.repository;

import com.eurasia.trade.entity.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, String> {
    @Query("select n from Notification n where n.user is null or n.user.id = :userId order by n.time desc")
    List<Notification> findVisibleForUser(@Param("userId") String userId);
}
