package com.hms.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class Dtos {
    private Dtos() {}

    public record LoginRequest(@NotBlank String username, @NotBlank String password) {}

    public record AuthResponse(String token, String username, String fullName, String role) {}

    public record AppointmentRequest(@NotNull Long patientId, @NotNull Long doctorId,
                                     @NotNull LocalDateTime appointmentTime,
                                     @NotBlank String reason, String notes) {}

    public record ItemRequest(@NotBlank String description, @NotNull @Min(1) Integer quantity,
                              @NotNull @DecimalMin("0.0") BigDecimal unitPrice) {}

    public record InvoiceRequest(@NotNull Long patientId, @NotNull LocalDate dueDate,
                                 @NotEmpty List<@Valid ItemRequest> items,
                                 @DecimalMin("0.0") BigDecimal insuranceCovered) {}

    public record PaymentRequest(@NotNull @DecimalMin("0.01") BigDecimal amount, @NotBlank String method) {}
}
