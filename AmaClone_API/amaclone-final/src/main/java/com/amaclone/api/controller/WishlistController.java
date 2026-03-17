package com.amaclone.api.controller;

import com.amaclone.api.dto.AddToWishlistRequest;
import com.amaclone.api.dto.WishlistItemDTO;
import com.amaclone.api.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Wishlist", description = "Saved wishlist — requires JWT token")
@SecurityRequirement(name = "bearerAuth")
public class WishlistController {

    private final WishlistService wishlistService;

    @Operation(summary = "Get wishlist")
    @GetMapping
    public ResponseEntity<List<WishlistItemDTO>> getWishlist(@AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(wishlistService.getWishlist(userDetails.getUsername()));
    }

    @Operation(summary = "Add item to wishlist", description = "Ignored if the product is already in the wishlist")
    @PostMapping
    public ResponseEntity<WishlistItemDTO> addToWishlist(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AddToWishlistRequest request) {
        return ResponseEntity.ok(wishlistService.addToWishlist(userDetails.getUsername(), request));
    }

    @Operation(summary = "Remove item from wishlist")
    @DeleteMapping("/{productId}")
    public ResponseEntity<Void> removeFromWishlist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String productId) {
        wishlistService.removeFromWishlist(userDetails.getUsername(), productId);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Check if product is in wishlist")
    @GetMapping("/{productId}/check")
    public ResponseEntity<Map<String, Boolean>> checkWishlist(
            @AuthenticationPrincipal UserDetails userDetails,
            @PathVariable String productId) {
        return ResponseEntity.ok(Map.of("inWishlist",
                wishlistService.isInWishlist(userDetails.getUsername(), productId)));
    }
}
