export interface Landlord {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: string;
}

export interface Tenant {
  id: string;
  landlordId: string;
  name: string;
  phone: string;
  roomNumber: string;
  rentAmount: number;
  deposit: number;
  idProof: string;
  status: 'active' | 'inactive';
  createdAt: string;
}

export interface Payment {
  id: string;
  tenantId: string;
  landlordId: string;
  amount: number;
  date: string;
  month: string;
  year: number;
  status: 'paid' | 'pending';
}
