import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function GrievanceResolution() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGrievances();
  }, []);

  const fetchGrievances = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("grievances")
      .select("*, employees(first_name, last_name)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
      setGrievances([]);
    } else {
      setGrievances(data || []);
    }
    setLoading(false);
  };

  const updateStatus = async (id, status) => {
    const { error } = await supabase.from("grievances").update({ status }).eq("id", id);
    if (error) {
      alert("Unable to update grievance: " + error.message);
      return;
    }
    fetchGrievances();
  };

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#38bdf8" }}>Grievance Resolution</h2>
      <p style={{ color: "#94a3b8" }}>Review employee concerns and close cases.</p>

      <div style={{ display: "grid", gap: "18px", marginTop: "20px" }}>
        {loading ? (
          <p style={{ color: "#94a3b8" }}>Loading grievances...</p>
        ) : grievances.length === 0 ? (
          <p style={{ color: "#94a3b8" }}>No active grievance cases.</p>
        ) : (
          grievances.map((grievance) => (
            <div key={grievance.id} style={cardStyle}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                <div>
                  <h3 style={{ margin: 0 }}>{grievance.subject}</h3>
                  <div style={{ color: "#94a3b8", fontSize: "13px" }}>From: {grievance.employees?.first_name} {grievance.employees?.last_name}</div>
                </div>
                <span style={{ color: grievance.status === "Resolved" ? "#10b981" : grievance.status === "Rejected" ? "#ef4444" : "#facc15" }}>
                  {grievance.status}
                </span>
              </div>
              <p style={{ color: "#cbd5e1", margin: "14px 0 0" }}>{grievance.description}</p>
              <div style={{ marginTop: "18px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button style={buttonStyle} onClick={() => updateStatus(grievance.id, "Resolved")}>
                  Mark Resolved
                </button>
                <button style={{ ...buttonStyle, background: "#f87171" }} onClick={() => updateStatus(grievance.id, "Rejected")}>
                  Reject
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const cardStyle = {
  background: "#111827",
  padding: "22px",
  borderRadius: "14px",
  border: "1px solid #283046"
};

const buttonStyle = {
  background: "#38bdf8",
  border: "none",
  borderRadius: "10px",
  color: "#000",
  padding: "10px 16px",
  cursor: "pointer"
};
