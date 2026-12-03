package com.hms.controller;

import com.hms.model.Patient;
import com.hms.repository.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/patients")
@RequiredArgsConstructor
public class PatientController extends CrudController<Patient> {
    private final PatientRepository patients;

    @Override protected JpaRepository<Patient, Long> repository() { return patients; }
    @Override protected String[] protectedProperties() { return new String[]{"id", "registeredAt"}; }
}
