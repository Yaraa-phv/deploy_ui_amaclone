package com.amaclone.api.config;

import com.amaclone.api.entity.*;
import com.amaclone.api.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ReviewRepository reviewRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Only seed if database is empty — safe to run on every restart
        if (categoryRepository.count() == 0) {
            initCategories();
            initProducts();
            System.out.println("✅ Categories and products seeded.");
        }
        if (userRepository.count() == 0) {
            initUsers();
            System.out.println("✅ Demo user seeded.");
        }
        if (reviewRepository.count() == 0) {
            initReviews();
            System.out.println("✅ Reviews seeded.");
        }
        if (orderRepository.count() == 0) {
            initOrders();
            System.out.println("✅ Orders seeded.");
        }

        System.out.println("🚀 AmaClone API is ready.");
        System.out.println("📧 Customer login : john.doe@example.com  / password123");
        System.out.println("🛒 Seller login   : jane.smith@example.com / password123");
    }

    private void initCategories() {
        List<Category> categories = Arrays.asList(
            Category.builder().id("electronics").name("Electronics")
                .image("https://images.pexels.com/photos/356056/pexels-photo-356056.jpeg")
                .description("Latest gadgets and electronic devices").build(),
            Category.builder().id("furniture").name("Furniture")
                .image("https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg")
                .description("Stylish furniture for your home and office").build(),
            Category.builder().id("fashion").name("Fashion")
                .image("https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg")
                .description("Trendy clothing and accessories").build(),
            Category.builder().id("food").name("Food & Beverages")
                .image("https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg")
                .description("Organic and gourmet food products").build(),
            Category.builder().id("sports").name("Sports & Outdoors")
                .image("https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg")
                .description("Fitness equipment and outdoor gear").build(),
            Category.builder().id("books").name("Books")
                .image("https://images.pexels.com/photos/159711/books-bookstore-book-reading-159711.jpeg")
                .description("Bestsellers and educational books").build()
        );
        categoryRepository.saveAll(categories);
    }

    private void initProducts() {
        List<Product> products = Arrays.asList(
            Product.builder().id("1").name("Premium Wireless Headphones").price(299.99).originalPrice(399.99)
                .category("Electronics").categoryId("electronics").rating(4.5).reviews(1234)
                .image("https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg",
                    "https://images.pexels.com/photos/8000618/pexels-photo-8000618.jpeg",
                    "https://images.pexels.com/photos/3587478/pexels-photo-3587478.jpeg"))
                .description("Experience premium sound quality with these wireless over-ear headphones featuring active noise cancellation, 30-hour battery life, and premium comfort padding.")
                .features(Arrays.asList("Active Noise Cancellation","30-hour battery life","Premium comfort padding","Bluetooth 5.0","Fast charging support"))
                .inStock(true).brand("AudioPro").build(),
            Product.builder().id("2").name("Smart Watch Series 5").price(399.99).originalPrice(499.99)
                .category("Electronics").categoryId("electronics").rating(4.7).reviews(2341)
                .image("https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg",
                    "https://images.pexels.com/photos/393047/pexels-photo-393047.jpeg"))
                .description("Stay connected with this advanced smartwatch featuring health tracking, GPS, water resistance, and seamless smartphone integration.")
                .features(Arrays.asList("Heart rate monitoring","GPS tracking","Water resistant up to 50m","7-day battery life","Fitness tracking"))
                .inStock(true).brand("TechTime").build(),
            Product.builder().id("3").name("Professional DSLR Camera").price(1299.99).originalPrice(1599.99)
                .category("Electronics").categoryId("electronics").rating(4.8).reviews(567)
                .image("https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/90946/pexels-photo-90946.jpeg",
                    "https://images.pexels.com/photos/51383/photo-camera-subject-photographer-51383.jpeg"))
                .description("Capture stunning photos with this professional-grade DSLR camera featuring a 24MP sensor, 4K video recording, and advanced autofocus system.")
                .features(Arrays.asList("24MP full-frame sensor","4K video recording","Advanced autofocus","Weather-sealed body","Dual card slots"))
                .inStock(true).brand("PhotoMax").build(),
            Product.builder().id("4").name("Ergonomic Office Chair").price(349.99).originalPrice(449.99)
                .category("Furniture").categoryId("furniture").rating(4.6).reviews(892)
                .image("https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg",
                    "https://images.pexels.com/photos/667838/pexels-photo-667838.jpeg"))
                .description("Work comfortably all day with this premium ergonomic office chair featuring adjustable lumbar support, armrests, and breathable mesh back.")
                .features(Arrays.asList("Adjustable lumbar support","Breathable mesh back","360-degree swivel","Height adjustable","Weight capacity: 300 lbs"))
                .inStock(true).brand("ComfortSeating").build(),
            Product.builder().id("5").name("Modern Coffee Table").price(199.99).originalPrice(279.99)
                .category("Furniture").categoryId("furniture").rating(4.4).reviews(445)
                .image("https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg",
                    "https://images.pexels.com/photos/1350789/pexels-photo-1350789.jpeg"))
                .description("Elevate your living room with this sleek modern coffee table featuring a tempered glass top and solid wood legs.")
                .features(Arrays.asList("Tempered glass top","Solid wood legs","Easy assembly","Dimensions: 48 x 24 x 18 inches","Weight: 45 lbs"))
                .inStock(true).brand("ModernHome").build(),
            Product.builder().id("6").name("Luxury Leather Handbag").price(249.99).originalPrice(349.99)
                .category("Fashion").categoryId("fashion").rating(4.7).reviews(678)
                .image("https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg",
                    "https://images.pexels.com/photos/1103970/pexels-photo-1103970.jpeg"))
                .description("Carry your essentials in style with this genuine leather handbag featuring multiple compartments and a detachable shoulder strap.")
                .features(Arrays.asList("Genuine leather","Multiple compartments","Detachable shoulder strap","Gold-tone hardware","Dust bag included"))
                .inStock(true).brand("LuxeStyle").build(),
            Product.builder().id("7").name("Men's Casual Sneakers").price(89.99).originalPrice(129.99)
                .category("Fashion").categoryId("fashion").rating(4.5).reviews(1123)
                .image("https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg",
                    "https://images.pexels.com/photos/1240892/pexels-photo-1240892.jpeg"))
                .description("Step out in comfort and style with these versatile casual sneakers featuring breathable mesh and cushioned sole.")
                .features(Arrays.asList("Breathable mesh upper","Cushioned insole","Rubber sole","Available in multiple colors","Lightweight design"))
                .inStock(true).brand("UrbanStep").build(),
            Product.builder().id("8").name("Organic Green Tea Set").price(24.99).originalPrice(34.99)
                .category("Food & Beverages").categoryId("food").rating(4.8).reviews(2456)
                .image("https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg",
                    "https://images.pexels.com/photos/1417945/pexels-photo-1417945.jpeg"))
                .description("Enjoy the pure taste of organic green tea with this premium collection featuring 100 tea bags of various flavors.")
                .features(Arrays.asList("100% organic","100 tea bags","Multiple flavors","No artificial additives","Eco-friendly packaging"))
                .inStock(true).brand("PureLeaf").build(),
            Product.builder().id("9").name("Yoga Mat Premium").price(49.99).originalPrice(69.99)
                .category("Sports & Outdoors").categoryId("sports").rating(4.6).reviews(789)
                .image("https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/3822621/pexels-photo-3822621.jpeg",
                    "https://images.pexels.com/photos/4056535/pexels-photo-4056535.jpeg"))
                .description("Practice yoga in comfort with this premium non-slip yoga mat featuring extra cushioning and eco-friendly materials.")
                .features(Arrays.asList("Non-slip surface","Extra thick 6mm","Eco-friendly TPE material","Includes carrying strap","Easy to clean"))
                .inStock(true).brand("ZenFit").build(),
            Product.builder().id("10").name("Dumbbells Set").price(149.99).originalPrice(199.99)
                .category("Sports & Outdoors").categoryId("sports").rating(4.7).reviews(534)
                .image("https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/3757376/pexels-photo-3757376.jpeg",
                    "https://images.pexels.com/photos/3490348/pexels-photo-3490348.jpeg"))
                .description("Build strength at home with this adjustable dumbbell set featuring multiple weight options and a compact storage rack.")
                .features(Arrays.asList("Adjustable weights 5-50 lbs","Compact storage rack","Anti-roll design","Durable construction","Easy weight adjustment"))
                .inStock(true).brand("PowerFit").build(),
            Product.builder().id("11").name("Smart Home Security Camera").price(129.99).originalPrice(179.99)
                .category("Electronics").categoryId("electronics").rating(4.5).reviews(1876)
                .image("https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/430208/pexels-photo-430208.jpeg"))
                .description("Keep your home secure with this smart security camera featuring 1080p HD video, night vision, and motion detection.")
                .features(Arrays.asList("1080p HD video","Night vision","Motion detection alerts","Two-way audio","Cloud storage compatible"))
                .inStock(true).brand("SecureHome").build(),
            Product.builder().id("12").name("Minimalist Desk Lamp").price(39.99).originalPrice(59.99)
                .category("Furniture").categoryId("furniture").rating(4.4).reviews(321)
                .image("https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg")
                .images(Arrays.asList("https://images.pexels.com/photos/1112598/pexels-photo-1112598.jpeg"))
                .description("Illuminate your workspace with this sleek LED desk lamp featuring adjustable brightness and color temperature.")
                .features(Arrays.asList("LED energy efficient","Adjustable brightness","Multiple color temperatures","USB charging port","Touch control"))
                .inStock(true).brand("BrightSpace").build()
        );
        productRepository.saveAll(products);
    }

        private void initUsers() {
        // Demo CUSTOMER account
        User customer = User.builder()
            .id("user-001").name("John Doe").email("john.doe@example.com")
            .password(passwordEncoder.encode("password123"))
            .avatar("https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg")
            .phone("+1 (555) 123-4567").memberSince("2023-01-15")
            .role("ROLE_CUSTOMER")
            .addresses(new ArrayList<>()).build();

        Address addr1 = Address.builder().id("addr-001").isDefault(true).name("John Doe")
            .street("123 Main St").city("New York").state("NY").zip("10001").country("USA")
            .phone("+1 (555) 123-4567").user(customer).build();
        Address addr2 = Address.builder().id("addr-002").isDefault(false).name("John Doe")
            .street("456 Oak Avenue").city("Brooklyn").state("NY").zip("11201").country("USA")
            .phone("+1 (555) 987-6543").user(customer).build();
        customer.getAddresses().add(addr1);
        customer.getAddresses().add(addr2);
        userRepository.save(customer);

        // Demo SELLER account
        User seller = User.builder()
            .id("user-002").name("Jane Smith").email("jane.smith@example.com")
            .password(passwordEncoder.encode("password123"))
            .avatar("https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg")
            .phone("+1 (555) 987-0001").memberSince("2023-03-10")
            .role("ROLE_SELLER")
            .addresses(new ArrayList<>()).build();
        userRepository.save(seller);
    }

    private void initReviews() {
        List<Review> reviews = Arrays.asList(
            Review.builder().id("r1").productId("1").userName("John Smith").rating(5)
                .title("Excellent sound quality!").comment("These headphones are amazing! The noise cancellation works perfectly and the battery lasts forever. Highly recommend!")
                .date("2024-01-15").verified(true).helpful(234).build(),
            Review.builder().id("r2").productId("1").userName("Sarah Johnson").rating(4)
                .title("Great but a bit heavy").comment("Sound quality is excellent and the ANC is top-notch. Only downside is they're a bit heavy for long sessions.")
                .date("2024-01-10").verified(true).helpful(89).build(),
            Review.builder().id("r3").productId("1").userName("Mike Davis").rating(5)
                .title("Best purchase this year").comment("Worth every penny. The comfort, sound quality, and battery life are all exceptional.")
                .date("2024-01-05").verified(true).helpful(156).build(),
            Review.builder().id("r4").productId("2").userName("Emma Wilson").rating(5)
                .title("Perfect fitness companion").comment("Tracks everything I need and syncs perfectly with my phone. Love the design!")
                .date("2024-01-18").verified(true).helpful(312).build(),
            Review.builder().id("r5").productId("2").userName("David Brown").rating(4)
                .title("Great features").comment("Does everything it promises. Battery life could be better but overall very satisfied.")
                .date("2024-01-12").verified(true).helpful(145).build(),
            Review.builder().id("r6").productId("3").userName("Robert Taylor").rating(5)
                .title("Professional quality").comment("As a professional photographer, this camera meets all my needs. Image quality is stunning!")
                .date("2024-01-20").verified(true).helpful(421).build(),
            Review.builder().id("r7").productId("4").userName("Lisa Anderson").rating(5)
                .title("Back pain gone!").comment("After switching to this chair, my back pain has significantly reduced. Great investment!")
                .date("2024-01-16").verified(true).helpful(267).build(),
            Review.builder().id("r8").productId("5").userName("Tom Harris").rating(4)
                .title("Nice design").comment("Looks great in my living room. Assembly was easy and it's very sturdy.")
                .date("2024-01-14").verified(true).helpful(98).build(),
            Review.builder().id("r9").productId("6").userName("Jennifer Lee").rating(5)
                .title("Luxury at its best").comment("The leather quality is exceptional. Worth every dollar!")
                .date("2024-01-19").verified(true).helpful(189).build()
        );
        reviewRepository.saveAll(reviews);
    }

    private void initOrders() {
        Order order1 = Order.builder()
            .id("ORD-2024-001").date("2024-01-15").status("Delivered").total(299.99).userId("user-001")
            .shippingName("John Doe").shippingStreet("123 Main St").shippingCity("New York")
            .shippingState("NY").shippingZip("10001").shippingCountry("USA")
            .items(new ArrayList<>()).build();
        order1.getItems().add(OrderItem.builder().productId("1").name("Premium Wireless Headphones")
            .quantity(1).price(299.99).image("https://images.pexels.com/photos/3825517/pexels-photo-3825517.jpeg")
            .order(order1).build());

        Order order2 = Order.builder()
            .id("ORD-2024-002").date("2024-01-10").status("Shipped").total(549.98).userId("user-001")
            .shippingName("John Doe").shippingStreet("123 Main St").shippingCity("New York")
            .shippingState("NY").shippingZip("10001").shippingCountry("USA")
            .items(new ArrayList<>()).build();
        order2.getItems().add(OrderItem.builder().productId("4").name("Ergonomic Office Chair")
            .quantity(1).price(349.99).image("https://images.pexels.com/photos/1957478/pexels-photo-1957478.jpeg")
            .order(order2).build());
        order2.getItems().add(OrderItem.builder().productId("5").name("Modern Coffee Table")
            .quantity(1).price(199.99).image("https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg")
            .order(order2).build());

        Order order3 = Order.builder()
            .id("ORD-2024-003").date("2024-01-05").status("Processing").total(89.99).userId("user-001")
            .shippingName("John Doe").shippingStreet("123 Main St").shippingCity("New York")
            .shippingState("NY").shippingZip("10001").shippingCountry("USA")
            .items(new ArrayList<>()).build();
        order3.getItems().add(OrderItem.builder().productId("7").name("Men's Casual Sneakers")
            .quantity(1).price(89.99).image("https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg")
            .order(order3).build());

        orderRepository.saveAll(Arrays.asList(order1, order2, order3));
    }
}
