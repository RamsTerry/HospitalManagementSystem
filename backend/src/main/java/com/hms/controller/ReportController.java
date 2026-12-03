package com.hms.controller;

import com.hms.model.*;
import com.hms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {
    private final PatientRepository patients;
    private final DoctorRepository doctors;
    private final DepartmentRepository departments;
    private final AppointmentRepository appointments;
    private final InvoiceRepository invoices;
    private final PaymentRepository payments;
    private final InventoryItemRepository inventory;

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        LocalDate today = LocalDate.now();
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("patients", patients.count());
        out.put("doctors", doctors.count());
        out.put("departments", departments.count());
        out.put("appointmentsToday", appointments.countByAppointmentTimeBetween(
                today.atStartOfDay(), today.plusDays(1).atStartOfDay()));

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (AppointmentStatus s : AppointmentStatus.values()) byStatus.put(s.name(), appointments.countByStatus(s));
        out.put("appointmentsByStatus", byStatus);

        List<Map<String, Object>> last7 = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            last7.add(Map.of("date", d.toString(),
                    "count", appointments.countByAppointmentTimeBetween(d.atStartOfDay(), d.plusDays(1).atStartOfDay())));
        }
        out.put("appointmentsLast7Days", last7);

        List<Payment> allPayments = payments.findAll();
        out.put("totalRevenue", allPayments.stream().map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add));

        List<Map<String, Object>> monthly = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = YearMonth.from(today).minusMonths(i);
            BigDecimal sum = allPayments.stream()
                    .filter(p -> YearMonth.from(p.getPaidAt()).equals(ym))
                    .map(Payment::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
            monthly.add(Map.of("month", ym.toString(), "amount", sum));
        }
        out.put("revenueByMonth", monthly);

        List<Invoice> all = invoices.findAll();
        out.put("outstandingBalance", all.stream().map(Invoice::balance).reduce(BigDecimal.ZERO, BigDecimal::add));
        out.put("unpaidInvoices", all.stream().filter(i -> i.getStatus() != InvoiceStatus.PAID).count());
        out.put("lowStockItems", inventory.findAll().stream().filter(InventoryItem::lowStock).count());
        return out;
    }
}
