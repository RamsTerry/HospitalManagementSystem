package com.hms.repository;

import com.hms.model.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.*;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findAllByOrderByAppointmentTimeDesc();
    long countByStatus(AppointmentStatus status);
    long countByAppointmentTimeBetween(LocalDateTime from, LocalDateTime to);

    @Query("select count(a) > 0 from Appointment a where a.doctor.id = :doctorId "
         + "and a.status <> com.hms.model.AppointmentStatus.CANCELLED "
         + "and a.appointmentTime between :from and :to and a.id <> :selfId")
    boolean hasConflict(@Param("doctorId") Long doctorId, @Param("from") LocalDateTime from,
                        @Param("to") LocalDateTime to, @Param("selfId") Long selfId);
}
