const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Teacher" | "Staff";
  isActive: boolean;
  lastLogin: string | null;
};

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

export const setAuthTokens = (accessToken: string, refreshToken?: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
};

export const clearAuthTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
  sessionStorage.removeItem(REFRESH_TOKEN_KEY);
};

const toApiError = async (response: Response) => {
  try {
    const payload = await response.json();
    return payload?.message || "Request failed";
  } catch {
    return "Request failed";
  }
};

export const authHeaders = () => {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const loginRequest = async (email: string, password: string) => {
  const response = await fetch("/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) throw new Error(await toApiError(response));
  return response.json();
};

export const fetchMe = async (): Promise<AuthUser> => {
  const response = await fetch("/auth/me", {
    headers: {
      ...authHeaders(),
    },
    credentials: "include",
  });

  if (!response.ok) throw new Error(await toApiError(response));
  const payload = await response.json();
  return payload.user as AuthUser;
};
