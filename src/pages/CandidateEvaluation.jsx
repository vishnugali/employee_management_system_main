import React, { useState, useEffect } from "react";
import { supabase } from "../supabase";

export default function CandidateEvaluation() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch error:", error.message);
      setApplications([]);
    } else {
      setApplications(data || []);
    }
    setLoading(false);
  };

  const updateStatus = async (applicationId, status) => {
    const { error } = await supabase
      .from("applications")
      .update({
        status,
        interview_date: status === "invited" ? new Date().toISOString() : undefined,
      })
      .eq("id", applicationId);

    if (error) {
      alert("Unable to update status: " + error.message);
      return;
    }

    alert(`Application status updated to ${status}.`);
    fetchApplications();
  };

  if (loading) {
    return <div style={{ color: "white", padding: "30px" }}>Loading candidate pipeline...</div>;
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#38bdf8" }}>Candidate Evaluation</h2>
      <p style={{ color: "#94a3b8" }}>Review incoming applications and move qualified candidates through the recruitment funnel.</p>
      <div style={{ display: "grid", gap: "18px", marginTop: "20px" }}>
        {applications.length === 0 ? (
          <div style={{ padding: "25px", background: "#111827", borderRadius: "12px" }}>
            No applications available.
          </div>
        ) : (
          applications.map((application) => (
            <div key={application.id} style={{ padding: "25px", background: "#111827", borderRadius: "12px", border: "1px solid #283046" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "15px", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ margin: 0 }}>{application.full_name || application.applicant_name || "Unnamed Candidate"}</h3>
                  <p style={{ color: "#94a3b8", marginTop: "6px" }}>{application.position_applied || application.job_title || "Application details"}</p>
                </div>
                <span style={{ padding: "8px 12px", borderRadius: "999px", background: application.status === "pending" ? "#334155" : application.status === "invited" ? "#2563eb" : application.status === "offered" ? "#16a34a" : "#7c3aed", color: "white", fontSize: "12px", textTransform: "uppercase" }}>
                  {application.status || "pending"}
                </span>
              </div>

              <div style={{ marginTop: "18px", display: "grid", gap: "8px", color: "#cbd5e1" }}>
                <div><strong>Email:</strong> {application.applicant_email || application.email || "Not provided"}</div>
                <div><strong>Experience:</strong> {application.experience || "N/A"}</div>
                <div><strong>Submitted:</strong> {new Date(application.created_at).toLocaleDateString()}</div>
                {application.interview_date && <div><strong>Interview Scheduled:</strong> {new Date(application.interview_date).toLocaleString()}</div>}
              </div>

              <div style={{ marginTop: "20px", display: "flex", flexWrap: "wrap", gap: "10px" }}>
                {application.status !== "invited" && application.status !== "offered" && (
                  <button onClick={() => updateStatus(application.id, "invited")} style={buttonStyle}>Invite for Interview</button>
                )}
                {application.status !== "offered" && (
                  <button onClick={() => updateStatus(application.id, "offered")} style={{ ...buttonStyle, background: "#16a34a" }}>Issue Offer</button>
                )}
                {application.status !== "rejected" && (
                  <button onClick={() => updateStatus(application.id, "rejected")} style={{ ...buttonStyle, background: "#ef4444" }}>Reject</button>
                )}
              </div>
            </div>
          ))
        )}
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
  minWidth: "160px",
};