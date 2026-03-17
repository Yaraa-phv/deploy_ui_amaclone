package com.amaclone.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "reviews")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {
    @Id
    private String id;

    @Column(nullable = false)
    private String productId;

    private String userName;

    @Column(nullable = false)
    private Integer rating;

    private String title;

    @Column(length = 2000)
    private String comment;

    private String date;

    private Boolean verified;

    private Integer helpful;
}
