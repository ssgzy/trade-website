package com.eurasia.trade.seed;

import com.eurasia.trade.common.Enums;
import com.eurasia.trade.entity.Article;
import com.eurasia.trade.entity.Event;
import com.eurasia.trade.entity.Inquiry;
import com.eurasia.trade.entity.Notification;
import com.eurasia.trade.entity.Order;
import com.eurasia.trade.entity.Product;
import com.eurasia.trade.entity.SupplierProfile;
import com.eurasia.trade.entity.User;
import com.eurasia.trade.entity.Video;
import com.eurasia.trade.entity.enums.ArticleCategory;
import com.eurasia.trade.entity.enums.EventStatus;
import com.eurasia.trade.entity.enums.InquiryStatus;
import com.eurasia.trade.entity.enums.NotificationCategory;
import com.eurasia.trade.entity.enums.OrderStage;
import com.eurasia.trade.entity.enums.ProductStatus;
import com.eurasia.trade.entity.enums.Role;
import com.eurasia.trade.entity.enums.UserStatus;
import com.eurasia.trade.entity.enums.VideoCategory;
import com.eurasia.trade.entity.json.AgendaItem;
import com.eurasia.trade.entity.json.ArticleBlock;
import com.eurasia.trade.entity.json.PriceTier;
import com.eurasia.trade.repository.ArticleRepository;
import com.eurasia.trade.repository.EventRepository;
import com.eurasia.trade.repository.InquiryRepository;
import com.eurasia.trade.repository.NotificationRepository;
import com.eurasia.trade.repository.OrderRepository;
import com.eurasia.trade.repository.ProductRepository;
import com.eurasia.trade.repository.SupplierProfileRepository;
import com.eurasia.trade.repository.UserRepository;
import com.eurasia.trade.repository.VideoRepository;
import com.eurasia.trade.service.OrderFlowFactory;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.io.InputStream;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository userRepository;
    private final SupplierProfileRepository supplierRepository;
    private final ProductRepository productRepository;
    private final VideoRepository videoRepository;
    private final EventRepository eventRepository;
    private final ArticleRepository articleRepository;
    private final InquiryRepository inquiryRepository;
    private final OrderRepository orderRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;
    private final OrderFlowFactory orderFlowFactory;
    private final String adminPassword;

    public DataSeeder(
        UserRepository userRepository,
        SupplierProfileRepository supplierRepository,
        ProductRepository productRepository,
        VideoRepository videoRepository,
        EventRepository eventRepository,
        ArticleRepository articleRepository,
        InquiryRepository inquiryRepository,
        OrderRepository orderRepository,
        NotificationRepository notificationRepository,
        PasswordEncoder passwordEncoder,
        ObjectMapper objectMapper,
        OrderFlowFactory orderFlowFactory,
        @Value("${ADMIN_PASSWORD:admin}") String adminPassword
    ) {
        this.userRepository = userRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.videoRepository = videoRepository;
        this.eventRepository = eventRepository;
        this.articleRepository = articleRepository;
        this.inquiryRepository = inquiryRepository;
        this.orderRepository = orderRepository;
        this.notificationRepository = notificationRepository;
        this.passwordEncoder = passwordEncoder;
        this.objectMapper = objectMapper;
        this.orderFlowFactory = orderFlowFactory;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.existsByEmail("admin") && productRepository.count() > 0) {
            return;
        }
        Map<String, User> buyers = seedUsers();
        Map<String, SupplierProfile> suppliers = seedSuppliers();
        Map<String, Product> products = seedProducts(suppliers);
        seedVideos(suppliers, products);
        seedEvents();
        seedArticles();
        seedNotifications();
        seedInquiries(buyers, suppliers, products);
        seedOrders(buyers, suppliers, products);
    }

    private Map<String, User> seedUsers() {
        userRepository.findByEmail("admin").orElseGet(() -> {
            User admin = new User();
            admin.setId("u-admin");
            admin.setEmail("admin");
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            admin.setName("平台管理员");
            admin.setRole(Role.ADMIN);
            admin.setCountryCode("CN");
            admin.setCompanyName("香港欧亚国际总商会");
            admin.setStatus(UserStatus.ACTIVE);
            return userRepository.save(admin);
        });

        Map<String, User> buyers = new LinkedHashMap<>();
        buyers.put("KZ", buyer("buyer-kz", "buyer-kz@demo.local", "哈萨克斯坦采购商", "KZ", "Almaty Sourcing"));
        buyers.put("RU", buyer("buyer-ru", "buyer-ru@demo.local", "俄罗斯采购商", "RU", "Moscow Trade"));
        buyers.put("UZ", buyer("buyer-uz", "buyer-uz@demo.local", "乌兹别克斯坦采购商", "UZ", "Tashkent Textile"));
        buyers.put("AE", buyer("buyer-ae", "buyer-ae@demo.local", "阿联酋采购商", "AE", "Dubai Warehouse"));
        return buyers;
    }

    private User buyer(String id, String email, String name, String countryCode, String companyName) {
        User existing = userRepository.findByEmail(email).orElse(null);
        if (existing != null) {
            return existing;
        }
        User user = new User();
        user.setId(id);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode("buyer123"));
        user.setName(name);
        user.setRole(Role.BUYER);
        user.setCountryCode(countryCode);
        user.setCompanyName(companyName);
        user.setStatus(UserStatus.ACTIVE);
        return userRepository.save(user);
    }

    private Map<String, SupplierProfile> seedSuppliers() throws IOException {
        Map<String, SupplierProfile> suppliers = new LinkedHashMap<>();
        for (JsonNode node : readArray("seed/suppliers.json")) {
            String id = text(node, "id");
            SupplierProfile existing = supplierRepository.findById(id).orElse(null);
            if (existing != null) {
                suppliers.put(id, existing);
                continue;
            }
            User seller = userRepository.findByEmail("seller-" + id + "@demo.local").orElseGet(() -> {
                User user = new User();
                user.setId("u-" + id);
                user.setEmail("seller-" + id + "@demo.local");
                user.setPasswordHash(passwordEncoder.encode("seller123"));
                user.setName(text(node, "name"));
                user.setRole(Role.SELLER);
                user.setCountryCode(text(node, "country"));
                user.setCompanyName(text(node, "name"));
                user.setStatus(UserStatus.ACTIVE);
                return userRepository.save(user);
            });

            SupplierProfile supplier = new SupplierProfile();
            supplier.setId(id);
            supplier.setUser(seller);
            supplier.setName(text(node, "name"));
            supplier.setCountryCode(text(node, "country"));
            supplier.setVerified(node.path("verified").asBoolean(false));
            supplier.setRating(BigDecimal.valueOf(node.path("rating").asDouble(0)));
            supplier.setSince(node.path("since").isMissingNode() ? null : node.path("since").asInt());
            supplier.setIndustries(listOfStrings(node.path("industries")));
            supplier.setBanner(text(node, "banner"));
            List<String> categories = listOfStrings(node.path("mainCategories"));
            supplier.setIntro(categories.isEmpty() ? null : "主营：" + String.join("、", categories));
            suppliers.put(id, supplierRepository.save(supplier));
        }
        return suppliers;
    }

    private Map<String, Product> seedProducts(Map<String, SupplierProfile> suppliers) throws IOException {
        Map<String, Product> products = new LinkedHashMap<>();
        for (JsonNode node : readArray("seed/products.json")) {
            String id = text(node, "id");
            Product existing = productRepository.findById(id).orElse(null);
            if (existing != null) {
                products.put(id, existing);
                continue;
            }
            Product product = new Product();
            product.setId(id);
            product.setSupplier(suppliers.get(text(node, "supplierId")));
            product.setTitle(text(node, "title"));
            product.setIndustry(text(node, "industry"));
            product.setCountryCode(text(node, "country"));
            product.setPriceRange(text(node, "priceRange"));
            product.setMoq(text(node, "moq"));
            product.setHasVideo(node.path("hasVideo").asBoolean(false));
            product.setCover(text(node, "cover"));
            product.setSpecs(mapOfStrings(node.path("specs")));
            product.setPriceTiers(objectMapper.convertValue(node.path("priceTiers"), new TypeReference<List<PriceTier>>() {}));
            product.setStatus(ProductStatus.ON);
            products.put(product.getId(), productRepository.save(product));
        }
        return products;
    }

    private void seedVideos(Map<String, SupplierProfile> suppliers, Map<String, Product> products) throws IOException {
        for (JsonNode node : readArray("seed/videos.json")) {
            if (videoRepository.existsById(text(node, "id"))) {
                continue;
            }
            Video video = new Video();
            video.setId(text(node, "id"));
            video.setSupplier(suppliers.get(text(node, "supplierId")));
            video.setProduct(products.get(text(node, "productId")));
            video.setTitle(text(node, "title"));
            video.setIndustry(text(node, "industry"));
            video.setCountryCode(text(node, "country"));
            video.setCategory(Enums.videoCategory(text(node, "category"), VideoCategory.FACTORY));
            video.setCover(text(node, "cover"));
            video.setSrc(text(node, "src"));
            video.setLikes(node.path("likes").asInt(0));
            video.setLive(node.path("live").asBoolean(false));
            video.setLiveViewers(node.path("liveViewers").isMissingNode() ? null : node.path("liveViewers").asInt());
            videoRepository.save(video);
        }
    }

    private void seedEvents() throws IOException {
        for (JsonNode node : readArray("seed/events.json")) {
            if (eventRepository.existsById(text(node, "id"))) {
                continue;
            }
            Event event = new Event();
            event.setId(text(node, "id"));
            event.setTitle(text(node, "title"));
            event.setCity(text(node, "city"));
            event.setCountryCode(text(node, "country"));
            event.setStartDate(date(text(node, "start")));
            event.setEndDate(date(text(node, "end")));
            event.setIndustry(text(node, "industry"));
            event.setStatus(Enums.eventStatus(text(node, "status"), EventStatus.OPEN));
            event.setLat(node.path("lat").isMissingNode() ? null : node.path("lat").asDouble());
            event.setLng(node.path("lng").isMissingNode() ? null : node.path("lng").asDouble());
            event.setOrganizer(text(node, "organizer"));
            event.setVenue(text(node, "venue"));
            event.setScale(text(node, "scale"));
            event.setIntro(text(node, "intro"));
            event.setIndustries(listOfStrings(node.path("industries")));
            event.setAgenda(node.path("agenda").isMissingNode()
                ? List.of()
                : objectMapper.convertValue(node.path("agenda"), new TypeReference<List<AgendaItem>>() {}));
            event.setCover(text(node, "cover"));
            eventRepository.save(event);
        }
    }

    private void seedArticles() throws IOException {
        for (JsonNode node : readArray("seed/news.json")) {
            if (articleRepository.existsById(text(node, "id"))) {
                continue;
            }
            Article article = new Article();
            article.setId(text(node, "id"));
            article.setCategory(Enums.articleCategory(text(node, "cat"), ArticleCategory.NEWS));
            article.setTitle(text(node, "title"));
            article.setSummary(text(node, "summary"));
            article.setBody(objectMapper.convertValue(node.path("body"), new TypeReference<List<ArticleBlock>>() {}));
            article.setDate(date(text(node, "date")));
            article.setTop(node.path("top").asBoolean(false));
            article.setHot(node.path("hot").asBoolean(false));
            article.setCover(text(node, "cover"));
            articleRepository.save(article);
        }
    }

    private void seedNotifications() throws IOException {
        for (JsonNode node : readArray("seed/notifications.json")) {
            if (notificationRepository.existsById(text(node, "id"))) {
                continue;
            }
            Notification notification = new Notification();
            notification.setId(text(node, "id"));
            notification.setUser(null);
            notification.setCategory(Enums.notificationCategory(text(node, "cat"), NotificationCategory.ANNOUNCEMENT));
            notification.setTitle(text(node, "title"));
            notification.setLink(text(node, "link"));
            notification.setTime(date(text(node, "time")));
            notification.setRead(!node.path("unread").asBoolean(false));
            notificationRepository.save(notification);
        }
    }

    private void seedInquiries(Map<String, User> buyers, Map<String, SupplierProfile> suppliers, Map<String, Product> products) throws IOException {
        for (JsonNode node : readArray("seed/inquiries.json")) {
            if (inquiryRepository.existsById(text(node, "id"))) {
                continue;
            }
            Inquiry inquiry = new Inquiry();
            inquiry.setId(text(node, "id"));
            inquiry.setBuyer(buyers.getOrDefault(text(node, "buyerCountry"), buyers.get("KZ")));
            inquiry.setSupplier(suppliers.get(text(node, "supplierId")));
            inquiry.setProduct(products.get(text(node, "productId")));
            inquiry.setBuyerCountry(text(node, "buyerCountry"));
            inquiry.setQty(text(node, "qty"));
            inquiry.setTargetPrice(text(node, "targetPrice"));
            inquiry.setMessage(text(node, "message"));
            inquiry.setStatus(Enums.inquiryStatus(text(node, "status"), InquiryStatus.PENDING));
            inquiryRepository.save(inquiry);
        }
    }

    private void seedOrders(Map<String, User> buyers, Map<String, SupplierProfile> suppliers, Map<String, Product> products) throws IOException {
        for (JsonNode node : readArray("seed/orders.json")) {
            if (orderRepository.existsById(text(node, "id"))) {
                continue;
            }
            Order order = new Order();
            order.setId(text(node, "id"));
            order.setBuyer(buyers.getOrDefault(text(node, "buyerCountry"), buyers.get("KZ")));
            order.setSupplier(suppliers.get(text(node, "supplierId")));
            order.setProduct(products.get(text(node, "productId")));
            order.setTitle(text(node, "title"));
            order.setAmount(text(node, "amount"));
            order.setQty(text(node, "qty"));
            order.setBuyerCountry(text(node, "buyerCountry"));
            order.setStage(Enums.orderStage(text(node, "stage"), OrderStage.INQUIRY));
            order.getFlowSteps().addAll(orderFlowFactory.build(order));
            orderRepository.save(order);
        }
    }

    private List<JsonNode> readArray(String path) throws IOException {
        try (InputStream input = new ClassPathResource(path).getInputStream()) {
            List<JsonNode> rows = new ArrayList<>();
            objectMapper.readTree(input).forEach(rows::add);
            return rows;
        }
    }

    private String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isMissingNode() || value.isNull() ? null : value.asText();
    }

    private LocalDate date(String value) {
        return value == null || value.isBlank() ? null : LocalDate.parse(value);
    }

    private List<String> listOfStrings(JsonNode node) {
        if (node == null || !node.isArray()) {
            return List.of();
        }
        List<String> values = new ArrayList<>();
        node.forEach(item -> values.add(item.asText()));
        return values;
    }

    private Map<String, String> mapOfStrings(JsonNode node) {
        Map<String, String> map = new LinkedHashMap<>();
        if (node != null && node.isObject()) {
            node.fields().forEachRemaining(entry -> map.put(entry.getKey(), entry.getValue().asText()));
        }
        return map;
    }
}
