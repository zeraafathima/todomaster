import { createAuthClient } from "better-auth/react";
import { useEffect, useState } from "react";

// Define simple types to avoid TypeScript inference issues
interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  image?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface Session {
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
    token: string;
    createdAt: Date;
    updatedAt: Date;
  } | null;
  user: User | null;
}

// Create auth client with ReturnType to avoid complex type inference
const authClient = createAuthClient({
  baseURL: "http://localhost:8000",
}) as ReturnType<typeof createAuthClient>;

export const useSession = (): {
  data: Session | null;
  isInitialPending: boolean;
  isPending: boolean;
  error: unknown;
  refetch: () => void;
  isAuthenticated: boolean;
} => {
  const { data, isPending, error, refetch } = authClient.useSession();
  const [isInitialPending, setIsInitialPending] = useState(true);

  useEffect(() => {
    if (error || data || !isPending) {
      setIsInitialPending(false);
    }
  }, [data, error, isPending]);

  return {
    data: data as Session | null,
    isInitialPending,
    isPending,
    error,
    refetch,
    isAuthenticated: !!(data as Session | null)?.user,
  };
};

// Export the auth client
export { authClient };

// Export types
export type { Session, User };