package com.batterywala.controller;

import com.batterywala.entity.Order;
import com.batterywala.entity.OrderItem;
import com.batterywala.repository.*;
import com.lowagie.text.Document;
import com.lowagie.text.Paragraph;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.opencsv.CSVWriter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;
    private final CustomerRepository customerRepository;
    private final EnquiryRepository enquiryRepository;
    private final BookingRepository bookingRepository;
    private final ExchangeRequestRepository exchangeRequestRepository;
    private final WarrantyRequestRepository warrantyRequestRepository;

    public AdminDashboardController(
            OrderRepository orderRepository,
            ProductRepository productRepository,
            InventoryRepository inventoryRepository,
            CustomerRepository customerRepository,
            EnquiryRepository enquiryRepository,
            BookingRepository bookingRepository,
            ExchangeRequestRepository exchangeRequestRepository,
            WarrantyRequestRepository warrantyRequestRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
        this.customerRepository = customerRepository;
        this.enquiryRepository = enquiryRepository;
        this.bookingRepository = bookingRepository;
        this.exchangeRequestRepository = exchangeRequestRepository;
        this.warrantyRequestRepository = warrantyRequestRepository;
    }

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalRevenue", orderRepository.sumValidRevenue());
        stats.put("totalOrders", orderRepository.count());
        stats.put("pendingOrders", orderRepository.countByOrderStatus("PENDING"));
        stats.put("completedOrders", orderRepository.countByOrderStatus("DELIVERED"));
        stats.put("totalProducts", productRepository.count());
        stats.put("lowStockProducts", inventoryRepository.countLowStockItems());
        stats.put("totalCustomers", customerRepository.count());
        long newEnquiries = enquiryRepository.countByStatus("NEW")
                + exchangeRequestRepository.countByStatus("NEW")
                + warrantyRequestRepository.countByStatus("NEW");
        stats.put("newEnquiries", newEnquiries);
        stats.put("pendingBookings", bookingRepository.countByStatusIn(List.of("NEW", "CONFIRMED", "ASSIGNED", "IN_PROGRESS")));

        // Daily sales (last 14 days) from actual orders
        ZoneId zone = ZoneId.of("Asia/Kolkata");
        Instant twoWeeksAgo = LocalDate.now(zone).minusDays(13).atStartOfDay(zone).toInstant();
        List<Order> recentOrders = orderRepository.findBetweenDates(twoWeeksAgo, Instant.now());

        Map<String, BigDecimal> dailyRevenueMap = new LinkedHashMap<>();
        Map<String, Long> dailyOrdersMap = new LinkedHashMap<>();
        DateTimeFormatter dayFmt = DateTimeFormatter.ofPattern("dd MMM");
        for (int i = 13; i >= 0; i--) {
            String label = LocalDate.now(zone).minusDays(i).format(dayFmt);
            dailyRevenueMap.put(label, BigDecimal.ZERO);
            dailyOrdersMap.put(label, 0L);
        }

        Map<String, BigDecimal> categorySales = new LinkedHashMap<>();
        for (Order o : recentOrders) {
            if ("CANCELLED".equals(o.getOrderStatus()) || "REFUNDED".equals(o.getOrderStatus())) continue;
            String dayLabel = o.getCreatedAt().atZone(zone).toLocalDate().format(dayFmt);
            dailyRevenueMap.computeIfPresent(dayLabel, (k, v) -> v.add(o.getTotalAmount()));
            dailyOrdersMap.computeIfPresent(dayLabel, (k, v) -> v + 1);
            for (OrderItem item : o.getItems()) {
                String catName = item.getProduct() != null && item.getProduct().getCategory() != null
                        ? item.getProduct().getCategory().getName()
                        : "Other";
                categorySales.merge(catName, item.getLineTotal(), BigDecimal::add);
            }
        }

        List<Map<String, Object>> dailyChart = new ArrayList<>();
        for (String day : dailyRevenueMap.keySet()) {
            dailyChart.add(Map.of(
                    "date", day,
                    "revenue", dailyRevenueMap.get(day),
                    "orders", dailyOrdersMap.get(day)
            ));
        }

        List<Map<String, Object>> categoryChart = categorySales.entrySet().stream()
                .map(e -> Map.<String, Object>of("category", e.getKey(), "revenue", e.getValue()))
                .toList();

        stats.put("dailySales", dailyChart);
        stats.put("categoryPerformance", categoryChart);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/reports/sales/csv")
    public void exportSalesCsv(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            HttpServletResponse response) throws IOException {
        ZoneId zone = ZoneId.of("Asia/Kolkata");
        LocalDate startDate = (from != null && !from.isBlank()) ? LocalDate.parse(from) : LocalDate.now(zone).minusDays(30);
        LocalDate endDate = (to != null && !to.isBlank()) ? LocalDate.parse(to) : LocalDate.now(zone);

        List<Order> orders = orderRepository.findBetweenDates(
                startDate.atStartOfDay(zone).toInstant(),
                endDate.plusDays(1).atStartOfDay(zone).toInstant()
        );

        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=\"sales-report.csv\"");
        try (CSVWriter writer = new CSVWriter(response.getWriter())) {
            writer.writeNext(new String[]{"Order Number", "Date", "Customer", "Phone", "Area", "Payment", "Status", "Total"});
            for (Order o : orders) {
                writer.writeNext(new String[]{
                        o.getOrderNumber(),
                        o.getCreatedAt().atZone(zone).toLocalDate().toString(),
                        o.getCustomerName(),
                        o.getCustomerPhone(),
                        o.getPuneArea(),
                        o.getPaymentMethod() + " (" + o.getPaymentStatus() + ")",
                        o.getOrderStatus(),
                        o.getTotalAmount().toPlainString()
                });
            }
        }
    }

    @GetMapping("/reports/sales/pdf")
    public void exportSalesPdf(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            HttpServletResponse response) throws IOException {
        ZoneId zone = ZoneId.of("Asia/Kolkata");
        LocalDate startDate = (from != null && !from.isBlank()) ? LocalDate.parse(from) : LocalDate.now(zone).minusDays(30);
        LocalDate endDate = (to != null && !to.isBlank()) ? LocalDate.parse(to) : LocalDate.now(zone);

        List<Order> orders = orderRepository.findBetweenDates(
                startDate.atStartOfDay(zone).toInstant(),
                endDate.plusDays(1).atStartOfDay(zone).toInstant()
        );

        response.setContentType("application/pdf");
        response.setHeader("Content-Disposition", "attachment; filename=\"sales-report.pdf\"");
        Document doc = new Document();
        PdfWriter.getInstance(doc, response.getOutputStream());
        doc.open();
        doc.add(new Paragraph("Sales Report (" + startDate + " to " + endDate + ")"));
        doc.add(new Paragraph(" "));

        PdfPTable table = new PdfPTable(5);
        table.setWidthPercentage(100);
        table.addCell("Order #");
        table.addCell("Date");
        table.addCell("Customer");
        table.addCell("Status");
        table.addCell("Amount (INR)");

        for (Order o : orders) {
            table.addCell(o.getOrderNumber());
            table.addCell(o.getCreatedAt().atZone(zone).toLocalDate().toString());
            table.addCell(o.getCustomerName());
            table.addCell(o.getOrderStatus());
            table.addCell(o.getTotalAmount().toPlainString());
        }
        doc.add(table);
        doc.close();
    }
}
