const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  "",
);

import {
  ComplaintRecord,
  MLPrediction,
  DuplicateCheckResult,
  AnalyticsData,
  MLMetricsData,
  User,
} from "../types";

export const api = {
  // Auth
  async login(
    email: string,
    password = "pass",
  ): Promise<{ user: User; access_token: string }> {
    const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Login failed");
    }
    return res.json();
  },

  async register(
    data: Partial<User>,
  ): Promise<{ user: User; access_token: string }> {
    const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Registration failed");
    return res.json();
  },

  async getSeedUsers(): Promise<{ users: Array<User & { password: string }> }> {
    const res = await fetch(`${API_BASE_URL}/api/auth/seed-users`);
    return res.json();
  },

  // ML
  async predictComplaint(text: string): Promise<MLPrediction> {
    const res = await fetch(`${API_BASE_URL}/api/ml/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (!res.ok) throw new Error("Prediction service failed");
    return res.json();
  },

  async checkDuplicates(
    text: string,
    hostel_block?: string,
  ): Promise<DuplicateCheckResult> {
    const res = await fetch(`${API_BASE_URL}/api/ml/duplicate-check`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, hostel_block }),
    });
    if (!res.ok) throw new Error("Duplicate check failed");
    return res.json();
  },

  async getMLMetrics(): Promise<MLMetricsData> {
    const res = await fetch(`${API_BASE_URL}/api/ml/metrics`);
    if (!res.ok) throw new Error("Failed to fetch ML metrics");
    return res.json();
  },

  async retrainModels(csvContent: string): Promise<{
    success: boolean;
    message: string;
    newVersion: string;
    trainedSamples: number;
  }> {
    const res = await fetch(`${API_BASE_URL}/api/ml/retrain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ csvContent }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Retraining failed");
    }
    return res.json();
  },

  // Student Complaints
  async getMyComplaints(
    email: string,
    name?: string,
  ): Promise<ComplaintRecord[]> {
    const params = new URLSearchParams({ email });
    if (name) params.append("name", name);
    const res = await fetch(
      `${API_BASE_URL}/api/complaints/my?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch complaints");
    return res.json();
  },

  async submitComplaint(data: {
    title: string;
    description: string;
    hostel_block: string;
    location_details?: string;
    student_id: string;
    student_name: string;
    student_email: string;
  }): Promise<ComplaintRecord> {
    const res = await fetch(`${API_BASE_URL}/api/complaints`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Failed to submit complaint");
    }
    return res.json();
  },

  async getComplaint(id: string): Promise<ComplaintRecord> {
    const res = await fetch(`${API_BASE_URL}/api/complaints/${id}`);
    if (!res.ok) throw new Error("Complaint not found");
    return res.json();
  },

  async submitFeedback(
    id: string,
    feedback: { rating: number; comments: string; is_reopened?: boolean },
  ): Promise<ComplaintRecord> {
    const res = await fetch(`${API_BASE_URL}/api/complaints/${id}/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(feedback),
    });
    if (!res.ok) throw new Error("Failed to submit feedback");
    return res.json();
  },

  // Admin
  async getAllComplaints(filters?: {
    category?: string;
    priority?: string;
    status?: string;
    block?: string;
    department?: string;
    search?: string;
  }): Promise<{ total: number; complaints: ComplaintRecord[] }> {
    const params = new URLSearchParams();
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => {
        if (v && v !== "all") params.append(k, v);
      });
    }
    const res = await fetch(
      `${API_BASE_URL}/api/admin/complaints?${params.toString()}`,
    );
    if (!res.ok) throw new Error("Failed to fetch admin complaints");
    return res.json();
  },

  async updateComplaintAdmin(
    id: string,
    updates: {
      status?: string;
      category?: string;
      priority?: string;
      department?: string;
      remarks?: string;
      admin_name?: string;
    },
  ): Promise<ComplaintRecord> {
    const res = await fetch(`${API_BASE_URL}/api/admin/complaints/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updates),
    });
    if (!res.ok) throw new Error("Update failed");
    return res.json();
  },

  async getAnalytics(): Promise<AnalyticsData> {
    const res = await fetch(`${API_BASE_URL}/api/admin/analytics`);
    if (!res.ok) throw new Error("Failed to fetch analytics");
    return res.json();
  },

  getExportCSVUrl(): string {
    return `${API_BASE_URL}/api/admin/export-csv`;
  },

  // Staff
  async getStaffComplaints(department: string): Promise<ComplaintRecord[]> {
    const res = await fetch(
      `${API_BASE_URL}/api/staff/complaints?department=${encodeURIComponent(department)}`,
    );
    if (!res.ok) throw new Error("Failed to fetch staff queue");
    return res.json();
  },

  async updateComplaintStaff(
    id: string,
    data: { status: string; remarks: string; staff_name: string },
  ): Promise<ComplaintRecord> {
    const res = await fetch(
      `${API_BASE_URL}/api/staff/complaints/${id}/status`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      },
    );
    if (!res.ok) throw new Error("Status update failed");
    return res.json();
  },
};
