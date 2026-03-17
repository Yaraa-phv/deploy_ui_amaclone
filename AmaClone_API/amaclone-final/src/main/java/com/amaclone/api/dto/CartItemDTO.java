package com.amaclone.api.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItemDTO {
    private String id;
    private String productId;
    private String name;
    private Double price;
    private String image;
    private Boolean inStock;
    private Integer quantity;
}
