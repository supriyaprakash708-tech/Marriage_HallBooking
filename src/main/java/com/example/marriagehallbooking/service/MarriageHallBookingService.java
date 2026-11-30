package com.example.marriagehallbooking.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.marriagehallbooking.dto.BookingReportSummary;
import com.example.marriagehallbooking.dto.MonthlyBookingCount;
import com.example.marriagehallbooking.entity.BookingStatus;
import com.example.marriagehallbooking.entity.MarriageHallBooking;
import com.example.marriagehallbooking.exception.BookingConflictException;
import com.example.marriagehallbooking.exception.ResourceNotFoundException;
import com.example.marriagehallbooking.repository.MarriageHallBookingRepository;

@Service
@Transactional
public class MarriageHallBookingService {
    private final MarriageHallBookingRepository repository;
    private static final DateTimeFormatter MONTH_FORMAT = DateTimeFormatter.ofPattern("MMM yyyy");

    public MarriageHallBookingService(MarriageHallBookingRepository repository) {
        this.repository = repository;
    }

    public MarriageHallBooking create(MarriageHallBooking booking) {
        if (repository.existsByHallNameIgnoreCaseAndEventDate(booking.getHallName(), booking.getEventDate())) {
            throw new BookingConflictException("This hall is already booked for " + booking.getEventDate());
        }
        return repository.save(booking);
    }

    @Transactional(readOnly = true)
    public List<MarriageHallBooking> getAll() { return repository.findAll(); }

    @Transactional(readOnly = true)
    public MarriageHallBooking getById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
    }

    public MarriageHallBooking update(Long id, MarriageHallBooking updated) {
        MarriageHallBooking existing = getById(id);
        if (repository.existsByHallNameIgnoreCaseAndEventDateAndBookingIdNot(updated.getHallName(), updated.getEventDate(), id)) {
            throw new BookingConflictException("This hall is already booked for " + updated.getEventDate());
        }
        existing.setCustomerName(updated.getCustomerName());
        existing.setHallName(updated.getHallName());
        existing.setEventDate(updated.getEventDate());
        existing.setHallCapacity(updated.getHallCapacity());
        existing.setRentAmount(updated.getRentAmount());
        existing.setBookingStatus(updated.getBookingStatus());
        return repository.save(existing);
    }

    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("Booking not found with ID: " + id);
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<MarriageHallBooking> searchByCustomer(String name) { return repository.findByCustomerNameContainingIgnoreCase(name); }

    @Transactional(readOnly = true)
    public List<MarriageHallBooking> searchByHall(String name) { return repository.findByHallNameIgnoreCase(name); }

    @Transactional(readOnly = true)
    public List<MarriageHallBooking> betweenDates(LocalDate start, LocalDate end) {
        validateDateRange(start, end);
        return repository.findBookingsBetweenDates(start, end);
    }

    @Transactional(readOnly = true)
    public BookingReportSummary reportSummary(LocalDate start, LocalDate end) {
        List<MarriageHallBooking> rows = betweenDates(start, end);
        long confirmed = rows.stream().filter(b -> b.getBookingStatus() == BookingStatus.CONFIRMED).count();
        long pending = rows.stream().filter(b -> b.getBookingStatus() == BookingStatus.PENDING).count();
        long cancelled = rows.stream().filter(b -> b.getBookingStatus() == BookingStatus.CANCELLED).count();
        BigDecimal revenue = rows.stream()
                .filter(b -> b.getBookingStatus() == BookingStatus.CONFIRMED)
                .map(MarriageHallBooking::getRentAmount)
                .filter(v -> v != null)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        String mostBookedHall = rows.stream()
                .collect(Collectors.groupingBy(MarriageHallBooking::getHallName, Collectors.counting()))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
                .map(Map.Entry::getKey).findFirst().orElse("N/A");

        List<MonthlyBookingCount> monthly = rows.stream()
                .collect(Collectors.groupingBy(b -> YearMonth.from(b.getEventDate()), Collectors.counting()))
                .entrySet().stream().sorted(Map.Entry.comparingByKey())
                .map(e -> new MonthlyBookingCount(e.getKey().format(MONTH_FORMAT), e.getValue()))
                .toList();

        return new BookingReportSummary(start, end, rows.size(), confirmed, pending, cancelled, revenue, mostBookedHall, monthly);
    }

    private void validateDateRange(LocalDate start, LocalDate end) {
        if (start == null || end == null) throw new IllegalArgumentException("Both start date and end date are required");
        if (end.isBefore(start)) throw new IllegalArgumentException("End date must not be before start date");
    }
}
