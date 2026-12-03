package com.hms.service;

import com.hms.dto.Dtos.*;
import com.hms.exception.BusinessException;
import com.hms.exception.NotFoundException;
import com.hms.model.*;
import com.hms.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BillingService {
    private final InvoiceRepository invoices;
    private final PaymentRepository payments;
    private final PatientRepository patients;

    @Transactional
    public Invoice create(InvoiceRequest r) {
        Patient patient = patients.findById(r.patientId())
                .orElseThrow(() -> new NotFoundException("Patient not found"));
        Invoice inv = new Invoice();
        inv.setPatient(patient);
        inv.setDueDate(r.dueDate());
        r.items().forEach(i -> inv.getItems().add(new InvoiceItem(i.description(), i.quantity(), i.unitPrice())));

        BigDecimal total = inv.getItems().stream().map(InvoiceItem::lineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal insurance = r.insuranceCovered() == null ? BigDecimal.ZERO : r.insuranceCovered();
        if (insurance.compareTo(total) > 0) {
            throw new BusinessException("Insurance cover cannot be more than the invoice total.");
        }
        inv.setTotalAmount(total);
        inv.setInsuranceCovered(insurance);
        refreshStatus(inv);
        return invoices.save(inv);
    }

    @Transactional
    public Invoice recordPayment(Long invoiceId, PaymentRequest r) {
        Invoice inv = find(invoiceId);
        if (r.amount().compareTo(inv.balance()) > 0) {
            throw new BusinessException("Payment is more than the balance due.");
        }
        Payment p = new Payment();
        p.setInvoice(inv);
        p.setAmount(r.amount());
        p.setMethod(r.method());
        payments.save(p);
        inv.setPaidAmount(inv.getPaidAmount().add(r.amount()));
        refreshStatus(inv);
        return invoices.save(inv);
    }

    public List<Payment> paymentsFor(Long invoiceId) {
        find(invoiceId);
        return payments.findByInvoiceIdOrderByPaidAtDesc(invoiceId);
    }

    public Invoice find(Long id) {
        return invoices.findById(id).orElseThrow(() -> new NotFoundException("Invoice not found"));
    }

    private void refreshStatus(Invoice inv) {
        BigDecimal balance = inv.balance();
        if (balance.signum() <= 0) inv.setStatus(InvoiceStatus.PAID);
        else if (inv.getPaidAmount().signum() > 0) inv.setStatus(InvoiceStatus.PARTIAL);
        else inv.setStatus(InvoiceStatus.UNPAID);
    }
}
