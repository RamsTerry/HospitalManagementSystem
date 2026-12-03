package com.hms.config;

import com.hms.model.*;
import com.hms.repository.*;
import com.hms.service.BillingService;
import com.hms.dto.Dtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** Loads demo data on first start so the UI is usable straight away. Remove for production. */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final DepartmentRepository departments;
    private final DoctorRepository doctors;
    private final PatientRepository patients;
    private final AppointmentRepository appointments;
    private final InventoryItemRepository inventory;
    private final BillingService billing;
    private final PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        if (users.count() > 0) return;

        user("admin", "Admin@123", "System Administrator", Role.ADMIN);
        user("doctor", "Doctor@123", "Dr Naledi Dlamini", Role.DOCTOR);
        user("nurse", "Nurse@123", "Nurse Rudzani Mulaudzi", Role.NURSE);
        user("reception", "Reception@123", "Palesa Khumalo", Role.RECEPTIONIST);
        user("accounts", "Accounts@123", "Mpho Sithole", Role.ACCOUNTANT);

        Department cardio = dept("Cardiology", "Dr Naledi Dlamini", "Block A, Level 2", "Heart and vascular care");
        Department paeds = dept("Paediatrics", "Dr Sizwe Ndlovu", "Block B, Level 1", "Care for infants and children");
        Department emerg = dept("Emergency", "Dr Thandi Mokoena", "Ground floor", "24-hour emergency care");
        Department gp = dept("General Medicine", "Dr Ayanda Zulu", "Block A, Level 1", "Primary and internal medicine");
        dept("Radiology", "Dr Pieter van Wyk", "Block C, Level 1", "Imaging and diagnostics");

        Doctor d1 = doctor("Naledi", "Dlamini", "Cardiologist", cardio, "Mon, Wed, Fri");
        Doctor d2 = doctor("Sizwe", "Ndlovu", "Paediatrician", paeds, "Tue, Thu");
        Doctor d3 = doctor("Thandi", "Mokoena", "Emergency Physician", emerg, "Mon - Sun (shifts)");
        Doctor d4 = doctor("Ayanda", "Zulu", "General Practitioner", gp, "Mon - Fri");

        Patient p1 = patient("Thabo", "Mokoena", LocalDate.of(1985, 4, 12), "Male", "082 555 0101", "O+", "Discovery Health");
        Patient p2 = patient("Lerato", "Dlamini", LocalDate.of(1992, 9, 3), "Female", "083 555 0102", "A+", "Bonitas");
        Patient p3 = patient("Ndivhuwo", "Mudau", LocalDate.of(1978, 1, 25), "Male", "071 555 0103", "B+", "Momentum Health");
        Patient p4 = patient("Sipho", "Nkosi", LocalDate.of(2016, 6, 18), "Male", "072 555 0104", "O-", "GEMS");
        Patient p5 = patient("Tshepiso", "Molefe", LocalDate.of(1969, 11, 30), "Female", "084 555 0105", "AB+", "Self-pay");

        LocalDateTime base = LocalDateTime.now().withMinute(0).withSecond(0).withNano(0);
        appt(p1, d1, base.plusHours(1), "Follow-up: blood pressure review", AppointmentStatus.SCHEDULED);
        appt(p2, d4, base.plusHours(2), "General check-up", AppointmentStatus.SCHEDULED);
        appt(p4, d2, base.plusDays(1).withHour(9), "Vaccination", AppointmentStatus.SCHEDULED);
        appt(p3, d3, base.minusDays(1), "Sprained ankle", AppointmentStatus.COMPLETED);
        appt(p5, d1, base.minusDays(3), "ECG results", AppointmentStatus.COMPLETED);
        appt(p2, d4, base.minusDays(2), "Flu symptoms", AppointmentStatus.CANCELLED);

        item("Paracetamol 500mg", "Medication", 480, 150, "box", "32.50", LocalDate.now().plusMonths(14));
        item("Amoxicillin 250mg", "Medication", 60, 100, "box", "78.00", LocalDate.now().plusMonths(8));
        item("Surgical gloves (M)", "Consumables", 900, 300, "box", "145.00", null);
        item("Syringes 5ml", "Consumables", 220, 250, "pack", "64.00", null);
        item("Digital thermometer", "Equipment", 18, 5, "unit", "189.00", null);

        Invoice i1 = billing.create(new InvoiceRequest(p1.getId(), LocalDate.now().plusDays(14),
                List.of(new ItemRequest("Cardiology consultation", 1, new BigDecimal("950.00")),
                        new ItemRequest("ECG", 1, new BigDecimal("420.00"))), new BigDecimal("1000.00")));
        billing.recordPayment(i1.getId(), new PaymentRequest(new BigDecimal("200.00"), "Card"));
        billing.create(new InvoiceRequest(p3.getId(), LocalDate.now().plusDays(7),
                List.of(new ItemRequest("Emergency consultation", 1, new BigDecimal("1200.00")),
                        new ItemRequest("X-ray", 1, new BigDecimal("650.00"))), BigDecimal.ZERO));
    }

    private void user(String u, String pw, String name, Role role) {
        users.save(User.builder().username(u).password(encoder.encode(pw)).fullName(name)
                .email(u + "@hms.local").role(role).build());
    }
    private Department dept(String n, String head, String loc, String desc) {
        return departments.save(Department.builder().name(n).headOfDepartment(head).location(loc).description(desc).build());
    }
    private Doctor doctor(String f, String l, String spec, Department d, String days) {
        return doctors.save(Doctor.builder().firstName(f).lastName(l).specialization(spec).department(d)
                .availableDays(days).phone("011 555 0" + (100 + (int) (Math.random() * 899)))
                .email(f.toLowerCase() + "." + l.toLowerCase() + "@hms.local").build());
    }
    private Patient patient(String f, String l, LocalDate dob, String g, String phone, String bg, String ins) {
        return patients.save(Patient.builder().firstName(f).lastName(l).dateOfBirth(dob).gender(g).phone(phone)
                .bloodGroup(bg).insuranceProvider(ins).address("Midrand, Gauteng").build());
    }
    private void appt(Patient p, Doctor d, LocalDateTime t, String reason, AppointmentStatus s) {
        Appointment a = new Appointment();
        a.setPatient(p); a.setDoctor(d); a.setAppointmentTime(t); a.setReason(reason); a.setStatus(s);
        appointments.save(a);
    }
    private void item(String n, String c, int q, int r, String unit, String price, LocalDate exp) {
        inventory.save(InventoryItem.builder().name(n).category(c).quantity(q).reorderLevel(r).unit(unit)
                .unitPrice(new BigDecimal(price)).expiryDate(exp).build());
    }
}
