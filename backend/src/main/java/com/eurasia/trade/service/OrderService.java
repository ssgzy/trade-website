package com.eurasia.trade.service;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.entity.Inquiry;
import com.eurasia.trade.entity.Order;
import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.OrderStage;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.repository.InquiryRepository;
import com.eurasia.trade.repository.OrderRepository;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.UserRepository;
import com.eurasia.trade.security.AccessGuard;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final InquiryRepository inquiryRepository;
    private final OrderFlowFactory flowFactory;
    private final AccessGuard accessGuard;

    public OrderService(OrderRepository orderRepository, UserRepository userRepository, SupplierProfileRepository supplierRepository, ProductRepository productRepository, InquiryRepository inquiryRepository, OrderFlowFactory flowFactory, AccessGuard accessGuard) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.inquiryRepository = inquiryRepository;
        this.flowFactory = flowFactory;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderDtos.Response> list(String role, String stage, Pageable pageable) {
        User user = accessGuard.currentUser();
        Specification<Order> spec = Specification.where(null);
        if (user.getRole() == Role.BUYER || "buyer".equalsIgnoreCase(role)) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("buyer").get("id"), user.getId()));
        } else if (user.getRole() == Role.SELLER || "seller".equalsIgnoreCase(role)) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("supplier").get("user").get("id"), user.getId()));
        }
        if (stage != null && !stage.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("stage"), Enums.orderStage(stage, OrderStage.INQUIRY)));
        }
        return PageResponse.of(orderRepository.findAll(spec, pageable), OrderDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public OrderDtos.Response get(String id) {
        Order order = find(id);
        assertOrderAccess(order);
        return OrderDtos.Response.from(order);
    }

    @Transactional
    public OrderDtos.Response create(OrderDtos.CreateRequest request) {
        User user = accessGuard.currentUser();
        if (user.getRole() == Role.BUYER && !user.getId().equals(request.buyerId())) {
            throw com.eurasia.trade.common.ApiException.forbidden("buyer owner required");
        }
        return createFromService(request);
    }

    @Transactional
    public OrderDtos.Response createFromService(OrderDtos.CreateRequest request) {
        User buyer = userRepository.findById(request.buyerId()).orElseThrow(() -> new NotFoundException("user", request.buyerId()));
        SupplierProfile supplier = supplierRepository.findById(request.supplierId()).orElseThrow(() -> new NotFoundException("supplier", request.supplierId()));
        Product product = productRepository.findById(request.productId()).orElseThrow(() -> new NotFoundException("product", request.productId()));
        Inquiry inquiry = request.inquiryId() == null ? null : inquiryRepository.findById(request.inquiryId()).orElse(null);
        Order order = new Order();
        order.setBuyer(buyer);
        order.setSupplier(supplier);
        order.setProduct(product);
        order.setInquiry(inquiry);
        order.setTitle(request.title() == null ? product.getTitle() : request.title());
        order.setAmount(request.amount());
        order.setQty(request.qty());
        order.setBuyerCountry(request.buyerCountry() == null ? buyer.getCountryCode() : request.buyerCountry());
        order.setStage(Enums.orderStage(request.stage(), OrderStage.INQUIRY));
        order.getFlowSteps().addAll(flowFactory.build(order));
        return OrderDtos.Response.from(orderRepository.save(order));
    }

    @Transactional
    public OrderDtos.Response advance(String id) {
        Order order = find(id);
        assertOrderAccess(order);
        order.setStage(order.getStage().next());
        flowFactory.rebuild(order);
        return OrderDtos.Response.from(order);
    }

    private void assertOrderAccess(Order order) {
        User user = accessGuard.currentUser();
        if (user.getRole() == Role.ADMIN) return;
        if (user.getRole() == Role.BUYER && order.getBuyer().getId().equals(user.getId())) return;
        if (user.getRole() == Role.SELLER && order.getSupplier().getUser().getId().equals(user.getId())) return;
        throw com.eurasia.trade.common.ApiException.forbidden("owner required");
    }

    private Order find(String id) {
        return orderRepository.findById(id).orElseThrow(() -> new NotFoundException("order", id));
    }
}
