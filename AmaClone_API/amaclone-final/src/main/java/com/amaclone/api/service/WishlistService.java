package com.amaclone.api.service;

import com.amaclone.api.dto.AddToWishlistRequest;
import com.amaclone.api.dto.WishlistItemDTO;
import com.amaclone.api.entity.WishlistItem;
import com.amaclone.api.repository.WishlistItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WishlistService {

    private final WishlistItemRepository wishlistItemRepository;

    public List<WishlistItemDTO> getWishlist(String userId) {
        return wishlistItemRepository.findByUserId(userId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public WishlistItemDTO addToWishlist(String userId, AddToWishlistRequest request) {
        if (wishlistItemRepository.existsByUserIdAndProductId(userId, request.getProductId())) {
            return wishlistItemRepository.findByUserIdAndProductId(userId, request.getProductId())
                    .map(this::toDTO).orElseThrow();
        }
        WishlistItem item = WishlistItem.builder()
                .userId(userId)
                .productId(request.getProductId())
                .name(request.getName())
                .price(request.getPrice())
                .originalPrice(request.getOriginalPrice())
                .image(request.getImage())
                .rating(request.getRating())
                .inStock(request.getInStock())
                .build();
        return toDTO(wishlistItemRepository.save(item));
    }

    @Transactional
    public void removeFromWishlist(String userId, String productId) {
        wishlistItemRepository.deleteByUserIdAndProductId(userId, productId);
    }

    public boolean isInWishlist(String userId, String productId) {
        return wishlistItemRepository.existsByUserIdAndProductId(userId, productId);
    }

    private WishlistItemDTO toDTO(WishlistItem item) {
        return WishlistItemDTO.builder()
                .id(item.getId())
                .productId(item.getProductId())
                .name(item.getName())
                .price(item.getPrice())
                .originalPrice(item.getOriginalPrice())
                .image(item.getImage())
                .rating(item.getRating())
                .inStock(item.getInStock())
                .build();
    }
}
