package com.hms.controller;

import com.hms.dto.Dtos.InvoiceRequest;
import com.hms.dto.Dtos.PaymentRequest;
import com.hms.model.Invoice;
import com.hms.model.Payment;
import com.hms.repository.InvoiceRepository;
import com.hms.service.BillingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/billing")
@RequiredArgsConstructor
public class BillingController {
    private final BillingService service;
    private final InvoiceRepository invoices;

    @GetMapping
    public List<Invoice> list() { return invoices.findAllByOrderByIdDesc(); }

    @GetMapping("/{id}")
    public Invoice get(@PathVariable Long id) { return service.find(id); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Invoice create(@Valid @RequestBody InvoiceRequest r) { return service.create(r); }

    @GetMapping("/{id}/payments")
    public List<Payment> payments(@PathVariable Long id) { return service.paymentsFor(id); }

    @PostMapping("/{id}/payments")
    public Invoice pay(@PathVariable Long id, @Valid @RequestBody PaymentRequest r) {
        return service.recordPayment(id, r);
    }
}
