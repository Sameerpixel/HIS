package com.his.backend.controller;

import com.his.backend.entity.Consultation;
import com.his.backend.repository.ConsultationRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/consultations")
@CrossOrigin(origins = "*")
public class ConsultationController {

    private final ConsultationRepository repository;

    public ConsultationController(
            ConsultationRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/patient/{patientId}")
    public List<Consultation> getConsultations(
            @PathVariable Integer patientId) {

        return repository.findByPatientId(patientId);
    }
}