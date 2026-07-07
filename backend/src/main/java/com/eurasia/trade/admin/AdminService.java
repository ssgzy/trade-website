package com.eurasia.trade.admin;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.common.NotFoundException;
import com.eurasia.trade.common.PageResponse;
import com.eurasia.trade.dto.AdminDtos;
import com.eurasia.trade.dto.InquiryDtos;
import com.eurasia.trade.dto.OrderDtos;
import com.eurasia.trade.dto.ProductDtos;
import com.eurasia.trade.dto.SupplierDtos;
import com.eurasia.trade.dto.UserDtos;
import com.eurasia.trade.entity.Order;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.entity.enums.UserStatus;
import com.eurasia.trade.repository.ArticleRepository;
import com.eurasia.trade.repository.EventRepository;
import com.eurasia.trade.repository.InquiryRepository;
import com.eurasia.trade.repository.OrderRepository;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.UserRepository;
import com.eurasia.trade.repository.VideoRepository;
import com.eurasia.trade.security.AccessGuard;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {
    private final UserRepository userRepository;
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final VideoRepository videoRepository;
    private final OrderRepository orderRepository;
    private final InquiryRepository inquiryRepository;
    private final EventRepository eventRepository;
    private final ArticleRepository articleRepository;
    private final AccessGuard accessGuard;

    public AdminService(UserRepository userRepository, SupplierProfileRepository supplierRepository, ProductRepository productRepository, VideoRepository videoRepository, OrderRepository orderRepository, InquiryRepository inquiryRepository, EventRepository eventRepository, ArticleRepository articleRepository, AccessGuard accessGuard) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.videoRepository = videoRepository;
        this.orderRepository = orderRepository;
        this.inquiryRepository = inquiryRepository;
        this.eventRepository = eventRepository;
        this.articleRepository = articleRepository;
        this.accessGuard = accessGuard;
    }

    @Transactional(readOnly = true)
    public AdminDtos.Stats stats() {
        Map<String, Long> suppliersByCountry = supplierRepository.findAll().stream()
            .collect(Collectors.groupingBy(SupplierProfile::getCountryCode, Collectors.counting()));
        Map<String, Long> ordersByStage = orderRepository.findAll().stream()
            .collect(Collectors.groupingBy(order -> order.getStage().name(), Collectors.counting()));
        return new AdminDtos.Stats(
            userRepository.count(),
            supplierRepository.count(),
            productRepository.count(),
            videoRepository.count(),
            orderRepository.count(),
            inquiryRepository.count(),
            eventRepository.count(),
            articleRepository.count(),
            suppliersByCountry,
            ordersByStage
        );
    }

    @Transactional(readOnly = true)
    public PageResponse<UserDtos.Response> users(String role, String status, Pageable pageable) {
        Specification<User> spec = Specification.where(null);
        if (role != null && !role.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("role"), Enums.role(role, Role.BUYER)));
        }
        if (status != null && !status.isBlank()) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), Enums.userStatus(status, UserStatus.ACTIVE)));
        }
        return PageResponse.of(userRepository.findAll(spec, pageable), UserDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public AdminDtos.UserDetail userDetail(String id) {
        User user = userRepository.findById(id).orElseThrow(() -> new NotFoundException("user", id));
        List<ProductDtos.Response> products = user.getRole() == Role.SELLER
            ? productRepository.findBySupplier_User_Id(id).stream().map(ProductDtos.Response::from).toList()
            : List.of();
        List<OrderDtos.Response> orders = (user.getRole() == Role.SELLER ? orderRepository.findBySupplier_User_Id(id) : orderRepository.findByBuyer_Id(id))
            .stream().map(OrderDtos.Response::from).toList();
        List<InquiryDtos.Response> inquiries = (user.getRole() == Role.SELLER ? inquiryRepository.findBySupplier_User_Id(id) : inquiryRepository.findByBuyer_Id(id))
            .stream().map(InquiryDtos.Response::from).toList();
        return new AdminDtos.UserDetail(UserDtos.Response.from(user), products, orders, inquiries);
    }

    @Transactional
    public UserDtos.Response updateStatus(String id, AdminDtos.StatusUpdateRequest request) {
        User current = accessGuard.currentUser();
        if (current.getId().equals(id)) {
            throw com.eurasia.trade.common.ApiException.badRequest("cannot update own status");
        }
        User user = userRepository.findById(id).orElseThrow(() -> new NotFoundException("user", id));
        user.setStatus(Enums.userStatus(request.status(), UserStatus.ACTIVE));
        return UserDtos.Response.from(user);
    }

    @Transactional
    public SupplierDtos.Response verifySupplier(String id) {
        SupplierProfile supplier = supplierRepository.findById(id).orElseThrow(() -> new NotFoundException("supplier", id));
        supplier.setVerified(true);
        return SupplierDtos.Response.from(supplier);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderDtos.Response> orders(Pageable pageable) {
        return PageResponse.of(orderRepository.findAll(pageable), OrderDtos.Response::from);
    }

    @Transactional(readOnly = true)
    public PageResponse<InquiryDtos.Response> inquiries(Pageable pageable) {
        return PageResponse.of(inquiryRepository.findAll(pageable), InquiryDtos.Response::from);
    }
}
