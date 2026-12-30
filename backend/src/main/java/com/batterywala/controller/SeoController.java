package com.batterywala.controller;

import com.batterywala.entity.Category;
import com.batterywala.entity.Product;
import com.batterywala.repository.CategoryRepository;
import com.batterywala.repository.ProductRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class SeoController {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    public SeoController(CategoryRepository categoryRepository, ProductRepository productRepository) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
    }

    @GetMapping(value = "/robots.txt", produces = MediaType.TEXT_PLAIN_VALUE)
    public String robots(HttpServletRequest req) {
        String baseUrl = req.getScheme() + "://" + req.getServerName()
                + ((req.getServerPort() != 80 && req.getServerPort() != 443) ? ":" + req.getServerPort() : "");
        return "User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: " + baseUrl + "/sitemap.xml\n";
    }

    @GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
    public String sitemap(HttpServletRequest req) {
        String baseUrl = req.getScheme() + "://" + req.getServerName()
                + ((req.getServerPort() != 80 && req.getServerPort() != 443) ? ":" + req.getServerPort() : "");

        StringBuilder sb = new StringBuilder();
        sb.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        sb.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");

        List<String> staticPaths = List.of(
                "/", "/shop", "/find-battery", "/book-service", "/exchange",
                "/warranty", "/offers", "/about", "/contact",
                "/pune/car-battery-shop", "/pune/bike-battery-shop",
                "/pune/inverter-battery-shop", "/pune/doorstep-battery-installation"
        );
        for (String p : staticPaths) {
            sb.append("  <url><loc>").append(baseUrl).append(p).append("</loc></url>\n");
        }

        for (Category c : categoryRepository.findByActiveTrueOrderByDisplayOrderAscNameAsc()) {
            sb.append("  <url><loc>").append(baseUrl).append("/shop?category=").append(c.getSlug()).append("</loc></url>\n");
        }
        for (Product prod : productRepository.findByActiveTrue(PageRequest.of(0, 500)).getContent()) {
            sb.append("  <url><loc>").append(baseUrl).append("/products/").append(prod.getSlug()).append("</loc></url>\n");
        }

        sb.append("</urlset>");
        return sb.toString();
    }
}
