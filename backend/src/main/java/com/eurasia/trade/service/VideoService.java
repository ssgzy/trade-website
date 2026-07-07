package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.VideoDtos;
import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.Video;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.entity.enums.VideoCategory;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.VideoRepository;
import com.eurasia.trade.security.AccessGuard;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VideoService {
    private final VideoRepository videoRepository;
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final AccessGuard accessGuard;

    public VideoService(VideoRepository videoRepository, SupplierProfileRepository supplierRepository, ProductRepository productRepository, AccessGuard accessGuard) {
        this.videoRepository = videoRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public PageResponse<VideoDtos.Response> list(String country, String category, Boolean live, Pageable pageable) {
        Specification<Video> spec = Specification.where(null);
        if (country != null && !country.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("countryCode"), country));
        }
        if (category != null && !category.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("category"), Enums.videoCategory(category, VideoCategory.FACTORY)));
        }
        if (live != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("live"), live));
        }
        return PageResponse.of(videoRepository.findAll(spec, pageable), VideoDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public VideoDtos.Response get(String id) {
        return VideoDtos.Response.from(find(id));
    }

    @Transactional
    public VideoDtos.Response create(VideoDtos.Request request) {
        SupplierProfile supplier = supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        if (accessGuard.currentUser().getRole() == Role.SELLER) {
            accessGuard.requireSupplierOwner(supplier);
        }
        Video video = new Video();
        apply(video, supplier, request);
        return VideoDtos.Response.from(videoRepository.save(video));
    }

    @Transactional
    public VideoDtos.Response update(String id, VideoDtos.Request request) {
        Video video = find(id);
        accessGuard.requireSupplierOwner(video.getSupplier());
        SupplierProfile supplier = request.supplierId() == null
            ? video.getSupplier()
            : supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        apply(video, supplier, request);
        return VideoDtos.Response.from(videoRepository.save(video));
    }

    @Transactional
    public void delete(String id) {
        Video video = find(id);
        accessGuard.requireSupplierOwner(video.getSupplier());
        videoRepository.delete(video);
    }

    @Transactional
    public VideoDtos.Response like(String id) {
        Video video = find(id);
        video.setLikes(video.getLikes() + 1);
        return VideoDtos.Response.from(video);
    }

    private void apply(Video video, SupplierProfile supplier, VideoDtos.Request request) {
        Product product = request.productId() == null ? null : productRepository.findById(request.productId()).orElse(null);
        video.setSupplier(supplier);
        video.setProduct(product);
        video.setTitle(request.title());
        video.setIndustry(request.industry());
        video.setCountryCode(request.countryCode());
        video.setCategory(Enums.videoCategory(request.category(), VideoCategory.FACTORY));
        video.setCover(request.cover());
        video.setSrc(request.src());
        video.setLikes(request.likes() == null ? 0 : request.likes());
        video.setLive(Boolean.TRUE.equals(request.live()));
        video.setLiveViewers(request.liveViewers());
    }

    private Video find(String id) {
        return videoRepository.findById(id).orElseThrow(() -> new NotFoundException("video", id));
    }
}
