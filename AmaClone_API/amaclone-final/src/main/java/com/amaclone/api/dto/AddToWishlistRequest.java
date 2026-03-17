package com.amaclone.api.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddToWishlistRequest {
    @NotBlank
    private String productId;
    private String name;
    private Double price;
    private Double originalPrice;
    private String image;
    private Double rating;
    private Boolean inStock;
}
