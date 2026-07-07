package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.InquiryDtos;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.entity.Inquiry;
import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.InquiryStatus;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.repository.InquiryRepository;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.security.AccessGuard;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InquiryService {
    private final InquiryRepository inquiryRepository;
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final AccessGuard accessGuard;
    private final OrderService orderService;

    public InquiryService(InquiryRepository inquiryRepository, SupplierProfileRepository supplierRepository, ProductRepository productRepository, AccessGuard accessGuard, OrderService orderService) {
        this.inquiryRepository = inquiryRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.accessGuard = accessGuard;
        this.orderService = orderService;
    }

    @Transactional(readOnly = true)
    public PageResponse<InquiryDtos.Response> list(String role, String status, Pageable pageable) {
        User user = accessGuard.currentUser();
        Specification<Inquiry> spec = Specification.where(null);
        if (user.getRole() == Role.BUYER || "buyer".equalsIgnoreCase(role)) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("buyer").get("id"), user.getId()));
        } else if (user.getRole() == Role.SELLER || "seller".equalsIgnoreCase(role)) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("supplier").get("user").get("id"), user.getId()));
        }
        if (status != null && !status.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), Enums.inquiryStatus(status, InquiryStatus.PENDING)));
        }
        Page<Inquiry> page = inquiryRepository.findAll(spec, pageable);
        return PageResponse.of(page, InquiryDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public InquiryDtos.Response get(String id) {
        Inquiry inquiry = find(id);
        assertInquiryAccess(inquiry);
        return InquiryDtos.Response.from(inquiry);
    }

    @Transactional
    public InquiryDtos.Response create(InquiryDtos.CreateRequest request) {
        User buyer = accessGuard.currentUser();
        if (buyer.getRole() != Role.BUYER && buyer.getRole() != Role.ADMIN) {
            throw com.eurasia.trade.common.ApiException.forbidden("buyer required");
        }
        SupplierProfile supplier = supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        Product product = productRepository.findById(request.productId()).orElseThrow(() -> new NotFoundException("product", request.productId()));
        Inquiry inquiry = new Inquiry();
        inquiry.setBuyer(buyer);
        inquiry.setSupplier(supplier);
        inquiry.setProduct(product);
        inquiry.setBuyerCountry(request.buyerCountry() == null ? buyer.getCountryCode() : request.buyerCountry());
        inquiry.setQty(request.qty());
        inquiry.setTargetPrice(request.targetPrice());
        inquiry.setMessage(request.message());
        inquiry.setStatus(InquiryStatus.PENDING);
        return InquiryDtos.Response.from(inquiryRepository.save(inquiry));
    }

    @Transactional
    public InquiryDtos.Response reply(String id, InquiryDtos.ReplyRequest request) {
        Inquiry inquiry = find(id);
        accessGuard.requireSupplierOwner(inquiry.getSupplier());
        inquiry.setStatus(Enums.inquiryStatus(request.status(), InquiryStatus.REPLIED));
        if (request.message() != null && !request.message().isBlank()) {
            inquiry.setMessage(inquiry.getMessage() + "\n\n卖家回复：" + request.message());
        }
        return InquiryDtos.Response.from(inquiry);
    }

    @Transactional
    public OrderDtos.Response convert(String id) {
        Inquiry inquiry = find(id);
        accessGuard.requireSupplierOwner(inquiry.getSupplier());
        inquiry.setStatus(InquiryStatus.CONVERTED);
        OrderDtos.CreateRequest request = new OrderDtos.CreateRequest(
            inquiry.getBuyer().getId(),
            inquiry.getSupplier().getId(),
            inquiry.getProduct().getId(),
            inquiry.getId(),
            inquiry.getProduct().getTitle(),
            inquiry.getTargetPrice(),
            inquiry.getQty(),
            inquiry.getBuyerCountry(),
            "QUOTE"
        );
        return orderService.createFromService(request);
    }

    private void assertInquiryAccess(Inquiry inquiry) {
        User user = accessGuard.currentUser();
        if (user.getRole() == Role.ADMIN) return;
        if (user.getRole() == Role.BUYER && inquiry.getBuyer().getId().equals(user.getId())) return;
        if (user.getRole() == Role.SELLER && inquiry.getSupplier().getUser().getId().equals(user.getId())) return;
        throw com.eurasia.trade.common.ApiException.forbidden("owner required");
    }

    private Inquiry find(String id) {
        return inquiryRepository.findById(id).orElseThrow(() -> new NotFoundException("inquiry", id));
    }
}
