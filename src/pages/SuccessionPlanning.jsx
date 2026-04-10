import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";

export default function SuccessionPlanning() {
  const [employees, setEmployees] = useState([]);
  const [plans, setPlans] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [empRes, planRes] = await Promise.all([
      supabase.from("employees").select("id, first_name, last_name, designation, department"),
      supabase.from("succession_plans").select("*, employees(first_name, last_name)")
    ]);

    if (empRes.error) {
      console.error(empRes.error.message);
      setEmployees([]);
    } else {
      setEmployees(empRes.data || []);
    }

    if (planRes.error) {
      console.error(planRes.error.message);
      setPlans([]);
    } else {
      setPlans(planRes.data || []);
    }

    setLoading(false);
  };

  const addSuccession = async () => {
    if (!selectedEmployee || !targetRole) {
      alert("Select an employee and target role.");
      return;
    }

    const { error } = await supabase.from("succession_plans").insert([{
      employee_id: selectedEmployee,
      target_role: targetRole,
      status: "Pipeline",
      created_at: new Date().toISOString()
    }] );

    if (error) {
      alert("Unable to add succession candidate: " + error.message);
      return;
    }

    setSelectedEmployee("");
    setTargetRole("");
    fetchData();
  };

  const removePlan = async (id) => {
    const { error } = await supabase.from("succession_plans").delete().eq("id", id);
    if (error) {
      alert("Unable to remove plan: " + error.message);
      return;
    }
    fetchData();
  };

  return (
    <div style={{ padding: "20px", color: "white" }}>
      <h2 style={{ color: "#38bdf8" }}>Succession Planning</h2>
      <p style={{ color: "#94a3b8" }}>Build the talent pipeline for future roles.</p>

      <div style={{ marginTop: "20px", display: "grid", gap: "20px" }}>
        <div style={cardStyle}>
          <div style={{ display: "grid", gap: "16px" }}>
            <div>
              <label style={labelStyle}>Select Employee</label>
              <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} style={inputStyle}>
                <option value="">Choose employee</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>{emp.first_name} {emp.last_name} ({emp.designation})</option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Target Role</label>
              <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="Role they can grow into" style={inputStyle} />
            </div>
            <button onClick={addSuccession} style={submitStyle}>Add to Succession Pipeline</button>
          </div>
        </div>

        <div style={cardStyle}>
          <h3 style={{ marginBottom: "16px", color: "#e2e8f0" }}>Succession Pipeline</h3>
          {loading ? (
            <p style={{ color: "#94a3b8" }}>Loading planning data...</p>
          ) : plans.length === 0 ? (
            <p style={{ color: "#94a3b8" }}>No succession candidates added yet.</p>
          ) : (
            plans.map((plan) => (
              <div key={plan.id} style={{ marginBottom: "16px", padding: "16px", background: "#0f172a", borderRadius: "12px", border: "1px solid #374151" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "center", flexWrap: "wrap" }}>
                  <div>
                    <strong>{plan.employees?.first_name} {plan.employees?.last_name}</strong>
                    <div style={{ color: "#94a3b8", fontSize: "13px" }}>{plan.target_role}</div>
                  </div>
                  <button onClick={() => removePlan(plan.id)} style={{ ...submitStyle, background: "#ef4444" }}>Remove</button>
                </div>
                <div style={{ color: "#cbd5e1", marginTop: "10px" }}>Status: {plan.status}</div>
              </div>
            ))
          )}
        </div>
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
const inputStyle = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: "10px",
  border: "1px solid #374151",
  background: "#0f172a",
  color: "white",
  outline: "none"
};
const labelStyle = { color: "#94a3b8", display: "block", marginBottom: "8px" };
const submitStyle = {
  background: "#38bdf8",
  border: "none",
  borderRadius: "10px",
  padding: "12px 18px",
  color: "#000",
  fontWeight: "700",
  cursor: "pointer"
};
