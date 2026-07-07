package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.service.OrderService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public ApiResponse<PageResponse<OrderDtos.Response>> list(
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String stage,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(orderService.list(role, stage, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<OrderDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(orderService.get(id));
    }

    @PostMapping
    public ApiResponse<OrderDtos.Response> create(@RequestBody OrderDtos.CreateRequest request) {
        return ApiResponse.ok(orderService.create(request));
    }

    @PostMapping("/{id}/advance")
    public ApiResponse<OrderDtos.Response> advance(@PathVariable String id) {
        return ApiResponse.ok(orderService.advance(id));
    }
}
