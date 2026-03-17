package com.amaclone.api.dto;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {
    private String id;
    private String name;
    private String email;
    private String avatar;
    private String phone;
    private String memberSince;
    private String role;
    private List<AddressDTO> addresses;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AddressDTO {
        private String id;
        private Boolean isDefault;
        private String name;
        private String street;
        private String city;
        private String state;
        private String zip;
        private String country;
        private String phone;
    }
}
