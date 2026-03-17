package com.amaclone.api.controller;

import com.amaclone.api.entity.Product;
import com.amaclone.api.entity.User;
import com.amaclone.api.service.ProductService;
import com.amaclone.api.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Products", description = "Product catalogue — public to read, SELLER role required to list/manage")
@RequestMapping("/api/products")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ProductController {

    private final ProductService productService;
    private final UserService userService;

    // ── PUBLIC ────────────────────────────────────────────────────────────────

    @GetMapping
    @Operation(summary = "Get all products [public] — ?search=, ?categoryId=, ?brand=, ?minPrice=, ?maxPrice=, ?inStock=, ?sellerId=")
    public ResponseEntity<List<Product>> getAllProducts(
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Boolean inStock,
            @RequestParam(required = false) String sellerId) {
        if (sellerId != null)   return ResponseEntity.ok(productService.findBySellerId(sellerId));
        if (categoryId != null) return ResponseEntity.ok(productService.findByCategoryId(categoryId));
        if (brand != null)      return ResponseEntity.ok(productService.findByBrand(brand));
        if (search != null)     return ResponseEntity.ok(productService.search(search));
        if (minPrice != null && maxPrice != null) return ResponseEntity.ok(productService.findByPriceRange(minPrice, maxPrice));
        if (Boolean.TRUE.equals(inStock))         return ResponseEntity.ok(productService.findInStock());
        return ResponseEntity.ok(productService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID [public]")
    public ResponseEntity<Product> getProductById(@PathVariable String id) {
        return productService.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{categoryId}")
    @Operation(summary = "Get products by category [public]")
    public ResponseEntity<List<Product>> getProductsByCategory(@PathVariable String categoryId) {
        return ResponseEntity.ok(productService.findByCategoryId(categoryId));
    }

    // ── SELLER — manage own listings ──────────────────────────────────────────

    @GetMapping("/my-listings")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get all products listed by the logged-in seller [SELLER only]")
    public ResponseEntity<List<Product>> getMyListings(@AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveUser(userDetails);
        return ResponseEntity.ok(productService.findBySellerId(user.getId()));
    }

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "List a new product [SELLER only — you become the seller]")
    public ResponseEntity<Product> createProduct(
            @RequestBody Product product,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = resolveUser(userDetails);
        if (product.getId() == null || product.getId().isBlank()) {
            product.setId(UUID.randomUUID().toString());
        }
        product.setSellerId(user.getId());
        return ResponseEntity.ok(productService.save(product));
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update a product [SELLER — only the listing owner]")
    public ResponseEntity<Product> updateProduct(
            @PathVariable String id,
            @RequestBody Product product,
            @AuthenticationPrincipal UserDetails userDetails) {
        Product existing = productService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        enforceOwnership(existing, userDetails);
        product.setId(id);
        product.setSellerId(existing.getSellerId());
        return ResponseEntity.ok(productService.save(product));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete a product [SELLER — only the listing owner]")
    public ResponseEntity<Void> deleteProduct(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Product existing = productService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        enforceOwnership(existing, userDetails);
        productService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private User resolveUser(UserDetails userDetails) {
        return userService.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void enforceOwnership(Product product, UserDetails userDetails) {
        User user = resolveUser(userDetails);
        if (product.getSellerId() == null || !product.getSellerId().equals(user.getId())) {
            throw new AccessDeniedException("You can only edit or delete your own product listings");
        }
    }
}
