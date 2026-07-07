package com.eurasia.trade.controller;

import com.eurasia.trade.common.ApiResponse;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.VideoDtos;
import com.eurasia.trade.service.VideoService;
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
@RequestMapping("/api/videos")
public class VideoController {
    private final VideoService videoService;

    public VideoController(VideoService videoService) {
        this.videoService = videoService;
    }

    @GetMapping
    public ApiResponse<PageResponse<VideoDtos.Response>> list(
        @RequestParam(required = false) String country,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) Boolean live,
        @PageableDefault(size = 30) Pageable pageable
    ) {
        return ApiResponse.ok(videoService.list(country, category, live, pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<VideoDtos.Response> get(@PathVariable String id) {
        return ApiResponse.ok(videoService.get(id));
    }

    @PostMapping
    public ApiResponse<VideoDtos.Response> create(@RequestBody VideoDtos.Request request) {
        return ApiResponse.ok(videoService.create(request));
    }

    @PutMapping("/{id}")
    public ApiResponse<VideoDtos.Response> update(@PathVariable String id, @RequestBody VideoDtos.Request request) {
        return ApiResponse.ok(videoService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable String id) {
        videoService.delete(id);
        return ApiResponse.ok();
    }

    @PostMapping("/{id}/like")
    public ApiResponse<VideoDtos.Response> like(@PathVariable String id) {
        return ApiResponse.ok(videoService.like(id));
    }
}
