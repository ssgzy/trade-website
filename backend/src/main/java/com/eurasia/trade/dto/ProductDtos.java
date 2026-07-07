package com.eurasia.trade.dto;

import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.json.PriceTier;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public final class ProductDtos {
    private ProductDtos() {
    }

    public record Request(
        String supplierId,
        String title,
        String industry,
        String countryCode,
        String priceRange,
        String moq,
        Boolean hasVideo,
        String cover,
        Map<String, String> specs,
        List<PriceTier> priceTiers,
        String status
    ) {
    }

    public record Response(
        String id,
        String supplierId,
        String title,
        String industry,
        String countryCode,
        String priceRange,
        String moq,
        boolean hasVideo,
        String cover,
        Map<String, String> specs,
        List<PriceTier> priceTiers,
        String status,
        Instant createdAt
    ) {
        public static Response from(Product product) {
            return new Response(
                product.getId(),
                product.getSupplier().getId(),
                product.getTitle(),
                product.getIndustry(),
                product.getCountryCode(),
                product.getPriceRange(),
                product.getMoq(),
                product.isHasVideo(),
                product.getCover(),
                product.getSpecs(),
                product.getPriceTiers(),
                product.getStatus().name(),
                product.getCreatedAt()
            );
        }
    }
}
