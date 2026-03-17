package com.amaclone.api.controller;

import com.amaclone.api.entity.Review;
import com.amaclone.api.service.ReviewService;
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

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Reviews", description = "Product reviews — public to read, login required to write/edit/delete own review")
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class ReviewController {

    private final ReviewService reviewService;
    private final UserService userService;

    // ── PUBLIC ────────────────────────────────────────────────────────────────

    @GetMapping
    @Operation(summary = "Get all reviews [public]")
    public ResponseEntity<List<Review>> getAllReviews() {
        return ResponseEntity.ok(reviewService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get review by ID [public]")
    public ResponseEntity<Review> getReviewById(@PathVariable String id) {
        return reviewService.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/product/{productId}")
    @Operation(summary = "Get reviews for a product [public]")
    public ResponseEntity<List<Review>> getReviewsByProductId(@PathVariable String productId) {
        return ResponseEntity.ok(reviewService.findByProductId(productId));
    }

    // ── ANY LOGGED-IN USER (CUSTOMER or SELLER) ───────────────────────────────

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create a review [login required — CUSTOMER or SELLER]")
    public ResponseEntity<Review> createReview(
            @RequestBody Review review,
            @AuthenticationPrincipal UserDetails userDetails) {
        if (review.getUserName() == null || review.getUserName().isBlank()) {
            userService.findByEmail(userDetails.getUsername())
                .ifPresent(u -> review.setUserName(u.getName()));
        }
        if (review.getId() == null || review.getId().isBlank()) {
            review.setId(UUID.randomUUID().toString());
        }
        if (review.getDate() == null || review.getDate().isBlank()) {
            review.setDate(LocalDate.now().toString());
        }
        return ResponseEntity.ok(reviewService.save(review));
    }

    @PutMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Update a review [login required — only the review author]")
    public ResponseEntity<Review> updateReview(
            @PathVariable String id,
            @RequestBody Review review,
            @AuthenticationPrincipal UserDetails userDetails) {
        Review existing = reviewService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        String loggedInName = userService.findByEmail(userDetails.getUsername())
            .map(u -> u.getName()).orElse("");
        if (!existing.getUserName().equals(loggedInName)) {
            throw new AccessDeniedException("You can only edit your own reviews");
        }
        review.setId(id);
        return ResponseEntity.ok(reviewService.save(review));
    }

    @DeleteMapping("/{id}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Delete a review [login required — only the review author]")
    public ResponseEntity<Void> deleteReview(
            @PathVariable String id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Review existing = reviewService.findById(id).orElse(null);
        if (existing == null) return ResponseEntity.notFound().build();
        String loggedInName = userService.findByEmail(userDetails.getUsername())
            .map(u -> u.getName()).orElse("");
        if (!existing.getUserName().equals(loggedInName)) {
            throw new AccessDeniedException("You can only delete your own reviews");
        }
        reviewService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
