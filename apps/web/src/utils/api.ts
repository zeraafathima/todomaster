// Direct API calls that match your server setup
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

// Helper function to make authenticated requests
async function apiRequest(endpoint: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include", // This is important for Better Auth
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ 
      message: response.status === 401 ? "Unauthorized" : "Request failed" 
    }));
    throw error;
  }

  return response;
}

// Todo API functions that match your server routes
export const todosApi = {
  // Get all todos - matches GET /api/todos
  getAll: async () => {
    const response = await apiRequest("/todos");
    return await response.json();
  },

  // Create a new todo - matches POST /api/todos
  create: async (data: { title: string; description?: string }) => {
    const response = await apiRequest("/todos", {
      method: "POST",
      body: JSON.stringify({
        title: data.title,
        description: data.description || "",
      }),
    });
    return await response.json();
  },

  // Update a todo - matches PUT /api/todos/:id
  update: async (id: string, data: { title: string; description?: string }) => {
    const response = await apiRequest(`/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify({
        title: data.title,
        description: data.description || "",
      }),
    });
    return await response.json();
  },

  // Toggle todo completion - matches PATCH /api/todos/:id/toggle
  toggle: async (id: string) => {
    const response = await apiRequest(`/todos/${id}/toggle`, {
      method: "PATCH",
    });
    return await response.json();
  },

  // Delete a todo - matches DELETE /api/todos/:id
  delete: async (id: string) => {
    const response = await apiRequest(`/todos/${id}`, {
      method: "DELETE",
    });
    return await response.json();
  },

  // Get todo statistics - matches GET /api/todos/stats
  getStats: async () => {
    const response = await apiRequest("/todos/stats");
    return await response.json();
  },
};