export interface AuthUser {
  id: string;
  role: 'PATIENT' | 'DOCTOR' | 'HOSPITAL_STAFF' | 'HOSPITAL_ADMIN' | 'PLATFORM_ADMIN';
  fullName: string;
  phone: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
      sessionId?: string;
    }
  }
}
