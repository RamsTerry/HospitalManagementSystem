package com.hms.controller;

import com.hms.model.Department;
import com.hms.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
public class DepartmentController extends CrudController<Department> {
    private final DepartmentRepository departments;

    @Override protected JpaRepository<Department, Long> repository() { return departments; }
}
