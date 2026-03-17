package com.amaclone.api.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categories")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {
    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    private String image;

    @Column(length = 1000)
    private String description;
}
