package com.eurasia.trade.common;

public class NotFoundException extends ApiException {
    public NotFoundException(String resource, String id) {
        super(404, resource + " not found: " + id);
    }
}
