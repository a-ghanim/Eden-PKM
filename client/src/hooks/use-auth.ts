import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { User } from "@shared/models/auth";

type SafeUser = Omit<User, "password">;

/** What the server said went wrong, or `otherwise` when it did not answer in JSON. */
async function reason(response: Response, otherwise: string): Promise<string> {
  const body = await response.json().catch(() => null);
  return typeof body?.message === "string" && response.status < 500 ? body.message : otherwise;
}

async function fetchUser(): Promise<SafeUser | null> {
  const response = await fetch("/api/auth/user", {
    credentials: "include",
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`${response.status}: ${response.statusText}`);
  }

  return response.json();
}

async function loginFn(data: { email: string; password: string }): Promise<SafeUser> {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await reason(response, "Orchard couldn’t sign you in. Try again in a minute."));
  }

  return response.json();
}

async function registerFn(data: { email: string; password: string; firstName?: string; lastName?: string }): Promise<SafeUser> {
  const response = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(await reason(response, "Orchard couldn’t create the account. Try again in a minute."));
  }

  return response.json();
}

async function logoutFn(): Promise<void> {
  await fetch("/api/logout", {
    method: "POST",
    credentials: "include",
  });
}

export function useAuth() {
  const queryClient = useQueryClient();

  /** Somebody else is here now: nothing fetched for the last person stays, and their own is fetched. */
  const arrive = (user: SafeUser | null) => {
    queryClient.setQueryData(["/api/auth/user"], user);
    queryClient.resetQueries({ predicate: (q) => !String(q.queryKey[0]).startsWith("/api/auth/") });
  };

  const { data: user, isLoading } = useQuery<SafeUser | null>({
    queryKey: ["/api/auth/user"],
    queryFn: fetchUser,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

  const loginMutation = useMutation({
    mutationFn: loginFn,
    onSuccess: arrive,
  });

  const registerMutation = useMutation({
    mutationFn: registerFn,
    onSuccess: arrive,
  });

  const logoutMutation = useMutation({
    mutationFn: logoutFn,
    onSuccess: () => arrive(null),
  });

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
  };
}
