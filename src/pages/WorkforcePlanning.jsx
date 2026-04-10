import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function WorkforcePlanning() {
  const [title, setTitle] = useState("");
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("job_postings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error.message);
      setJobs([]);
    } else {
      setJobs(data || []);
    }
    setLoading(false);
  };

  const postJob = async () => {
    if (!title.trim()) {
      alert("Please enter a job title.");
      return;
    }

    const { error } = await supabase.from("job_postings").insert([
      { job_title: title.trim(), vacancies: 1, created_at: new Date().toISOString() }
    ]);

    if (error) {
      alert("Unable to post job: " + error.message);
      return;
    }

    setTitle("");
    fetchJobs();
  };

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#38bdf8" }}>Workforce Planning</h2>
      <p style={{ color: "#94a3b8" }}>Post vacancies and manage open hiring requests.</p>

      <div style={{ display: "grid", gap: "20px", marginTop: "20px" }}>
        <div style={{ padding: "20px", background: "#111827", borderRadius: "12px", border: "1px solid #283046" }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New job title, e.g. Backend Developer"
            style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #374151", background: "#0f172a", color: "white" }}
          />
          <button
            onClick={postJob}
            style={{ marginTop: "15px", padding: "12px 18px", borderRadius: "10px", border: "none", background: "#38bdf8", color: "#000", fontWeight: "bold", cursor: "pointer" }}
          >
            Post Job Opening
          </button>
        </div>

        <div style={{ padding: "20px", background: "#111827", borderRadius: "12px", border: "1px solid #283046" }}>
          <h3 style={{ marginBottom: "15px" }}>Open Positions</h3>
          {loading ? (
            <p>Loading jobs...</p>
          ) : jobs.length === 0 ? (
            <p>No open positions yet.</p>
          ) : (
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: "12px" }}>
              {jobs.map((job) => (
                <li key={job.id} style={{ padding: "15px", borderRadius: "10px", background: "#0f172a", border: "1px solid #374151" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                    <strong>{job.job_title}</strong>
                    <span style={{ color: "#94a3b8", fontSize: "12px" }}>{job.vacancies || 1} Vacancy</span>
                  </div>
                  <div style={{ color: "#9ca3af", marginTop: "8px", fontSize: "13px" }}>
                    Posted on {new Date(job.created_at || job.createdAt).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}