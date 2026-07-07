package com.eurasia.trade.config;

import java.util.List;

/**
 * 行业常量（不建表）。取自前端 mock 与设计文档 §3。
 * 用于校验/下拉/筛选参考；商品/供应商的 industry 字段存其中之一。
 */
public final class Industries {

    private Industries() {}

    public static final List<String> ALL = List.of(
            "机电", "建材", "轻工", "照明", "纺织", "塑料制品", "物流"
    );

    public static boolean isValid(String industry) {
        return ALL.contains(industry);
    }
}
