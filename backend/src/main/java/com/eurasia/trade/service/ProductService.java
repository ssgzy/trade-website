package com.eurasia.trade.service;

import com.eurasia.trade.common.ApiException;
import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.ProductDtos;
import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.enums.ProductStatus;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.security.AccessGuard;
import jakarta.persistence.criteria.JoinType;
import java.util.LinkedHashMap;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {
    private final ProductRepository productRepository;
    private final SupplierProfileRepository supplierRepository;
    private final AccessGuard accessGuard;

    public ProductService(ProductRepository productRepository, SupplierProfileRepository supplierRepository, AccessGuard accessGuard) {
        this.productRepository = productRepository;
        this.supplierRepository = supplierRepository;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductDtos.Response> list(String country, String industry, Boolean hasVideo, Boolean verified, String q, Pageable pageable) {
        Specification<Product> spec = Specification.where(null);
        if (country != null && !country.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("countryCode"), country));
        }
        if (industry != null && !industry.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("industry"), industry));
        }
        if (hasVideo != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("hasVideo"), hasVideo));
        }
        if (verified != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.join("supplier", JoinType.LEFT).get("verified"), verified));
        }
        if (q != null && !q.isBlank()) {
            String like = "%" + q.trim().toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.like(cb.lower(root.get("title")), like));
        }
        return PageResponse.of(productRepository.findAll(spec, pageable), ProductDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public ProductDtos.Response get(String id) {
        return ProductDtos.Response.from(find(id));
    }

    @Transactional
    public ProductDtos.Response create(ProductDtos.Request request) {
        SupplierProfile supplier = supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        if (accessGuard.currentUser().getRole() == Role.SELLER) {
            accessGuard.requireSupplierOwner(supplier);
        }
        Product product = new Product();
        apply(product, supplier, request);
        return ProductDtos.Response.from(productRepository.save(product));
    }

    @Transactional
    public ProductDtos.Response update(String id, ProductDtos.Request request) {
        Product product = find(id);
        accessGuard.requireSupplierOwner(product.getSupplier());
        SupplierProfile supplier = request.supplierId() == null
            ? product.getSupplier()
            : supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        apply(product, supplier, request);
        return ProductDtos.Response.from(productRepository.save(product));
    }

    @Transactional
    public void delete(String id) {
        Product product = find(id);
        accessGuard.requireSupplierOwner(product.getSupplier());
        productRepository.delete(product);
    }

    private Product find(String id) {
        return productRepository.findById(id).orElseThrow(() -> new NotFoundException("product", id));
    }

    private void apply(Product product, SupplierProfile supplier, ProductDtos.Request request) {
        product.setSupplier(supplier);
        product.setTitle(required(request.title(), "title"));
        product.setIndustry(request.industry());
        product.setCountryCode(request.countryCode());
        product.setPriceRange(request.priceRange());
        product.setMoq(request.moq());
        product.setHasVideo(Boolean.TRUE.equals(request.hasVideo()));
        product.setCover(request.cover());
        product.setSpecs(request.specs() == null ? new LinkedHashMap<>() : request.specs());
        product.setPriceTiers(request.priceTiers() == null ? List.of() : request.priceTiers());
        product.setStatus(Enums.productStatus(request.status(), ProductStatus.ON));
    }

    private String required(String value, String name) {
        if (value == null || value.isBlank()) {
            throw ApiException.badRequest(name + " is required");
        }
        return value;
    }
}
