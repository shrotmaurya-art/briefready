import { isMockEnabled } from "@/shared/mock-mode";

export type AuthUser = {
  id: string;
  email: string;
  email_verified: boolean;
};

const MOCK_USER: AuthUser = {
  id: "00000000-0000-0000-0000-000000000001",
  email: "mock.pm@example.com",
  email_verified: true,
};

export async function requireUser(): Promise<AuthUser> {
  if (isMockEnabled("platform")) {
    return MOCK_USER;
  }
  throw new Error("Not implemented: requireUser (Task 3.x)");
}

export async function requireVerifiedEmail(_user: AuthUser): Promise<void> {
  void _user;
  throw new Error("Not implemented: requireVerifiedEmail (Task 3.x)");
}
