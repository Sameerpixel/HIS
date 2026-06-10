package com.his.backend.repository;

import com.his.backend.entity.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ConsultationRepository
        extends JpaRepository<Consultation, Integer> {

    List<Consultation> findByPatientId(Integer patientId);
}