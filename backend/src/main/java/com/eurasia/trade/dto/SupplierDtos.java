package com.eurasia.trade.dto;

import com.eurasia.trade.entity.SupplierProfile;
import java.math.BigDecimal;
import java.util.List;

public final class SupplierDtos {
    private SupplierDtos() {
    }

    public record Response(
        String id,
        String userId,
        String name,
        String countryCode,
        boolean verified,
        BigDecimal rating,
        Integer since,
        List<String> industries,
        String banner,
        String intro
    ) {
        public static Response from(SupplierProfile supplier) {
            return new Response(
                supplier.getId(),
                supplier.getUser().getId(),
                supplier.getName(),
                supplier.getCountryCode(),
                supplier.isVerified(),
                supplier.getRating(),
                supplier.getSince(),
                supplier.getIndustries(),
                supplier.getBanner(),
                supplier.getIntro()
            );
        }
    }

    public record Detail(Response supplier, List<ProductDtos.Response> products, List<VideoDtos.Response> videos) {
    }

    public record UpdateRequest(
        String name,
        String countryCode,
        Boolean verified,
        BigDecimal rating,
        Integer since,
        List<String> industries,
        String banner,
        String intro
    ) {
    }
}
