package com.amaclone.api.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WishlistItemDTO {
    private String id;
    private String productId;
    private String name;
    private Double price;
    private Double originalPrice;
    private String image;
    private Double rating;
    private Boolean inStock;
}
