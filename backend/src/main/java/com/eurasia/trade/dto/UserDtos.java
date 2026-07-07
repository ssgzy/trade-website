package com.eurasia.trade.dto;

import com.eurasia.trade.entity.User;

public final class UserDtos {
    private UserDtos() {
    }

    public record Response(
        String id,
        String email,
        String name,
        String role,
        String countryCode,
        String companyName,
        String status
    ) {
        public static Response from(User user) {
            return new Response(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getRole().name(),
                user.getCountryCode(),
                user.getCompanyName(),
                user.getStatus().name()
            );
        }
    }
}
