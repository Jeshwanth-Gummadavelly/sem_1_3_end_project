package com.catalog.core.service;

import com.catalog.core.model.Product;
import com.catalog.core.repository.ProductRepository;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {
    private final ProductRepository products;

    public ProductService(ProductRepository products) {
        this.products = products;
    }

    public List<Product> findProducts(String category, String brand, BigDecimal minPrice, BigDecimal maxPrice, Boolean inStock, String q) {
        Specification<Product> spec = Specification.where(activeOnly())
            .and(matchesCategory(category))
            .and(matchesBrand(brand))
            .and(priceAtLeast(minPrice))
            .and(priceAtMost(maxPrice))
            .and(stockStatus(inStock))
            .and(matchesQuery(q));

        return products.findAll(spec);
    }

    public Product getProduct(Long id) {
        return products.findById(id).orElseThrow(() -> new IllegalArgumentException("Product not found: " + id));
    }

    public List<Product> findByIds(List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        return products.findAllById(ids);
    }

    private Specification<Product> activeOnly() {
        return (root, query, cb) -> cb.isTrue(root.get("active"));
    }

    private Specification<Product> matchesCategory(String category) {
        return (root, query, cb) -> {
            if (category == null || category.isBlank()) {
                return cb.conjunction();
            }
            root.fetch("category", JoinType.LEFT);
            return cb.equal(cb.lower(root.get("category").get("name")), category.toLowerCase());
        };
    }

    private Specification<Product> matchesBrand(String brand) {
        return (root, query, cb) -> brand == null || brand.isBlank()
            ? cb.conjunction()
            : cb.equal(cb.lower(root.get("brand")), brand.toLowerCase());
    }

    private Specification<Product> priceAtLeast(BigDecimal minPrice) {
        return (root, query, cb) -> minPrice == null ? cb.conjunction() : cb.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    private Specification<Product> priceAtMost(BigDecimal maxPrice) {
        return (root, query, cb) -> maxPrice == null ? cb.conjunction() : cb.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    private Specification<Product> stockStatus(Boolean inStock) {
        return (root, query, cb) -> {
            if (inStock == null) {
                return cb.conjunction();
            }
            return inStock ? cb.greaterThan(root.get("stockQuantity"), 0) : cb.equal(root.get("stockQuantity"), 0);
        };
    }

    private Specification<Product> matchesQuery(String q) {
        return (root, query, cb) -> {
            if (q == null || q.isBlank()) {
                return cb.conjunction();
            }
            String like = "%" + q.toLowerCase() + "%";
            return cb.or(
                cb.like(cb.lower(root.get("name")), like),
                cb.like(cb.lower(root.get("brand")), like),
                cb.like(cb.lower(root.get("attributes")), like)
            );
        };
    }
}

