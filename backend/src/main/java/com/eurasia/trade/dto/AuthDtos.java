package com.eurasia.trade.dto;

public final class AuthDtos {
    private AuthDtos() {
    }

    public record LoginRequest(String email, String password) {
    }

    public record RegisterRequest(
        String email,
        String password,
        String name,
        String role,
        String countryCode,
        String companyName
    ) {
    }

    public record AuthResponse(String token, UserDtos.Response user) {
    }
}
