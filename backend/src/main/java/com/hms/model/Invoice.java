package com.hms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter @Setter @NoArgsConstructor
public class Invoice {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Patient patient;

    private LocalDate issuedDate = LocalDate.now();
    private LocalDate dueDate;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "invoice_items", joinColumns = @JoinColumn(name = "invoice_id"))
    private List<InvoiceItem> items = new ArrayList<>();

    private BigDecimal totalAmount = BigDecimal.ZERO;
    private BigDecimal insuranceCovered = BigDecimal.ZERO;
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    private InvoiceStatus status = InvoiceStatus.UNPAID;

    @JsonProperty("invoiceNumber")
    public String invoiceNumber() { return id == null ? null : String.format("INV-%05d", id); }

    /** Amount the patient still owes after insurance and payments. */
    @JsonProperty("balance")
    public BigDecimal balance() {
        return totalAmount.subtract(insuranceCovered).subtract(paidAmount);
    }
}
