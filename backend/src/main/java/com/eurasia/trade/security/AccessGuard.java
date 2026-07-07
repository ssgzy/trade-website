package com.eurasia.trade.security;

import com.eurasia.trade.common.ApiException;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.repository.SupplierProfileRepository;
import org.springframework.stereotype.Component;

@Component
public class AccessGuard {
    private final SupplierProfileRepository supplierRepository;

    public AccessGuard(SupplierProfileRepository supplierRepository) {
        this.supplierRepository = supplierRepository;
    }

    public User currentUser() {
        return SecurityUtils.currentUser().orElseThrow(() -> ApiException.unauthorized("unauthorized"));
    }

    public boolean isAdmin() {
        return SecurityUtils.currentUser().map(user -> user.getRole() == Role.ADMIN).orElse(false);
    }

    public void requireAdmin() {
        if (!isAdmin()) {
            throw ApiException.forbidden("admin required");
        }
    }

    public void requireRole(Role role) {
        if (currentUser().getRole() != role && currentUser().getRole() != Role.ADMIN) {
            throw ApiException.forbidden(role.name() + " required");
        }
    }

    public SupplierProfile currentSupplier() {
        User user = currentUser();
        return supplierRepository.findByUser_Id(user.getId()).orElseThrow(() -> ApiException.forbidden("seller profile required"));
    }

    public void requireSupplierOwner(SupplierProfile supplier) {
        if (!isAdmin() && !supplier.getUser().getId().equals(currentUser().getId())) {
            throw ApiException.forbidden("supplier owner required");
        }
    }

    public void requireUserOrAdmin(String userId) {
        if (!isAdmin() && !currentUser().getId().equals(userId)) {
            throw ApiException.forbidden("owner required");
        }
    }
}
