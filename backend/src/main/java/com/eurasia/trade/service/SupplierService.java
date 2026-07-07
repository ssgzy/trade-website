package com.eurasia.trade.service;

import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.ProductDtos;
import com.eurasia.trade.dto.SupplierDtos;
import com.eurasia.trade.dto.VideoDtos;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.VideoRepository;
import com.eurasia.trade.security.AccessGuard;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SupplierService {
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final VideoRepository videoRepository;
    private final AccessGuard accessGuard;

    public SupplierService(SupplierProfileRepository supplierRepository, ProductRepository productRepository, VideoRepository videoRepository, AccessGuard accessGuard) {
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.videoRepository = videoRepository;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public PageResponse<SupplierDtos.Response> list(Pageable pageable) {
        return PageResponse.of(supplierRepository.findAll(pageable), SupplierDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public SupplierDtos.Detail get(String id) {
        SupplierProfile supplier = find(id);
        List<ProductDtos.Response> products = productRepository.findBySupplier_Id(id).stream().map(ProductDtos.Response::from).toList();
        List<VideoDtos.Response> videos = videoRepository.findBySupplier_Id(id).stream().map(VideoDtos.Response::from).toList();
        return new SupplierDtos.Detail(SupplierDtos.Response.from(supplier), products, videos);
    }

    @Transactional
    public SupplierDtos.Response update(String id, SupplierDtos.UpdateRequest request) {
        SupplierProfile supplier = find(id);
        accessGuard.requireSupplierOwner(supplier);
        if (request.name() != null) supplier.setName(request.name());
        if (request.countryCode() != null) supplier.setCountryCode(request.countryCode());
        if (request.verified() != null && accessGuard.isAdmin()) supplier.setVerified(request.verified());
        if (request.rating() != null) supplier.setRating(request.rating());
        if (request.since() != null) supplier.setSince(request.since());
        if (request.industries() != null) supplier.setIndustries(request.industries());
        if (request.banner() != null) supplier.setBanner(request.banner());
        if (request.intro() != null) supplier.setIntro(request.intro());
        return SupplierDtos.Response.from(supplierRepository.save(supplier));
    }

    private SupplierProfile find(String id) {
        return supplierRepository.findById(id).orElseThrow(() -> new NotFoundException("supplier", id));
    }
}
