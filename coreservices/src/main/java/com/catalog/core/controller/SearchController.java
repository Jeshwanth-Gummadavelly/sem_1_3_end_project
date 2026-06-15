package com.catalog.core.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.catalog.core.model.Product;
import com.catalog.core.repository.ProductRepository;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "http://localhost:3100")
public class SearchController {

    private final ProductRepository productRepository;

    public SearchController(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @PostMapping
    public ResponseEntity<List<Product>> search(@RequestBody Map<String, Object> request) {
        String query = String.valueOf(request.getOrDefault("query", "")).toLowerCase();

        List<Product> products = productRepository.findAll()
                .stream()
                .filter(product -> {
                    String name = product.getName() == null ? "" : product.getName();
                    String brand = product.getBrand() == null ? "" : product.getBrand();
                    String category = product.getCategory() == null ? "" : product.getCategory().getName();
                    String attributes = product.getAttributes() == null ? "" : product.getAttributes();

                    return name.toLowerCase().contains(query)
                            || brand.toLowerCase().contains(query)
                            || category.toLowerCase().contains(query)
                            || attributes.toLowerCase().contains(query);
                })
                .toList();

        return ResponseEntity.ok(products);
    }
}