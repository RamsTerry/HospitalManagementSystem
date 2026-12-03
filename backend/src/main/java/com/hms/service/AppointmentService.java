package com.hms.service;

import com.hms.dto.Dtos.AppointmentRequest;
import com.hms.exception.BusinessException;
import com.hms.exception.NotFoundException;
import com.hms.model.*;
import com.hms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AppointmentService {
    private static final int SLOT_MINUTES = 30;

    private final AppointmentRepository appointments;
    private final PatientRepository patients;
    private final DoctorRepository doctors;

    @Transactional
    public Appointment create(AppointmentRequest r) {
        return apply(new Appointment(), r);
    }

    @Transactional
    public Appointment update(Long id, AppointmentRequest r) {
        return apply(find(id), r);
    }

    @Transactional
    public Appointment setStatus(Long id, AppointmentStatus status) {
        Appointment a = find(id);
        a.setStatus(status);
        return appointments.save(a);
    }

    public Appointment find(Long id) {
        return appointments.findById(id).orElseThrow(() -> new NotFoundException("Appointment not found"));
    }

    private Appointment apply(Appointment a, AppointmentRequest r) {
        boolean isNew = a.getId() == null;
        if (isNew && r.appointmentTime().isBefore(LocalDateTime.now())) {
            throw new BusinessException("Choose a time in the future.");
        }
        Patient patient = patients.findById(r.patientId())
                .orElseThrow(() -> new NotFoundException("Patient not found"));
        Doctor doctor = doctors.findById(r.doctorId())
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        LocalDateTime t = r.appointmentTime();
        long selfId = isNew ? -1L : a.getId();
        if (appointments.hasConflict(doctor.getId(), t.minusMinutes(SLOT_MINUTES - 1),
                t.plusMinutes(SLOT_MINUTES - 1), selfId)) {
            throw new BusinessException("Dr " + doctor.getLastName()
                    + " already has an appointment within " + SLOT_MINUTES + " minutes of that time.",
                    HttpStatus.CONFLICT);
        }
        a.setPatient(patient);
        a.setDoctor(doctor);
        a.setAppointmentTime(t);
        a.setReason(r.reason());
        a.setNotes(r.notes());
        return appointments.save(a);
    }
}
