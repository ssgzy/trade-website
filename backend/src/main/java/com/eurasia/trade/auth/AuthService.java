package com.eurasia.trade.auth;

import com.eurasia.trade.common.ApiException;
import com.eurasia.trade.common.Enums;
import com.eurasia.trade.dto.AuthDtos;
import com.eurasia.trade.dto.UserDtos;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.entity.enums.UserStatus;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.UserRepository;
import com.eurasia.trade.security.JwtService;
import com.eurasia.trade.security.SecurityUtils;
import java.math.BigDecimal;
import java.time.Year;
import java.util.List;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository userRepository;
    private final SupplierProfileRepository supplierRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, SupplierProfileRepository supplierRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthDtos.AuthResponse register(AuthDtos.RegisterRequest request) {
        if (request.email() == null || request.email().isBlank() || request.password() == null || request.password().isBlank()) {
            throw ApiException.badRequest("email and password are required");
        }
        if (userRepository.existsByEmail(request.email())) {
            throw ApiException.badRequest("该邮箱已注册");
        }
        Role role = Enums.role(request.role(), Role.BUYER);
        if (role == Role.ADMIN) {
            throw ApiException.forbidden("admin cannot self-register");
        }
        User user = new User();
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setName(request.name() == null || request.name().isBlank() ? request.email() : request.name());
        user.setRole(role);
        user.setCountryCode(request.countryCode());
        user.setCompanyName(request.companyName());
        user.setStatus(UserStatus.ACTIVE);
        user = userRepository.save(user);
        if (role == Role.SELLER) {
            SupplierProfile supplier = new SupplierProfile();
            supplier.setUser(user);
            supplier.setName(request.companyName() == null || request.companyName().isBlank() ? user.getName() : request.companyName());
            supplier.setCountryCode(user.getCountryCode());
            supplier.setRating(BigDecimal.ZERO);
            supplier.setSince(Year.now().getValue());
            supplier.setIndustries(List.of());
            supplier.setVerified(false);
            supplierRepository.save(supplier);
        }
        return authResponse(user);
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmail(request.email()).orElseThrow(() -> ApiException.unauthorized("邮箱或密码错误"));
        if (user.getRole() == Role.ADMIN) {
            throw ApiException.forbidden("use admin login");
        }
        return validatePassword(user, request.password());
    }

    @Transactional(readOnly = true)
    public AuthDtos.AuthResponse adminLogin(AuthDtos.LoginRequest request) {
        User user = userRepository.findByEmail(request.email()).orElseThrow(() -> ApiException.unauthorized("邮箱或密码错误"));
        if (user.getRole() != Role.ADMIN) {
            throw ApiException.forbidden("admin required");
        }
        return validatePassword(user, request.password());
    }

    @Transactional(readOnly = true)
    public UserDtos.Response me() {
        User user = SecurityUtils.currentUser().orElseThrow(() -> ApiException.unauthorized("unauthorized"));
        return UserDtos.Response.from(user);
    }

    private AuthDtos.AuthResponse validatePassword(User user, String password) {
        if (user.getStatus() != UserStatus.ACTIVE || !passwordEncoder.matches(password, user.getPasswordHash())) {
            throw ApiException.unauthorized("邮箱或密码错误");
        }
        return authResponse(user);
    }

    private AuthDtos.AuthResponse authResponse(User user) {
        return new AuthDtos.AuthResponse(jwtService.generate(user), UserDtos.Response.from(user));
    }
}
