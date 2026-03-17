package com.amaclone.api.service;

import com.amaclone.api.dto.AddToCartRequest;
import com.amaclone.api.dto.CartItemDTO;
import com.amaclone.api.entity.CartItem;
import com.amaclone.api.repository.CartItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartItemRepository cartItemRepository;

    public List<CartItemDTO> getCart(String userId) {
        return cartItemRepository.findByUserId(userId).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CartItemDTO addToCart(String userId, AddToCartRequest request) {
        CartItem item = cartItemRepository
                .findByUserIdAndProductId(userId, request.getProductId())
                .orElse(CartItem.builder()
                        .userId(userId)
                        .productId(request.getProductId())
                        .name(request.getName())
                        .price(request.getPrice())
                        .image(request.getImage())
                        .inStock(request.getInStock())
                        .quantity(0)
                        .build());
        item.setQuantity(item.getQuantity() + request.getQuantity());
        return toDTO(cartItemRepository.save(item));
    }

    @Transactional
    public CartItemDTO updateQuantity(String userId, String productId, int quantity) {
        CartItem item = cartItemRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        if (quantity <= 0) {
            cartItemRepository.delete(item);
            return null;
        }
        item.setQuantity(quantity);
        return toDTO(cartItemRepository.save(item));
    }

    @Transactional
    public void removeFromCart(String userId, String productId) {
        cartItemRepository.findByUserIdAndProductId(userId, productId)
                .ifPresent(cartItemRepository::delete);
    }

    @Transactional
    public void clearCart(String userId) {
        cartItemRepository.deleteByUserId(userId);
    }

    private CartItemDTO toDTO(CartItem item) {
        return CartItemDTO.builder()
                .id(item.getId())
                .productId(item.getProductId())
                .name(item.getName())
                .price(item.getPrice())
                .image(item.getImage())
                .inStock(item.getInStock())
                .quantity(item.getQuantity())
                .build();
    }
}
