package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.NotificationDtos;
import com.eurasia.trade.entity.Notification;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.NotificationCategory;
import com.eurasia.trade.repository.NotificationRepository;
import com.eurasia.trade.repository.UserRepository;
import com.eurasia.trade.security.AccessGuard;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final AccessGuard accessGuard;

    public NotificationService(NotificationRepository notificationRepository, UserRepository userRepository, AccessGuard accessGuard) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public PageResponse<NotificationDtos.Response> list(String userId, Pageable pageable) {
        User current = accessGuard.currentUser();
        String target = accessGuard.isAdmin() && userId != null ? userId : current.getId();
        List<Notification> rows = notificationRepository.findVisibleForUser(target);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), rows.size());
        List<Notification> page = start >= rows.size() ? List.of() : rows.subList(start, end);
        return PageResponse.of(new PageImpl<>(page, pageable, rows.size()), NotificationDtos.Response::from);
    }

    @Transactional
    public NotificationDtos.Response read(String id) {
        Notification notification = find(id);
        if (notification.getUser() != null) {
            accessGuard.requireUserOrAdmin(notification.getUser().getId());
        }
        notification.setRead(true);
        return NotificationDtos.Response.from(notification);
    }

    @Transactional
    public Map<String, Integer> readAll(String userId) {
        User current = accessGuard.currentUser();
        String target = accessGuard.isAdmin() && userId != null ? userId : current.getId();
        List<Notification> notifications = notificationRepository.findVisibleForUser(target);
        notifications.forEach(notification -> notification.setRead(true));
        return Map.of("updated", notifications.size());
    }

    @Transactional
    public NotificationDtos.Response create(NotificationDtos.CreateRequest request) {
        accessGuard.requireAdmin();
        Notification notification = new Notification();
        notification.setUser(request.userId() == null ? null : userRepository.findById(request.userId()).orElseThrow(() -> new NotFoundException("user", request.userId())));
        notification.setCategory(Enums.notificationCategory(request.category(), NotificationCategory.ANNOUNCEMENT));
        notification.setTitle(request.title());
        notification.setLink(request.link());
        notification.setTime(request.time() == null ? LocalDate.now() : request.time());
        notification.setRead(false);
        return NotificationDtos.Response.from(notificationRepository.save(notification));
    }

    private Notification find(String id) {
        return notificationRepository.findById(id).orElseThrow(() -> new NotFoundException("notification", id));
    }
}
