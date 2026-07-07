package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.ArticleDtos;
import com.eurasia.trade.service.ArticleService;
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
@RequestMapping("/api/articles")
public class ArticleController {
    private final ArticleService articleService;

    public ArticleController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @GetMapping
    public ApiResponse<PageResponse<ArticleDtos.Response>> list(
        @RequestParam(required = false) String category,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(articleService.list(category, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<ArticleDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(articleService.get(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ArticleDtos.Response> create(@RequestBody ArticleDtos.Request request) {
        return ApiResponse.ok(articleService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<ArticleDtos.Response> update(@PathVariable String id, @RequestBody ArticleDtos.Request request) {
        return ApiResponse.ok(articleService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Void> delete(@PathVariable String id) {
        articleService.delete(id);
        return ApiResponse.ok();
    }
}
