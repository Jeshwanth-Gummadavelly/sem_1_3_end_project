package com.catalog.core;

import com.catalog.core.model.Category;
import com.catalog.core.model.Product;
import com.catalog.core.repository.CategoryRepository;
import com.catalog.core.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import java.math.BigDecimal;
import java.util.List;

@SpringBootApplication
public class CoreServicesApplication {
    public static void main(String[] args) {
        SpringApplication.run(CoreServicesApplication.class, args);
    }

    @Bean
    CommandLineRunner seed(CategoryRepository categories, ProductRepository products) {
        return args -> {
            Category laptops = findOrCreateCategory(categories, "Laptops", "Portable performance systems");
            Category phones = findOrCreateCategory(categories, "Phones", "Mobile devices and accessories");
            Category audio = findOrCreateCategory(categories, "Audio", "Headphones and speakers");
            Category cameras = findOrCreateCategory(categories, "Cameras", "Photo and video equipment");
            Category wearables = findOrCreateCategory(categories, "Wearables", "Smart devices for health and daily tracking");

            List<Product> catalog = List.of(
                new Product("NOVA-G15", "NovaBook G15 Pro", "Aster", laptops, new BigDecimal("899.00"), 18, 4.7, "RTX graphics, 144Hz display, 16GB RAM", true),
                new Product("ZEN-AIR", "ZenBook Air 14", "Orion", laptops, new BigDecimal("699.00"), 31, 4.5, "Ultra-light metal body, 18 hour battery", true),
                new Product("PIXELUX-9", "Pixelux 9 Camera Phone", "Luma", phones, new BigDecimal("749.00"), 22, 4.8, "Large sensor camera, night mode, 5x zoom", true),
                new Product("MOTO-EDGE", "Moto Edge Studio", "Vento", phones, new BigDecimal("499.00"), 12, 4.3, "OLED display, fast charging, clean Android", true),
                new Product("SONIC-Q7", "SonicQuiet Q7", "Aura", audio, new BigDecimal("249.00"), 44, 4.6, "Adaptive ANC, travel case, 40 hour battery", true),
                new Product("BASS-POD", "BassPod Mini", "Aura", audio, new BigDecimal("89.00"), 0, 4.1, "Pocket speaker, waterproof, rich bass", false),
                new Product("FRAME-X2", "FrameShot X2 Mirrorless", "Kairo", cameras, new BigDecimal("1199.00"), 7, 4.9, "4K video, fast autofocus, creator kit", true),
                new Product("VLOG-CAM", "VlogCam Pocket", "Kairo", cameras, new BigDecimal("349.00"), 19, 4.4, "Flip screen, pocket body, wireless mic support", true),
                new Product("FIT-ORB", "FitOrb Active Watch", "Pulse", wearables, new BigDecimal("179.00"), 26, 4.2, "AMOLED display, GPS, health tracking, 7 day battery", true),
                new Product("TAB-STUDIO", "Tab Studio 11", "Orion", phones, new BigDecimal("429.00"), 16, 4.4, "11 inch display, stylus support, split-screen productivity", true)
            );

            for (Product product : catalog) {
                products.findBySku(product.getSku()).orElseGet(() -> products.save(product));
            }
        };
    }

    private Category findOrCreateCategory(CategoryRepository categories, String name, String description) {
        return categories.findByName(name).orElseGet(() -> categories.save(new Category(name, description)));
    }
}
