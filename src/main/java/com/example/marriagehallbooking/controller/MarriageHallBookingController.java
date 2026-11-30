package com.example.marriagehallbooking.controller;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.example.marriagehallbooking.dto.BookingReportSummary;
import com.example.marriagehallbooking.entity.MarriageHallBooking;
import com.example.marriagehallbooking.service.MarriageHallBookingService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/bookings")
@Validated
public class MarriageHallBookingController {
    private final MarriageHallBookingService service;

    public MarriageHallBookingController(MarriageHallBookingService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<MarriageHallBooking> create(@Valid @RequestBody MarriageHallBooking booking) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(booking));
    }
    @GetMapping public List<MarriageHallBooking> getAll() { return service.getAll(); }
    @GetMapping("/{id}") public MarriageHallBooking getById(@PathVariable Long id) { return service.getById(id); }
    @PutMapping("/{id}") public MarriageHallBooking update(@PathVariable Long id, @Valid @RequestBody MarriageHallBooking booking) { return service.update(id, booking); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.noContent().build(); }
    @GetMapping("/search/customer") public List<MarriageHallBooking> searchCustomer(@RequestParam String name) { return service.searchByCustomer(name); }
    @GetMapping("/search/hall") public List<MarriageHallBooking> searchHall(@RequestParam String name) { return service.searchByHall(name); }

    @GetMapping("/search/date-range")
    public List<MarriageHallBooking> dateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return service.betweenDates(startDate, endDate);
    }

    @GetMapping("/reports/summary")
    public BookingReportSummary reportSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return service.reportSummary(startDate, endDate);
    }

    @GetMapping(value = "/reports/csv", produces = "text/csv")
    public ResponseEntity<byte[]> downloadCsv(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<MarriageHallBooking> rows = service.betweenDates(startDate, endDate);
        StringBuilder csv = new StringBuilder("\uFEFFBooking ID,Customer Name,Hall Name,Event Date,Hall Capacity,Rent Amount,Booking Status\r\n");
        for (MarriageHallBooking b : rows) {
            csv.append(b.getBookingId()).append(',')
               .append(csv(b.getCustomerName())).append(',')
               .append(csv(b.getHallName())).append(',')
               .append(b.getEventDate()).append(',')
               .append(b.getHallCapacity()).append(',')
               .append(b.getRentAmount()).append(',')
               .append(b.getBookingStatus()).append("\r\n");
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=marriage-hall-bookings-" + startDate + "-to-" + endDate + ".csv")
                .contentType(new MediaType("text", "csv", StandardCharsets.UTF_8))
                .body(csv.toString().getBytes(StandardCharsets.UTF_8));
    }

    private String csv(String value) {
        String safe = value == null ? "" : value.replace("\"", "\"\"");
        return "\"" + safe + "\"";
    }
}
