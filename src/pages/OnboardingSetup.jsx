import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function OnboardingSetup() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOfferedCandidates();
  }, []);

  const fetchOfferedCandidates = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("applications")
      .select("*")
      .in("status", ["offered", "onboarded"])
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
      setApplications([]);
    } else {
      setApplications(data || []);
    }
    setLoading(false);
  };

  const onboardCandidate = async (applicationId) => {
    const { error } = await supabase
      .from("applications")
      .update({ status: "onboarded", onboarded_at: new Date().toISOString() })
      .eq("id", applicationId);

    if (error) {
      alert("Unable to onboard candidate: " + error.message);
      return;
    }

    alert("Candidate moved to onboarded status.");
    fetchOfferedCandidates();
  };

  if (loading) {
    return <div style={{ color: "white", padding: "30px" }}>Loading onboarding setup...</div>;
  }

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#8b5cf6" }}>Onboarding Setup</h2>
      <p style={{ color: "#94a3b8" }}>Prepare selected candidates for their first day and convert offers into employee records.</p>
      <div style={{ display: "grid", gap: "18px", marginTop: "20px" }}>
        {applications.length === 0 ? (
          <div style={{ padding: "25px", background: "#111827", borderRadius: "12px" }}>No offered candidates are waiting for onboarding.</div>
        ) : (
          applications.map((app) => (
            <div key={app.id} style={{ padding: "25px", background: "#111827", borderRadius: "12px", border: "1px solid #283046" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "15px", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ margin: 0 }}>{app.full_name || app.applicant_name || "Candidate"}</h3>
                  <p style={{ color: "#94a3b8", marginTop: "6px" }}>{app.position_applied || app.job_title}</p>
                </div>
                <span style={{ padding: "8px 12px", borderRadius: "999px", background: "#6d28d9", color: "white", fontSize: "12px", textTransform: "uppercase" }}>
                  {app.status}
                </span>
              </div>
              <div style={{ marginTop: "18px", color: "#cbd5e1", display: "grid", gap: "8px" }}>
                <div><strong>Email:</strong> {app.applicant_email || app.email || "Not provided"}</div>
                <div><strong>Offer Date:</strong> {new Date(app.created_at).toLocaleDateString()}</div>
                <div><strong>Salary:</strong> {app.proposed_salary || "TBD"}</div>
              </div>
              {app.status !== "onboarded" && (
                <button onClick={() => onboardCandidate(app.id)} style={{ ...buttonStyle, background: "#8b5cf6", marginTop: "20px" }}>
                  Complete Onboarding
                </button>
              )}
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
};
