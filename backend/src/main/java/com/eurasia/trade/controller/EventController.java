package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.EventDtos;
import com.eurasia.trade.service.EventService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
public class EventController {
    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public ApiResponse<PageResponse<EventDtos.Response>> list(
        @RequestParam(required = false) String country,
        @RequestParam(required = false) String status,
        @RequestParam(required = false) String industry,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(eventService.list(country, status, industry, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<EventDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(eventService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<EventDtos.Response> create(@RequestBody EventDtos.Request request) {
        return ApiResponse.ok(eventService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<EventDtos.Response> update(@PathVariable String id, @RequestBody EventDtos.Request request) {
        return ApiResponse.ok(eventService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable String id) {
        eventService.delete(id);
        return ApiResponse.ok();
    }
}
