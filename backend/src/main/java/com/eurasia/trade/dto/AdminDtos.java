package com.eurasia.trade.dto;

import java.util.List;
import java.util.Map;

public final class AdminDtos {
    private AdminDtos() {
    }

    public record Stats(
        long totalUsers,
        long totalSuppliers,
        long totalProducts,
        long totalVideos,
        long totalOrders,
        long totalInquiries,
        long totalEvents,
        long totalArticles,
        Map<String, Long> suppliersByCountry,
        Map<String, Long> ordersByStage
    ) {
    }

    public record UserDetail(
        UserDtos.Response user,
        List<ProductDtos.Response> products,
        List<OrderDtos.Response> orders,
        List<InquiryDtos.Response> inquiries
    ) {
    }

    public record StatusUpdateRequest(String status) {
    }
}
