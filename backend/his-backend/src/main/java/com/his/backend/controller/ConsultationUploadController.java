package com.his.backend.controller;

import com.his.backend.entity.Consultation;
import com.his.backend.entity.Patient;
import com.his.backend.repository.ConsultationRepository;
import com.his.backend.repository.PatientRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.client.RestTemplate;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/consultations")
@CrossOrigin(origins = "*")
public class ConsultationUploadController {

    private final PatientRepository patientRepository;
    private final ConsultationRepository consultationRepository;
    private final RestTemplate restTemplate;

    public ConsultationUploadController(
            PatientRepository patientRepository,
            ConsultationRepository consultationRepository,
            RestTemplate restTemplate
    ) {
        this.patientRepository = patientRepository;
        this.consultationRepository = consultationRepository;
        this.restTemplate = restTemplate;
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadAudio(
            @RequestParam("patientId") Integer patientId,
            @RequestParam("audio") MultipartFile audioFile,
            @RequestParam(value = "transcriptionModel", required = false)
            String transcriptionModel
    ) {

        try {

           System.out.println(
    "=================================="
);

System.out.println(
    "MODEL RECEIVED = " +
    transcriptionModel
);

System.out.println(
    "=================================="
);
                if (transcriptionModel == null ||
                    transcriptionModel.isBlank()) {

                transcriptionModel = "WHISPER";
            }

            Patient patient =
                    patientRepository
                            .findById(patientId)
                            .orElseThrow();

            String safePatientName =
                    patient.getPatientName()
                            .toLowerCase()
                            .replace(" ", "_");

            String filename =
                    safePatientName +
                            "_" +
                            System.currentTimeMillis() +
                            ".wav";

            Path uploadPath = Paths.get("uploads");

            Files.createDirectories(uploadPath);

            Files.copy(
                    audioFile.getInputStream(),
                    uploadPath.resolve(filename)
            );

            String fullPath =
                    uploadPath
                            .resolve(filename)
                            .toAbsolutePath()
                            .toString();

            Map<String, String> requestBody =
                    new HashMap<>();

            requestBody.put(
                    "audioPath",
                    fullPath
            );

            Map response;

            if ("SARVAM".equalsIgnoreCase(
                    transcriptionModel
            )) {

                response =
                        restTemplate.postForObject(
                                "http://localhost:8001/transcribe",
                                requestBody,
                                Map.class
                        );

            } else {

                response =
                        restTemplate.postForObject(
                                "http://localhost:8000/transcribe",
                                requestBody,
                                Map.class
                        );
            }

            String transcript =
                    response.get("transcript")
                            .toString();

            Consultation consultation =
                    new Consultation();

            consultation.setPatientId(
                    patientId
            );

            consultation.setAudioFilePath(
                    "uploads/" + filename
            );

            consultation.setTranscriptText(
                    transcript
            );

            consultation.setTranscriptionModel(
                    transcriptionModel
            );

            consultation.setCreatedAt(
                    LocalDateTime.now()
            );

            consultationRepository.save(
                    consultation
            );

            return ResponseEntity.ok(
                    "Saved consultation and transcript"
            );

        } catch (Exception e) {

            e.printStackTrace();

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    @DeleteMapping("/{consultationId}")
    public ResponseEntity<String> deleteConsultation(
            @PathVariable Integer consultationId
    ) {

        try {

            Consultation consultation =
                    consultationRepository
                            .findById(consultationId)
                            .orElseThrow();

            Path audioPath =
                    Paths.get(
                            consultation.getAudioFilePath()
                    );

            Files.deleteIfExists(
                    audioPath
            );

            consultationRepository.delete(
                    consultation
            );

            return ResponseEntity.ok(
                    "Consultation deleted successfully"
            );

        } catch (Exception e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }
}