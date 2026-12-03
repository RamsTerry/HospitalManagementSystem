package com.hms.controller;

import com.hms.dto.Dtos.AppointmentRequest;
import com.hms.model.Appointment;
import com.hms.model.AppointmentStatus;
import com.hms.repository.AppointmentRepository;
import com.hms.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {
    private final AppointmentService service;
    private final AppointmentRepository appointments;

    @GetMapping
    public List<Appointment> list() { return appointments.findAllByOrderByAppointmentTimeDesc(); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Appointment create(@Valid @RequestBody AppointmentRequest r) { return service.create(r); }

    @PutMapping("/{id}")
    public Appointment update(@PathVariable Long id, @Valid @RequestBody AppointmentRequest r) {
        return service.update(id, r);
    }

    @PatchMapping("/{id}/status")
    public Appointment status(@PathVariable Long id, @RequestParam AppointmentStatus value) {
        return service.setStatus(id, value);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        service.find(id);
        appointments.deleteById(id);
    }
}
