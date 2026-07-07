package com.eurasia.trade.entity.enums;

import java.util.List;

public enum OrderStage {
    INQUIRY,
    QUOTE,
    CONTRACT,
    SETTLEMENT,
    CONSOLIDATE,
    SHIPPING,
    CUSTOMS,
    INSURANCE,
    COMPLETED;

    public static final List<OrderStage> ORDER = List.of(values());

    public int index() {
        return ORDER.indexOf(this);
    }

    public OrderStage next() {
        return isLast() ? this : ORDER.get(index() + 1);
    }

    public boolean isLast() {
        return index() >= ORDER.size() - 1;
    }
}
