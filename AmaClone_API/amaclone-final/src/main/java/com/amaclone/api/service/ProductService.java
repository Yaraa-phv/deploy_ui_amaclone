package com.amaclone.api.service;

import com.amaclone.api.entity.Product;
import com.amaclone.api.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;

    public List<Product> findAll()                                          { return productRepository.findAll(); }
    public Optional<Product> findById(String id)                           { return productRepository.findById(id); }
    public List<Product> findByCategoryId(String categoryId)               { return productRepository.findByCategoryId(categoryId); }
    public List<Product> findByBrand(String brand)                         { return productRepository.findByBrand(brand); }
    public List<Product> search(String query)                              { return productRepository.findByNameContainingIgnoreCase(query); }
    public List<Product> findByPriceRange(Double min, Double max)          { return productRepository.findByPriceBetween(min, max); }
    public List<Product> findInStock()                                     { return productRepository.findByInStockTrue(); }
    public List<Product> findBySellerId(String sellerId)                   { return productRepository.findBySellerId(sellerId); }
    public Product save(Product product)                                   { return productRepository.save(product); }
    public void deleteById(String id)                                      { productRepository.deleteById(id); }
}
