package com.amaclone.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {
    @NotBlank
    private String name;

    @Email
    @NotBlank
    private String email;

    @NotBlank
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private String phone;

    /**
     * Must be either "ROLE_CUSTOMER" or "ROLE_SELLER".
     * Defaults to ROLE_CUSTOMER if not provided.
     */
    @Pattern(regexp = "ROLE_CUSTOMER|ROLE_SELLER",
             message = "Role must be either ROLE_CUSTOMER or ROLE_SELLER")
    private String role = "ROLE_CUSTOMER";
}
