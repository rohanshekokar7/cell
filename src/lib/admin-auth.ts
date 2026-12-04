import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";

export const ALL_ADMIN_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.CONTENT_EDITOR,
  Role.REGISTRATION_MANAGER,
  Role.REVIEWER,
];

export const CONTENT_ADMIN_ROLES: Role[] = [Role.SUPER_ADMIN, Role.CONTENT_EDITOR];
export const REGISTRATION_ADMIN_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.REGISTRATION_MANAGER,
];
export const SUBMISSION_ADMIN_ROLES: Role[] = [Role.SUPER_ADMIN, Role.REVIEWER];

export function isAdminRole(role?: Role | string | null): boolean {
  if (!role) return false;
  return (ALL_ADMIN_ROLES as string[]).includes(role);
}

export async function getAdminActor(): Promise<{
  id: string;
  role: Role;
  email: string;
  name: string;
} | null> {
  const session = await auth();
  if (!session?.user?.id || !isAdminRole(session.user.role)) {
    return null;
  }
  return {
    id: session.user.id,
    role: session.user.role,
    email: session.user.email || "",
    name: session.user.name || "Admin",
  };
}
