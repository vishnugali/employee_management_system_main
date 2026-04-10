import React, { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function ScreeningInterview() {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvitedCandidates();
  }, []);

  const fetchInvitedCandidates = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .eq("status", "invited")
      .order("interview_date", { ascending: true });

    if (error) {
      console.error("Fetch error:", error.message);
      setCandidates([]);
    } else {
      setCandidates(data || []);
    }
    setLoading(false);
  };

  const updateInterviewStatus = async (id, status) => {
    const { error } = await supabase
      .from("applications")
      .update({ status, interview_completed_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      alert("Unable to update interview status: " + error.message);
    } else {
      fetchInvitedCandidates();
    }
  };

  if (loading) {
    return <div style={{ color: "white", padding: "30px" }}>Loading screening interviews...</div>;
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#38bdf8" }}>Screening & Interview</h2>
      <p style={{ color: "#94a3b8" }}>Manage invited candidates and progress them to offer or rejection.</p>

      <div style={{ display: "grid", gap: "18px", marginTop: "20px" }}>
        {candidates.length === 0 ? (
          <div style={{ padding: "25px", background: "#111827", borderRadius: "12px" }}>No candidates have been invited yet.</div>
        ) : candidates.map((candidate) => (
          <div key={candidate.id} style={{ padding: "25px", background: "#111827", borderRadius: "12px", border: "1px solid #283046" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h3 style={{ margin: 0 }}>{candidate.full_name || candidate.applicant_name || "Candidate"}</h3>
                <p style={{ color: "#94a3b8", marginTop: "6px" }}>{candidate.position_applied || candidate.job_title || "Interview invite"}</p>
              </div>
              <span style={{ padding: "6px 12px", borderRadius: "999px", background: "#2563eb", color: "white", fontSize: "12px" }}>Interview Scheduled</span>
            </div>
            <div style={{ marginTop: "18px", color: "#cbd5e1", lineHeight: 1.7 }}>
              <div><strong>Email:</strong> {candidate.applicant_email || candidate.email || "Not provided"}</div>
              <div><strong>Interview Date:</strong> {candidate.interview_date ? new Date(candidate.interview_date).toLocaleString() : "To be scheduled"}</div>
              <div><strong>Experience:</strong> {candidate.experience || "N/A"}</div>
            </div>
            <div style={{ marginTop: "20px", display: "flex", flexWrap: "wrap", gap: "10px" }}>
              <button onClick={() => updateInterviewStatus(candidate.id, "interviewed")} style={buttonStyle}>Mark Interview Done</button>
              <button onClick={() => updateInterviewStatus(candidate.id, "offered")} style={{ ...buttonStyle, background: "#16a34a" }}>Move to Offer</button>
              <button onClick={() => updateInterviewStatus(candidate.id, "rejected")} style={{ ...buttonStyle, background: "#ef4444" }}>Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const buttonStyle = {
  background: "#0f172a",
  border: "1px solid #374151",
  color: "white",
  padding: "10px 18px",
  borderRadius: "8px",
  cursor: "pointer",
  minWidth: "150px"
};
