package com.hms.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Patient {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank private String firstName;
    @NotBlank private String lastName;
    @NotNull @Past private LocalDate dateOfBirth;
    private String gender;
    @NotBlank private String phone;
    @Email private String email;
    private String address;
    private String bloodGroup;
    private String insuranceProvider;
    private String insuranceNumber;

    @Column(length = 2000)
    private String medicalHistory;

    private LocalDateTime registeredAt;

    @PrePersist
    void onCreate() { registeredAt = LocalDateTime.now(); }

    @JsonProperty("patientNumber")
    public String patientNumber() { return id == null ? null : String.format("P-%05d", id); }
}
