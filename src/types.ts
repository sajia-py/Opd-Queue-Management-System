export type TokenStatus = 'waiting' | 'called' | 'absent' | 'finished' | 'priority';
export type ClinicStatus = 'available' | 'busy' | 'on-break';

export interface Token {
  id: string;
  clinicId: string;
  tokenNumber: number;
  patientName: string;
  patientPhone: string;
  status: TokenStatus;
  createdAt: any; // Timestamp
  calledAt?: any; // Timestamp
  priority: boolean;
}

export interface Clinic {
  id: string;
  name: string;
  urduName: string;
  roomNumber: string;
  doctorName: string;
  status: ClinicStatus;
  currentNumber: number;
  lastUpdated: any; // Timestamp
}

export interface UserProfile {
  uid: string;
  role: 'admin' | 'doctor' | 'receptionist';
  clinicId?: string; // For doctors
}
