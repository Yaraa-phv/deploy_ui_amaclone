package com.amaclone.api.service;

import com.amaclone.api.entity.Review;
import com.amaclone.api.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ReviewService {
    private final ReviewRepository reviewRepository;

    public List<Review> findAll() {
        return reviewRepository.findAll();
    }

    public Optional<Review> findById(String id) {
        return reviewRepository.findById(id);
    }

    public List<Review> findByProductId(String productId) {
        return reviewRepository.findByProductIdOrderByDateDesc(productId);
    }

    public Review save(Review review) {
        return reviewRepository.save(review);
    }

    public void deleteById(String id) {
        reviewRepository.deleteById(id);
    }
}
