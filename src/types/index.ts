export interface User {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin' | 'staff';
  hostel_block?: string | null;
  room_number?: string | null;
  department?: string | null;
}

export interface ComplaintRecord {
  id: string;
  reference_id: string;
  title: string;
  description: string;
  hostel_block: string;
  location_details: string;
  student_id: string;
  student_name: string;
  student_email: string;
  category: string;
  predicted_category: string;
  category_confidence: number;
  priority: 'Low' | 'Medium' | 'High';
  predicted_priority: 'Low' | 'Medium' | 'High';
  priority_confidence: number;
  department: string;
  status: 'pending' | 'in_progress' | 'resolved' | 'rejected';
  safety_alert: boolean;
  safety_hazard_type: string | null;
  created_at: string;
  updated_at: string;
  resolved_at: string | null;
  resolution_time_hours: number | null;
  resolution_remarks: string | null;
  status_history: Array<{
    id: string;
    changed_by_name: string;
    old_status: string;
    new_status: string;
    remarks: string;
    timestamp: string;
  }>;
  feedback?: {
    rating: number;
    comments: string;
    submitted_at: string;
  };
}

export interface MLPrediction {
  predictedCategory: string;
  categoryConfidence: number;
  categoryProbabilities: Record<string, number>;
  predictedPriority: 'Low' | 'Medium' | 'High';
  priorityConfidence: number;
  priorityProbabilities: Record<string, number>;
  recommendedDepartment: string;
  safetyAlert: boolean;
  safetyHazardType: string | null;
  safetyLabel: string | null;
  safetyOverrideReason: string | null;
}

export interface DuplicateMatch {
  complaintId: string;
  referenceId: string;
  title: string;
  similarityScore: number;
  status: string;
  location: string;
  date: string;
}

export interface DuplicateCheckResult {
  hasPotentialDuplicate: boolean;
  matches: DuplicateMatch[];
}

export interface AnalyticsData {
  summary: {
    total: number;
    pending: number;
    inProgress: number;
    resolved: number;
    highPriority: number;
    safetyAlerts: number;
    avgResolutionHours: number;
  };
  categoryData: Array<{ name: string; count: number; percentage: number }>;
  priorityData: Array<{ name: string; count: number; percentage: number }>;
  blockData: Array<{ name: string; count: number }>;
  departmentData: Array<{
    name: string;
    total: number;
    resolved: number;
    pending: number;
    resolutionRate: number;
  }>;
}

export interface MLMetricsData {
  metadata: {
    dataset_version: string;
    train_samples: number;
    test_samples: number;
    best_category_model: string;
    best_priority_model: string;
    evaluation_timestamp?: string;
  };
  category_models_comparison: Record<string, {
    test_accuracy: number;
    macro_f1: number;
    cv_f1_macro_mean?: number;
    report?: any;
    confusion_matrix?: number[][];
    labels?: string[];
  }>;
  priority_models_comparison: Record<string, {
    test_accuracy: number;
    macro_f1: number;
    cv_f1_macro_mean?: number;
    report?: any;
    confusion_matrix?: number[][];
    labels?: string[];
  }>;
}
