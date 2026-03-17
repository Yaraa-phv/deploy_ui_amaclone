package com.amaclone.api.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {
    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonIgnore
    private String password;

    private String avatar;
    private String phone;
    private String memberSince;

    /**
     * ROLE_CUSTOMER — browse, buy, wishlist, cart, write reviews, own profile
     * ROLE_SELLER   — everything above PLUS list/manage own products & categories
     */
    @Column(nullable = false)
    @Builder.Default
    private String role = "ROLE_CUSTOMER";

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.EAGER, orphanRemoval = true)
    @JsonManagedReference
    private List<Address> addresses;
}
