package com.example.marriagehallbooking.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.marriagehallbooking.entity.MarriageHallBooking;

public interface MarriageHallBookingRepository extends JpaRepository<MarriageHallBooking, Long> {
    boolean existsByHallNameIgnoreCaseAndEventDateAndBookingIdNot(String hallName, LocalDate eventDate, Long bookingId);
    boolean existsByHallNameIgnoreCaseAndEventDate(String hallName, LocalDate eventDate);
    List<MarriageHallBooking> findByCustomerNameContainingIgnoreCase(String customerName);
    List<MarriageHallBooking> findByHallNameIgnoreCase(String hallName);
    @Query("select b from MarriageHallBooking b where b.eventDate between :startDate and :endDate order by b.eventDate")
    List<MarriageHallBooking> findBookingsBetweenDates(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
