package com.hms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class InventoryItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank private String name;
    @NotBlank private String category;
    @NotNull @Min(0) private Integer quantity;
    @NotNull @Min(0) private Integer reorderLevel;
    private String unit;
    @DecimalMin("0.0") private BigDecimal unitPrice;
    private LocalDate expiryDate;

    @JsonProperty("lowStock")
    public boolean lowStock() {
        return quantity != null && reorderLevel != null && quantity <= reorderLevel;
    }
}
