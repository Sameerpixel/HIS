package com.his.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "consultations")
public class Consultation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transcription_id")
    private Integer transcriptionId;

    @Column(name = "patient_id")
    private Integer patientId;

    @Column(name = "audio_file_path")
    private String audioFilePath;

    @Column(name = "transcript_text")
    private String transcriptText;

    @Column(name = "transcription_model")
    private String transcriptionModel;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public Integer getTranscriptionId() {
        return transcriptionId;
    }

    public void setTranscriptionId(Integer transcriptionId) {
        this.transcriptionId = transcriptionId;
    }

    public Integer getPatientId() {
        return patientId;
    }

    public void setPatientId(Integer patientId) {
        this.patientId = patientId;
    }

    public String getAudioFilePath() {
        return audioFilePath;
    }

    public void setAudioFilePath(String audioFilePath) {
        this.audioFilePath = audioFilePath;
    }

    public String getTranscriptText() {
        return transcriptText;
    }

    public void setTranscriptText(String transcriptText) {
        this.transcriptText = transcriptText;
    }

    public String getTranscriptionModel() {
        return transcriptionModel;
    }

    public void setTranscriptionModel(String transcriptionModel) {
        this.transcriptionModel = transcriptionModel;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}