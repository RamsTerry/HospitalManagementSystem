package com.hms.controller;

import com.hms.exception.NotFoundException;
import com.hms.model.Doctor;
import com.hms.repository.DepartmentRepository;
import com.hms.repository.DoctorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
public class DoctorController extends CrudController<Doctor> {
    private final DoctorRepository doctors;
    private final DepartmentRepository departments;

    @Override protected JpaRepository<Doctor, Long> repository() { return doctors; }

    @Override
    protected void prepare(Doctor d) {
        if (d.getDepartment() != null) {
            d.setDepartment(departments.findById(d.getDepartment().getId())
                    .orElseThrow(() -> new NotFoundException("Department not found")));
        }
    }
}
