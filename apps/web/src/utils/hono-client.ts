import { hc } from "hono/client";

// Create a simple typed client without complex typing for now
const baseUrl = "http://localhost:8080";

export const client = hc(baseUrl, {
  fetch: (input: RequestInfo | URL, init?: RequestInit) => {
    const headers = new Headers(init?.headers);
    
    // Add auth headers if available
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("auth-token") || 
                    document.cookie
                      .split("; ")
                      .find(row => row.startsWith("auth-token="))
                      ?.split("=")[1];

      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }

    return fetch(input, {
      ...init,
      headers,
      credentials: "include",
    });
  },
});