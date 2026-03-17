package com.amaclone.api.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrderDTO {
    private String id;
    private String date;
    private String status;
    private Double total;
    private String userId;
    private List<OrderItemDTO> items;
    private ShippingAddressDTO shippingAddress;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class OrderItemDTO {
        private String productId;
        private String name;
        private Integer quantity;
        private Double price;
        private String image;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class ShippingAddressDTO {
        private String name;
        private String street;
        private String city;
        private String state;
        private String zip;
        private String country;
    }
}
