export interface UserRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
  email_verified: number;
}

export interface SafeUser {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Explicitly maps a database row to a safe API DTO, guaranteeing password_hash
 * is never serialized or leaked through any endpoint.
 */
export function toSafeUser(row: UserRow): SafeUser {
  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    emailVerified: Boolean(row.email_verified),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
