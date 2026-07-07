package com.eurasia.trade.admin;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.AdminDtos;
import com.eurasia.trade.dto.InquiryDtos;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.dto.SupplierDtos;
import com.eurasia.trade.dto.UserDtos;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ApiResponse<AdminDtos.Stats> stats() {
        return ApiResponse.ok(adminService.stats());
    }

    @GetMapping("/users")
    public ApiResponse<PageResponse<UserDtos.Response>> users(
        @RequestParam(required = false) String role,
        @RequestParam(required = false) String status,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(adminService.users(role, status, pageable));
    }

    @GetMapping("/users/{id}")
    public ApiResponse<AdminDtos.UserDetail> userDetail(@PathVariable String id) {
        return ApiResponse.ok(adminService.userDetail(id));
    }

    @PatchMapping("/users/{id}/status")
    public ApiResponse<UserDtos.Response> updateStatus(@PathVariable String id, @RequestBody AdminDtos.StatusUpdateRequest request) {
        return ApiResponse.ok(adminService.updateStatus(id, request));
    }

    @PatchMapping("/suppliers/{id}/verify")
    public ApiResponse<SupplierDtos.Response> verifySupplier(@PathVariable String id) {
        return ApiResponse.ok(adminService.verifySupplier(id));
    }

    @GetMapping("/orders")
    public ApiResponse<PageResponse<OrderDtos.Response>> orders(@PageableDefault(size = 30) Pageable pageable) {
        return ApiResponse.ok(adminService.orders(pageable));
    }

    @GetMapping("/inquiries")
    public ApiResponse<PageResponse<InquiryDtos.Response>> inquiries(@PageableDefault(size = 30) Pageable pageable) {
        return ApiResponse.ok(adminService.inquiries(pageable));
    }
}
