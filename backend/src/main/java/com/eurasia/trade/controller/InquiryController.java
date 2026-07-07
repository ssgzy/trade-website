package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.InquiryDtos;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.service.InquiryService;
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
@RequestMapping("/api/inquiries")
public class InquiryController {
    private final InquiryService inquiryService;

    public InquiryController(InquiryService inquiryService) {
        this.inquiryService = inquiryService;
    }

    @GetMapping
    public ApiResponse<PageResponse<InquiryDtos.Response>> list(
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(inquiryService.list(role, status, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<InquiryDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(inquiryService.get(id));
    }

    @PostMapping
    public ApiResponse<InquiryDtos.Response> create(@RequestBody InquiryDtos.CreateRequest request) {
        return ApiResponse.ok(inquiryService.create(request));
    }

    @PostMapping("/{id}/reply")
    public ApiResponse<InquiryDtos.Response> reply(@PathVariable String id, @RequestBody InquiryDtos.ReplyRequest request) {
        return ApiResponse.ok(inquiryService.reply(id, request));
    }

    @PostMapping("/{id}/convert")
    public ApiResponse<OrderDtos.Response> convert(@PathVariable String id) {
        return ApiResponse.ok(inquiryService.convert(id));
    }
}
