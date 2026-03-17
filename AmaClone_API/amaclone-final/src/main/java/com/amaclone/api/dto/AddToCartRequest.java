package com.amaclone.api.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AddToCartRequest {
    @NotBlank
    private String productId;
    private String name;
    private Double price;
    private String image;
    private Boolean inStock;
    @Min(1)
    private Integer quantity = 1;
}
