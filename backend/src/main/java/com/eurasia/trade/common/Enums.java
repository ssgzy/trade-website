package com.eurasia.trade.common;

import com.eurasia.trade.entity.enums.ArticleCategory;
import com.eurasia.trade.entity.enums.EventStatus;
import com.eurasia.trade.entity.enums.InquiryStatus;
import com.eurasia.trade.entity.enums.NotificationCategory;
import com.eurasia.trade.entity.enums.OrderStage;
import com.eurasia.trade.entity.enums.ProductStatus;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.entity.enums.UserStatus;
import com.eurasia.trade.entity.enums.VideoCategory;
import java.util.Locale;

public final class Enums {
    private Enums() {
    }

    public static Role role(String value, Role fallback) {
        return parse(Role.class, value, fallback);
    }

    public static UserStatus userStatus(String value, UserStatus fallback) {
        return parse(UserStatus.class, value, fallback);
    }

    public static ProductStatus productStatus(String value, ProductStatus fallback) {
        return parse(ProductStatus.class, value, fallback);
    }

    public static VideoCategory videoCategory(String value, VideoCategory fallback) {
        return parse(VideoCategory.class, value, fallback);
    }

    public static EventStatus eventStatus(String value, EventStatus fallback) {
        if (value == null) {
            return fallback;
        }
        return switch (value.trim()) {
            case "报名中" -> EventStatus.OPEN;
            case "即将开始" -> EventStatus.SOON;
            case "已结束" -> EventStatus.ENDED;
            default -> parse(EventStatus.class, value, fallback);
        };
    }

    public static ArticleCategory articleCategory(String value, ArticleCategory fallback) {
        if (value == null) {
            return fallback;
        }
        return switch (value.trim()) {
            case "公告" -> ArticleCategory.ANNOUNCEMENT;
            case "政策" -> ArticleCategory.POLICY;
            case "资讯" -> ArticleCategory.NEWS;
            case "活动" -> ArticleCategory.ACTIVITY;
            default -> parse(ArticleCategory.class, value, fallback);
        };
    }

    public static InquiryStatus inquiryStatus(String value, InquiryStatus fallback) {
        return parse(InquiryStatus.class, value, fallback);
    }

    public static OrderStage orderStage(String value, OrderStage fallback) {
        return parse(OrderStage.class, value, fallback);
    }

    public static NotificationCategory notificationCategory(String value, NotificationCategory fallback) {
        if (value == null) {
            return fallback;
        }
        return switch (value.trim()) {
            case "公告" -> NotificationCategory.ANNOUNCEMENT;
            case "展会" -> NotificationCategory.EVENT;
            case "交易" -> NotificationCategory.TRADE;
            case "审核" -> NotificationCategory.AUDIT;
            case "政策" -> NotificationCategory.POLICY;
            case "活动" -> NotificationCategory.ACTIVITY;
            default -> parse(NotificationCategory.class, value, fallback);
        };
    }

    public static <E extends Enum<E>> E parse(Class<E> type, String value, E fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        String normalized = value.trim().replace('-', '_').toUpperCase(Locale.ROOT);
        return Enum.valueOf(type, normalized);
    }
}
