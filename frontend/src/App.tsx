import { useEffect, useState } from "react";
import axios from "axios";

interface Patient {
  patientId: number;
  patientName: string;
  age: number;
  gender: string;
}

interface Consultation {
  transcriptionId: number;
  patientId: number;
  audioFilePath: string;
  transcriptText: string;
  transcriptionModel: string;
  createdAt: string;
}

function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [transcriptionModel, setTranscriptionModel] =
  useState("WHISPER");

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/patients")
      .then((response) => setPatients(response.data))
      .catch((error) => console.error("Error loading patients:", error));
  }, []);

  const deleteConsultation = async (
  consultationId: number
) => {

  await axios.delete(
    `http://localhost:8080/api/consultations/${consultationId}`
  );

  const response =
    await axios.get(
      `http://localhost:8080/api/consultations/patient/${selectedPatient!.patientId}`
    );

  setConsultations(response.data);
};
  const handlePatientClick = async (patient: Patient) => {
    try {
      // Reset recording state when switching patients
      if (isRecording) {
        mediaRecorder?.stop();
        setIsRecording(false);
        setMediaRecorder(null);
      }
      setUploadStatus(null);
      setSelectedPatient(patient);

      const response = await axios.get(
        `http://localhost:8080/api/consultations/patient/${patient.patientId}`
      );
      setConsultations(response.data);
    } catch (error) {
      console.error("Error loading consultations:", error);
      setConsultations([]);
    }
  };

  const refreshConsultations = async (patientId: number) => {
    try {
      const response = await axios.get(
        `http://localhost:8080/api/consultations/patient/${patientId}`
      );
      setConsultations(response.data);
    } catch (error) {
      console.error("Error refreshing consultations:", error);
    }
  };

  const startRecording = async () => {
    if (!selectedPatient) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        chunks.push(event.data);
      };

      recorder.onstop = async () => {
        // Stop all tracks to release the microphone
        stream.getTracks().forEach((track) => track.stop());

        const audioBlob = new Blob(chunks, { type: "audio/wav" });
        console.log(
  "Selected Model:",
  transcriptionModel
);
        const formData = new FormData();
        formData.append(
  "patientId",
  selectedPatient.patientId.toString()
);

formData.append(
  "transcriptionModel",
  transcriptionModel
);

formData.append(
  "audio",
  audioBlob,
  "recording.wav"
);

        try {
          setIsUploading(true);
          setUploadStatus(null);
          await axios.post(
            "http://localhost:8080/api/consultations/upload",
            formData
          );
          setUploadStatus("success");
          await refreshConsultations(selectedPatient.patientId);
        } catch (err) {
          console.error("Upload failed:", err);
          setUploadStatus("error");
        } finally {
          setIsUploading(false);
        }
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setUploadStatus(null);
    } catch (err) {
      console.error("Microphone access denied:", err);
      setUploadStatus("mic-error");
    }
  };

  const stopRecording = () => {
    mediaRecorder?.stop();
    setIsRecording(false);
    setMediaRecorder(null);
  };

  return (
    <div style={styles.root}>
      {/* Sidebar — Patient List */}
      <aside style={styles.sidebar}>
        <h2 style={styles.sidebarHeading}>Patients</h2>
        {patients.length === 0 ? (
          <p style={styles.emptyNote}>No patients found.</p>
        ) : (
          patients.map((patient) => (
            <div
              key={patient.patientId}
              onClick={() => handlePatientClick(patient)}
              style={{
                ...styles.patientCard,
                ...(selectedPatient?.patientId === patient.patientId
                  ? styles.patientCardActive
                  : {}),
              }}
            >
              <strong style={styles.patientName}>{patient.patientName}</strong>
              <span style={styles.patientMeta}>
                {patient.age} yrs · {patient.gender}
              </span>
            </div>
          ))
        )}
      </aside>

      {/* Main — Patient Details + Consultations */}
      <main style={styles.main}>
        {selectedPatient ? (
          <>
            {/* Patient Info Banner */}
            <div style={styles.patientBanner}>
              <div>
                <h2 style={styles.patientFullName}>
                  {selectedPatient.patientName}
                </h2>
                <p style={styles.patientBannerMeta}>
                  Age: <strong>{selectedPatient.age}</strong> &nbsp;·&nbsp;
                  Gender: <strong>{selectedPatient.gender}</strong> &nbsp;·&nbsp;
                  ID: <strong>#{selectedPatient.patientId}</strong>
                </p>
              </div>
            </div>

            {/* Create Consultation — Record Audio */}
            <section style={styles.section}>
              <h3 style={styles.sectionHeading}>New Consultation</h3>
              <div style={{ marginBottom: "18px" }}>
  <div style={{ marginBottom: "16px" }}>
    <label style={{ display: "block", marginBottom: "8px", fontWeight: 600, fontSize: "13px" }}>
      Consultation Language
    </label>
    <select
      value={transcriptionModel}
      onChange={(e) => setTranscriptionModel(e.target.value)}
      style={{
        padding: "10px",
        borderRadius: "8px",
        border: "1px solid #ddd",
        width: "250px",
        fontSize: "14px",
      }}
    >
      <option value="WHISPER">English (Whisper)</option>
      <option value="SARVAM">Malayalam / Mixed (Sarvam)</option>
    </select>
  </div>
  <span style={styles.sectionSubtext}>
    Record audio for this patient. The recording will be
    automatically transcribed and saved.
  </span>
</div>
              <div style={styles.recordRow}>
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    disabled={isUploading}
                    style={{ ...styles.btn, ...styles.btnRecord }}
                  >
                    ● Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    style={{ ...styles.btn, ...styles.btnStop }}
                  >
                    ■ Stop Recording
                  </button>
                )}

                {isRecording && (
                  <span style={styles.recordingBadge}>Recording…</span>
                )}

                {isUploading && (
                  <span style={styles.uploadingBadge}>Uploading…</span>
                )}
              </div>

              {uploadStatus === "success" && (
                <p style={styles.statusSuccess}>
                  ✓ Consultation uploaded successfully.
                </p>
              )}
              {uploadStatus === "error" && (
                <p style={styles.statusError}>
                  ✗ Upload failed. Please try again.
                </p>
              )}
              {uploadStatus === "mic-error" && (
                <p style={styles.statusError}>
                  ✗ Microphone access was denied. Check your browser permissions.
                </p>
              )}
            </section>

            <hr style={styles.divider} />

            {/* Past Consultations */}
           <section style={styles.section}>
  <h3 style={styles.sectionHeading}>
    Past Consultations
    {consultations.length > 0 && (
      <span style={styles.countBadge}>
        {consultations.length}
      </span>
    )}
  </h3>

  {consultations.length === 0 ? (
    <p style={styles.emptyNote}>
      No consultations on record for this patient.
    </p>
  ) : (
    consultations.map((consultation, index) => (
      <div
        key={consultation.transcriptionId}
        style={styles.consultationCard}
      >
        <div style={styles.consultationHeader}>
          <span style={styles.consultationId}>
            Consultation #{index + 1}
          </span>

          <span style={styles.consultationDate}>
          <div
  style={{
    marginTop: "6px",
    fontSize: "12px",
    fontWeight: 600,
    color: "#6366f1",
  }}
>
  Engine:
  {" "}
  {consultation.transcriptionModel ||
    "WHISPER"}
</div>
            {new Date(
              consultation.createdAt
            ).toLocaleString()}
          </span>
        </div>

        <p style={styles.transcriptLabel}>
          Transcript
        </p>

        <div style={styles.transcriptBox}>
          {consultation.transcriptText || (
            <em style={{ color: "#999" }}>
              Transcription not available.
            </em>
          )}
        </div>

        <audio
          controls
          style={styles.audioPlayer}
        >
          <source
            src={`http://localhost:8080/audio/${consultation.audioFilePath
              .split("/")
              .pop()}`}
            type="audio/wav"
          />
          Your browser does not support
          audio playback.
        </audio>

       <button
  style={{
    marginTop: "12px",
    padding: "8px 14px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    backgroundColor: "#dc2626",
    color: "white",
    fontWeight: 600,
  }}
  onClick={() =>
    deleteConsultation(
      consultation.transcriptionId
    )
  }
>
  Delete Consultation
</button>
      </div>
    ))
  )}
</section>          </>
        ) : (
          <div style={styles.emptyState}>
            <p style={styles.emptyStateIcon}>🩺</p>
            <h2 style={styles.emptyStateHeading}>Select a patient</h2>
            <p style={styles.emptyStateSubtext}>
              Choose a patient from the list to view their details and
              consultations, or start a new recording.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    minHeight: "100vh",
    fontFamily: "'Inter', 'Segoe UI', sans-serif",
    backgroundColor: "#f7f8fa",
    color: "#1a1a2e",
  },
  sidebar: {
    width: "260px",
    minHeight: "100vh",
    backgroundColor: "#ffffff",
    borderRight: "1px solid #e8eaed",
    padding: "24px 16px",
    flexShrink: 0,
  },
  sidebarHeading: {
    fontSize: "13px",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase" as const,
    color: "#8a8fa8",
    marginBottom: "16px",
  },
  patientCard: {
    display: "flex",
    flexDirection: "column" as const,
    padding: "12px 14px",
    marginBottom: "8px",
    borderRadius: "10px",
    cursor: "pointer",
    border: "1.5px solid transparent",
    transition: "all 0.15s ease",
    backgroundColor: "#f7f8fa",
  },
  patientCardActive: {
    backgroundColor: "#eef2ff",
    border: "1.5px solid #6366f1",
  },
  patientName: {
    fontSize: "14px",
    fontWeight: 600,
    color: "#1a1a2e",
    marginBottom: "2px",
  },
  patientMeta: {
    fontSize: "12px",
    color: "#8a8fa8",
  },
  main: {
    flex: 1,
    padding: "32px 40px",
    overflowY: "auto" as const,
  },
  patientBanner: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "24px 28px",
    marginBottom: "24px",
    border: "1px solid #e8eaed",
    boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  patientFullName: {
    fontSize: "22px",
    fontWeight: 700,
    margin: 0,
    marginBottom: "6px",
    color: "#1a1a2e",
  },
  patientBannerMeta: {
    fontSize: "14px",
    color: "#5c6080",
    margin: 0,
  },
  section: {
    backgroundColor: "#ffffff",
    borderRadius: "14px",
    padding: "24px 28px",
    marginBottom: "20px",
    border: "1px solid #e8eaed",
    boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
  },
  sectionHeading: {
    fontSize: "16px",
    fontWeight: 700,
    marginTop: 0,
    marginBottom: "6px",
    color: "#1a1a2e",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  sectionSubtext: {
    fontSize: "13px",
    color: "#8a8fa8",
    marginTop: 0,
    marginBottom: "18px",
  },
  recordRow: {
    display: "flex",
    alignItems: "center",
    gap: "14px",
  },
  btn: {
    padding: "10px 22px",
    fontSize: "14px",
    fontWeight: 600,
    borderRadius: "8px",
    border: "none",
    cursor: "pointer",
    transition: "opacity 0.15s",
  },
  btnRecord: {
    backgroundColor: "#6366f1",
    color: "#ffffff",
  },
  btnStop: {
    backgroundColor: "#ef4444",
    color: "#ffffff",
  },
  recordingBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    fontSize: "13px",
    fontWeight: 600,
    color: "#ef4444",
    backgroundColor: "#fef2f2",
    padding: "5px 12px",
    borderRadius: "20px",
    border: "1px solid #fecaca",
  },
  uploadingBadge: {
    fontSize: "13px",
    fontWeight: 500,
    color: "#6366f1",
    backgroundColor: "#eef2ff",
    padding: "5px 12px",
    borderRadius: "20px",
    border: "1px solid #c7d2fe",
  },
  statusSuccess: {
    marginTop: "14px",
    fontSize: "13px",
    color: "#16a34a",
    backgroundColor: "#f0fdf4",
    border: "1px solid #bbf7d0",
    padding: "8px 14px",
    borderRadius: "8px",
  },
  statusError: {
    marginTop: "14px",
    fontSize: "13px",
    color: "#dc2626",
    backgroundColor: "#fef2f2",
    border: "1px solid #fecaca",
    padding: "8px 14px",
    borderRadius: "8px",
  },
  divider: {
    border: "none",
    borderTop: "1px solid #e8eaed",
    margin: "4px 0 20px",
  },
  countBadge: {
    fontSize: "12px",
    fontWeight: 600,
    backgroundColor: "#6366f1",
    color: "#ffffff",
    padding: "2px 8px",
    borderRadius: "20px",
  },
  consultationCard: {
    border: "1px solid #e8eaed",
    borderRadius: "10px",
    padding: "18px 20px",
    marginBottom: "16px",
    backgroundColor: "#fafafa",
  },
  consultationHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "14px",
  },
  consultationId: {
    fontSize: "14px",
    fontWeight: 700,
    color: "#1a1a2e",
  },
  consultationDate: {
    fontSize: "12px",
    color: "#8a8fa8",
  },
  transcriptLabel: {
    fontSize: "12px",
    fontWeight: 600,
    letterSpacing: "0.06em",
    textTransform: "uppercase" as const,
    color: "#8a8fa8",
    marginBottom: "8px",
    marginTop: 0,
  },
  transcriptBox: {
    backgroundColor: "#f0f2f5",
    borderRadius: "8px",
    padding: "12px 14px",
    fontSize: "14px",
    lineHeight: 1.6,
    color: "#3d3f52",
    marginBottom: "14px",
    whiteSpace: "pre-wrap" as const,
  },
  audioPlayer: {
    width: "100%",
    marginTop: "4px",
  },
  emptyNote: {
    fontSize: "14px",
    color: "#8a8fa8",
    fontStyle: "italic",
  },
  emptyState: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    height: "60vh",
    textAlign: "center" as const,
  },
  emptyStateIcon: {
    fontSize: "48px",
    marginBottom: "12px",
  },
  emptyStateHeading: {
    fontSize: "20px",
    fontWeight: 700,
    color: "#1a1a2e",
    marginBottom: "8px",
  },
  emptyStateSubtext: {
    fontSize: "14px",
    color: "#8a8fa8",
    maxWidth: "360px",
  },
};

export default App;