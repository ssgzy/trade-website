package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Video;

public final class VideoDtos {
    private VideoDtos() {
    }

    public record Request(
        String supplierId,
        String productId,
        String title,
        String industry,
        String countryCode,
        String category,
        String cover,
        String src,
        Integer likes,
        Boolean live,
        Integer liveViewers
    ) {
    }

    public record Response(
        String id,
        String supplierId,
        String productId,
        String title,
        String industry,
        String countryCode,
        String category,
        String cover,
        String src,
        int likes,
        boolean live,
        Integer liveViewers
    ) {
        public static Response from(Video video) {
            return new Response(
                video.getId(),
                video.getSupplier().getId(),
                video.getProduct() == null ? null : video.getProduct().getId(),
                video.getTitle(),
                video.getIndustry(),
                video.getCountryCode(),
                video.getCategory().name(),
                video.getCover(),
                video.getSrc(),
                video.getLikes(),
                video.isLive(),
                video.getLiveViewers()
            );
        }
    }
}
