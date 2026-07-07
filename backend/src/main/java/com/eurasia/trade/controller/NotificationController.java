package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.NotificationDtos;
import com.eurasia.trade.service.NotificationService;
import java.util.Map;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ApiResponse<PageResponse<NotificationDtos.Response>> list(
        @RequestParam(required = false) String userId,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(notificationService.list(userId, pageable));
    }

    @PatchMapping("/{id}/read")
    public ApiResponse<NotificationDtos.Response> read(@PathVariable String id) {
        return ApiResponse.ok(notificationService.read(id));
    }

    @PatchMapping("/read-all")
    public ApiResponse<Map<String, Integer>> readAll(@RequestParam(required = false) String userId) {
        return ApiResponse.ok(notificationService.readAll(userId));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<NotificationDtos.Response> create(@RequestBody NotificationDtos.CreateRequest request) {
        return ApiResponse.ok(notificationService.create(request));
    }
}
