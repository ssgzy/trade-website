package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.ProductDtos;
import com.eurasia.trade.service.ProductService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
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
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ApiResponse<PageResponse<ProductDtos.Response>> list(
        @RequestParam(required = false) String country,
        @RequestParam(required = false) String industry,
        @RequestParam(required = false) Boolean hasVideo,
        @RequestParam(required = false) Boolean verified,
        @RequestParam(required = false) String q,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(productService.list(country, industry, hasVideo, verified, q, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProductDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(productService.get(id));
    }

    @PostMapping
    public ApiResponse<ProductDtos.Response> create(@RequestBody ProductDtos.Request request) {
        return ApiResponse.ok(productService.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ProductDtos.Response> update(@PathVariable String id, @RequestBody ProductDtos.Request request) {
        return ApiResponse.ok(productService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        productService.delete(id);
        return ApiResponse.ok();
    }
}
