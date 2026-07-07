package com.eurasia.trade.entity;

import com.eurasia.trade.entity.enums.VideoCategory;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
public class Video extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "supplier_id", nullable = false)
    private SupplierProfile supplier;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id")
    private Product product;
    private String title;
    private String industry;
    private String countryCode;
    @Enumerated(EnumType.STRING)
    private VideoCategory category = VideoCategory.FACTORY;
    private String cover;
    private String src;
    private int likes;
    private boolean live;
    private Integer liveViewers;
}
