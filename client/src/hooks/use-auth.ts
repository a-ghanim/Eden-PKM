import { useQuery, useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { commitDeletes } from "@/components/reader/pendingDelete";
import { forget } from "@/components/save/waiting";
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
  await commitDeletes();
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
  await commitDeletes();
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
  await commitDeletes();
  await fetch("/api/logout", {
    method: "POST",
    credentials: "include",
  });
}

/** Somebody else is here now: nothing fetched for the last person stays, and their own is fetched. */
async function arrived(queryClient: QueryClient, user: SafeUser | null) {
  // An older "who is this?" may still be on its way, and its answer would undo this one.
  await queryClient.cancelQueries({ queryKey: ["/api/auth/user"] });
  queryClient.setQueryData(["/api/auth/user"], user);
  void queryClient.resetQueries({ predicate: (q) => !String(q.queryKey[0]).startsWith("/api/auth/") });
}

let opening: Promise<SafeUser> | null = null;

/** A library to try, with no account. Asked for once, however many times the page mounts meanwhile. */
export async function openDemo(queryClient: QueryClient): Promise<void> {
  const failed = "The demo didn’t open. Try again in a minute.";
  opening ??= fetch("/api/demo", { method: "POST", credentials: "include" })
    .catch(() => {
      throw new Error(failed);
    })
    .then(async (response) => {
      if (!response.ok) throw new Error(await reason(response, failed));
      return response.json() as Promise<SafeUser>;
    })
    .finally(() => (opening = null));
  await arrived(queryClient, await opening);
}

export function useAuth() {
  const queryClient = useQueryClient();
  const arrive = (user: SafeUser | null) => arrived(queryClient, user);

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
    onSuccess: () => {
      // Leaving the demo drops what waited in Save: whoever signs in here next is not handed it.
      if (user?.guest) forget();
      return arrive(null);
    },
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
