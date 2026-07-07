package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.SupplierDtos;
import com.eurasia.trade.service.SupplierService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {
    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @GetMapping
    public ApiResponse<PageResponse<SupplierDtos.Response>> list(@PageableDefault(size = 30) Pageable pageable) {
        return ApiResponse.ok(supplierService.list(pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<SupplierDtos.Detail> get(@PathVariable String id) {
        return ApiResponse.ok(supplierService.get(id));
    }

    @PutMapping("/{id}")
    public ApiResponse<SupplierDtos.Response> update(@PathVariable String id, @RequestBody SupplierDtos.UpdateRequest request) {
        return ApiResponse.ok(supplierService.update(id, request));
    }
}
