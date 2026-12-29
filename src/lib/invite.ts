import type { ParseResult } from "./input.ts";
import { isUuid } from "./input.ts";
import type { UserRole } from "../types/database.ts";

const STAFF_ROLES = ["santiye_sefi", "calisan"] as const;

export type StaffRole = (typeof STAFF_ROLES)[number];

export type InviteInput = {
  email: string;
  fullName: string;
  role: StaffRole;
  siteId: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isStaffRole(value: string): value is StaffRole {
  return STAFF_ROLES.includes(value as StaffRole);
}

export function canInviteRole(caller: UserRole, invited: string): invited is StaffRole {
  if (!isStaffRole(invited)) {
    return false;
  }
  if (caller === "admin") {
    return true;
  }
  return caller === "santiye_sefi" && invited === "calisan";
}

export function parseInviteForm(input: {
  email: string;
  fullName: string;
  role: string;
  siteId: string;
}): ParseResult<InviteInput> {
  const errors: Record<string, string> = {};
  const email = input.email.trim().toLowerCase();
  const fullName = input.fullName.trim();
  const siteId = input.siteId.trim();
  if (email.length < 3 || email.length > 320 || !EMAIL_PATTERN.test(email)) {
    errors["person-email"] = "Geçerli bir e-posta girin.";
  }
  if (fullName.length < 1) {
    errors["person-name"] = "Ad soyad zorunludur.";
  } else if (fullName.length > 120) {
    errors["person-name"] = "Ad soyad en fazla 120 karakter olabilir.";
  }
  if (!isStaffRole(input.role)) {
    errors["person-role"] = "Rol seçin.";
  }
  if (!isUuid(siteId)) {
    errors["person-site"] = "Şantiye seçin.";
  }
  if (Object.keys(errors).length > 0 || !isStaffRole(input.role)) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    value: { email, fullName, role: input.role, siteId },
  };
}
