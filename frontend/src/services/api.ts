// ✅ Environment-safe API base URL for Vite
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

// API Response Types
interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

interface LoginResponse {
  token: string;
  user: {
    id: string;
    username: string;
    email: string;
    userType: "admin" | "student" | "faculty";
    profile: Record<string, unknown>;
    lastLogin: string;
  };
};

// Linkwee API (posts, comments, messages)
export const linkweeAPI = {
  // Posts
  listPosts: async (params: { page?: number; limit?: number } = {}) => {
    const qs = new URLSearchParams();
    if (params.page) qs.append("page", String(params.page));
    if (params.limit) qs.append("limit", String(params.limit));
    const endpoint = `/linkwee/posts${qs.toString() ? `?${qs}` : ""}`;
    return await apiRequest<{ posts: any[]; pagination: { page: number; limit: number; total: number; pages: number } }>(endpoint);
  },
  uploadImage: async (file: File) => {
    const form = new FormData();
    form.append("image", file);
    const url = `${API_BASE_URL}/linkwee/uploads`;
    const token = localStorage.getItem("authToken");
    const response = await fetch(url, {
      method: "POST",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: form,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Upload failed");
    return data as ApiResponse<{ imageUrl: string; absoluteUrl?: string; filename?: string }>;
  },
  createPost: async (payload: { imageUrl: string; caption?: string }) => {
    return await apiRequest("/linkwee/posts", { method: "POST", body: JSON.stringify(payload) });
  },
  likePost: async (postId: string) => {
    return await apiRequest(`/linkwee/posts/${postId}/like`, { method: "POST" });
  },
  unlikePost: async (postId: string) => {
    return await apiRequest(`/linkwee/posts/${postId}/like`, { method: "DELETE" });
  },
  clearAllPosts: async () => {
    return await apiRequest(`/linkwee/posts/clear-all`, { method: "DELETE" });
  },

  // Comments
  listComments: async (postId: string) => {
    return await apiRequest<{ comments: any[] }>(`/linkwee/posts/${postId}/comments`);
  },
  addComment: async (postId: string, payload: { text: string; parentComment?: string }) => {
    return await apiRequest(`/linkwee/posts/${postId}/comments`, { method: "POST", body: JSON.stringify(payload) });
  },

  // Messages (student broadcast + replies)
  listMessages: async () => {
    return await apiRequest<{ messages: any[] }>("/linkwee/messages");
  },
  createMessage: async (payload: { text: string; parentMessage?: string }) => {
    return await apiRequest("/linkwee/messages", { method: "POST", body: JSON.stringify(payload) });
  },
};

interface Application {
  _id: string;
  applicationId: string;
  type: "student" | "faculty";
  status: "pending" | "approved" | "rejected" | "shortlisted";
  email: string;
  phone: string;
  whyFisat: string;
  studentData?: Record<string, unknown>;
  facultyData?: Record<string, unknown>;
  credentials?: {
    username: string;
    password?: string;
  };
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

// Helper function to get auth token
const getAuthToken = (): string | null => {
  return localStorage.getItem("authToken");
};

// Helper function to get auth headers
const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    "Content-Type": "application/json",
    ...(token && { Authorization: `Bearer ${token}` }),
  };
};

// Generic API request function
const apiRequest = async <T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> => {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: getAuthHeaders(),
      ...options,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "API request failed");
    }

    return data;
  } catch (error) {
    console.error("API Request Error:", error);

    // Return mock response for development when backend is not available
    if (error instanceof TypeError && error.message.includes('fetch')) {
      console.warn("🔧 Backend not available - returning mock response");
      return {
        success: false,
        message: "Backend server not available. Please start the backend server or enable mock mode.",
        data: null as T
      };
    }

    throw error;
  }
};

// Authentication API
export const authAPI = {
  // Login user
  login: async (username: string, password: string): Promise<LoginResponse> => {
    const response = await apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });

    if (response.success && response.data) {
      // Store token in localStorage
      localStorage.setItem("authToken", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    }

    throw new Error(response.message || "Login failed");
  },

  // Signup user
  signup: async (params: {
    username: string;
    email: string;
    password: string;
    userType: "admin" | "student" | "faculty";
    name: string;
    phone?: string;
    profile?: Record<string, unknown>;
  }): Promise<LoginResponse> => {
    const response = await apiRequest<LoginResponse>("/auth/signup", {
      method: "POST",
      body: JSON.stringify(params),
    });

    if (response.success && response.data) {
      localStorage.setItem("authToken", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return response.data;
    }

    throw new Error(response.message || "Signup failed");
  },

  // Get current user profile
  getProfile: async () => {
    const response = await apiRequest<{ user: LoginResponse["user"] }>(
      "/auth/me"
    );
    return response.data?.user;
  },

  // Logout user
  logout: async () => {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (error) {
      // Continue with logout even if API call fails
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
    }
  },

  // Change password
  changePassword: async (currentPassword: string, newPassword: string) => {
    return await apiRequest("/auth/change-password", {
      method: "PUT",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },

  // Update profile
  updateProfile: async (profile: Record<string, unknown>) => {
    const response = await apiRequest<{ user: LoginResponse["user"] }>("/auth/profile", {
      method: "PUT",
      body: JSON.stringify({ profile }),
    });
    if (response.success && response.data) {
      const existing = apiUtils.getCurrentUser();
      const updated = { ...(existing || {}), ...response.data.user } as LoginResponse["user"];
      localStorage.setItem("user", JSON.stringify(updated));
      return updated;
    }
    throw new Error(response.message || "Profile update failed");
  },
};

// Applications API
export const applicationsAPI = {
  // Submit new application
  submit: async (applicationData: Record<string, unknown>) => {
    return await apiRequest("/applications/submit", {
      method: "POST",
      body: JSON.stringify(applicationData),
    });
  },

  // Check application status
  getStatus: async (applicationId: string) => {
    return await apiRequest(`/applications/status/${applicationId}`);
  },

  // Get applications by email
  getMyApplications: async (email: string) => {
    return await apiRequest("/applications/my-applications", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },

  // Get latest application for current user
  getMyLatest: async () => {
    return await apiRequest<{ application: any }>("/applications/my-latest");
  },
};

// Admin API
export const adminAPI = {
  // Get all applications with filtering
  getApplications: async (
    filters: {
      status?: string;
      type?: string;
      page?: number;
      limit?: number;
    } = {}
  ) => {
    const queryParams = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) queryParams.append(key, value.toString());
    });

    const endpoint = `/admin/applications${
      queryParams.toString() ? `?${queryParams}` : ""
    }`;
    return await apiRequest<{
      applications: Application[];
      pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
      };
      statistics: {
        total: number;
        pending: number;
        approved: number;
        rejected: number;
        shortlisted: number;
      };
    }>(endpoint);
  },

  // Get single application details
  getApplication: async (id: string) => {
    return await apiRequest<{ application: Application }>(
      `/admin/applications/${id}`
    );
  },

  // Approve application
  approveApplication: async (id: string, reviewNotes?: string) => {
    return await apiRequest(`/admin/applications/${id}/approve`, {
      method: "PUT",
      body: JSON.stringify({ reviewNotes }),
    });
  },

  // Reject application
  rejectApplication: async (id: string, reviewNotes?: string) => {
    return await apiRequest(`/admin/applications/${id}/reject`, {
      method: "PUT",
      body: JSON.stringify({ reviewNotes }),
    });
  },

  // Shortlist faculty application
  shortlistApplication: async (id: string, reviewNotes?: string) => {
    return await apiRequest(`/admin/applications/${id}/shortlist`, {
      method: "PUT",
      body: JSON.stringify({ reviewNotes }),
    });
  },

  // Get dashboard statistics
  getDashboardStats: async () => {
    return await apiRequest("/admin/dashboard-stats");
  },
};

// Utility functions
export const apiUtils = {
  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!getAuthToken();
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const userStr = localStorage.getItem("user");
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check user type
  isAdmin: (): boolean => {
    const user = apiUtils.getCurrentUser();
    return user?.userType === "admin";
  },

  isStudent: (): boolean => {
    const user = apiUtils.getCurrentUser();
    return user?.userType === "student";
  },

  isFaculty: (): boolean => {
    const user = apiUtils.getCurrentUser();
    return user?.userType === "faculty";
  },

  // Clear all stored data
  clearStorage: () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
  },
};

// Notes API (Materials)
export const notesAPI = {
  list: async (params: { q?: string; subject?: string; course?: string; tags?: string; page?: number; limit?: number } = {}) => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") queryParams.append(k, String(v));
    });
    const endpoint = `/notes${queryParams.toString() ? `?${queryParams}` : ""}`;
    return await apiRequest<{ notes: any[]; pagination: { current: number; pages: number; total: number; limit: number } }>(endpoint);
  },
  get: async (id: string) => {
    return await apiRequest<{ note: any }>(`/notes/${id}`);
  },
  create: async (note: { title: string; content: string; subject?: string; course?: string; tags?: string[]; isPublished?: boolean }) => {
    return await apiRequest(`/notes`, { method: "POST", body: JSON.stringify(note) });
  },
  update: async (id: string, note: Partial<{ title: string; content: string; subject?: string; course?: string; tags?: string[]; isPublished?: boolean }>) => {
    return await apiRequest(`/notes/${id}`, { method: "PUT", body: JSON.stringify(note) });
  },
  remove: async (id: string) => {
    return await apiRequest(`/notes/${id}`, { method: "DELETE" });
  },
};

// Direct Messages API
export const dmAPI = {
  getOrCreateThread: async (userId: string) => {
    return await apiRequest<{ thread: any }>(`/linkwee/dm/thread/${userId}`, { method: "POST" });
  },
  listThreads: async () => {
    return await apiRequest<{ threads: any[] }>(`/linkwee/dm/threads`);
  },
  listMessages: async (threadId: string) => {
    return await apiRequest<{ messages: any[] }>(`/linkwee/dm/${threadId}/messages`);
  },
  sendMessage: async (threadId: string, text: string) => {
    return await apiRequest<{ message: any }>(`/linkwee/dm/${threadId}/messages`, { method: "POST", body: JSON.stringify({ text }) });
  },
};

export default {
  authAPI,
  applicationsAPI,
  adminAPI,
  apiUtils,
  notesAPI,
  linkweeAPI,
  dmAPI,
};
