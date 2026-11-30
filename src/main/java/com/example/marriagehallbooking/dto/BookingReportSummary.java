package com.example.marriagehallbooking.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record BookingReportSummary(
        LocalDate fromDate,
        LocalDate toDate,
        long totalBookings,
        long confirmedBookings,
        long pendingBookings,
        long cancelledBookings,
        BigDecimal confirmedRevenue,
        String mostBookedHall,
        List<MonthlyBookingCount> monthlyBookings) { }
