import { AgreementStatus, CustomerAgreement, AgreementAuditLog } from '../types/customer';
import { RentalAgreement } from '../types/admin';
import { Booking } from '../types/booking';

const INITIAL_AGREEMENTS_LIST: CustomerAgreement[] = [
  {
    id: 'rag-2026-01',
    agreementNumber: 'RA-2026-982101',
    userId: 'usr_cust_1',
    bookingId: 'bk-1001',
    bookingNumber: 'BK-892101',
    vehicleTitle: '2024 Porsche 911 GT3 RS',
    vehiclePlate: 'NY-VIP-911',
    startDate: '2026-08-01',
    endDate: '2026-08-04',
    dailyRate: 950,
    totalAmount: 3106.5,
    securityDeposit: 2500,
    termsVersion: 'v2.4 - Luxury Vehicle Indemnity',
    status: 'FULLY_SIGNED',
    customerSignedAt: '2026-07-20T14:31:30Z',
    customerSignatureUrl: 'Alexander Wright [E-Signed]',
    customerSignerName: 'Alexander Wright',
    customerIpAddress: '192.168.1.104',
    companySignedAt: '2026-07-20T14:35:00Z',
    companySignatureUrl: 'DriveX Executive Seal',
    companySignerName: 'Executive Director (DriveX)',
    companyIpAddress: '10.0.4.12',
    signedAt: '2026-07-20T14:35:00Z',
    signatureUrl: 'Alexander Wright & DriveX Corp',
    auditHistory: [
      {
        id: 'aud-1',
        action: 'Agreement Generated',
        actorName: 'System Auto Generator',
        actorRole: 'SYSTEM',
        timestamp: '2026-07-20T14:30:00Z',
        ipAddress: '10.0.0.1',
        notes: 'Initial binding contract generated upon booking submission.',
      },
      {
        id: 'aud-2',
        action: 'Customer Signed',
        actorName: 'Alexander Wright',
        actorRole: 'CUSTOMER',
        timestamp: '2026-07-20T14:31:30Z',
        ipAddress: '192.168.1.104',
        notes: 'Digital signature applied via web canvas pad.',
      },
      {
        id: 'aud-3',
        action: 'Company Signed',
        actorName: 'Executive Director (DriveX)',
        actorRole: 'ADMIN',
        timestamp: '2026-07-20T14:35:00Z',
        ipAddress: '10.0.4.12',
        notes: 'Corporate seal and official executive approval verified.',
      },
    ],
  },
  {
    id: 'rag-2026-02',
    agreementNumber: 'RA-2026-982099',
    userId: 'usr_cust_1',
    bookingId: 'bk-1004',
    bookingNumber: 'BK-892099',
    vehicleTitle: '2023 Ferrari Roma Spider',
    vehiclePlate: 'NY-LUX-777',
    startDate: '2026-06-10',
    endDate: '2026-06-13',
    dailyRate: 1100,
    totalAmount: 3597,
    securityDeposit: 3000,
    termsVersion: 'v2.3 - Supercar Terms',
    status: 'PENDING_CUSTOMER_SIGNATURE',
    customerSignerName: 'Alexander Wright',
    auditHistory: [
      {
        id: 'aud-201',
        action: 'Agreement Generated',
        actorName: 'System Compliance Engine',
        actorRole: 'SYSTEM',
        timestamp: '2026-06-01T10:00:00Z',
        ipAddress: '10.0.0.1',
        notes: 'Rental contract prepared and pending customer execution.',
      },
    ],
  },
  {
    id: 'rag-2026-03',
    agreementNumber: 'RA-2026-892103',
    userId: 'usr_cust_3',
    bookingId: 'bk-1003',
    bookingNumber: 'BK-892103',
    vehicleTitle: 'Lamborghini Urus Performante',
    vehiclePlate: 'URUS-PERF',
    startDate: '2026-08-10',
    endDate: '2026-08-12',
    dailyRate: 1200,
    totalAmount: 2616,
    securityDeposit: 2000,
    termsVersion: 'v2.4 - Supercar Terms',
    status: 'PENDING_COMPANY_SIGNATURE',
    customerSignedAt: '2026-07-27T16:15:00Z',
    customerSignatureUrl: 'Marcus Vance [E-Signed]',
    customerSignerName: 'Marcus Vance',
    customerIpAddress: '172.16.2.88',
    auditHistory: [
      {
        id: 'aud-301',
        action: 'Agreement Generated',
        actorName: 'System Compliance Engine',
        actorRole: 'SYSTEM',
        timestamp: '2026-07-27T16:00:00Z',
        ipAddress: '10.0.0.1',
      },
      {
        id: 'aud-302',
        action: 'Customer Signed',
        actorName: 'Marcus Vance',
        actorRole: 'CUSTOMER',
        timestamp: '2026-07-27T16:15:00Z',
        ipAddress: '172.16.2.88',
        notes: 'E-Signed by customer. Awaiting company countersignature.',
      },
    ],
  },
];

class AgreementStore {
  private static instance: AgreementStore;
  public agreements: CustomerAgreement[] = [...INITIAL_AGREEMENTS_LIST];

  public static getInstance(): AgreementStore {
    if (!AgreementStore.instance) {
      AgreementStore.instance = new AgreementStore();
    }
    return AgreementStore.instance;
  }
}

export class AgreementService {
  private store = AgreementStore.getInstance();

  async getAgreementsForUser(userId: string): Promise<CustomerAgreement[]> {
    return this.store.agreements.filter((a) => a.userId === userId);
  }

  async getAllAgreements(): Promise<CustomerAgreement[]> {
    return this.store.agreements;
  }

  async getAgreementById(id: string): Promise<CustomerAgreement | null> {
    return this.store.agreements.find((a) => a.id === id || a.agreementNumber === id) || null;
  }

  async getAgreementByBookingId(bookingIdOrNumber: string): Promise<CustomerAgreement | null> {
    return (
      this.store.agreements.find(
        (a) => a.bookingId === bookingIdOrNumber || a.bookingNumber === bookingIdOrNumber
      ) || null
    );
  }

  async generateAgreementForBooking(booking: Booking, userName: string): Promise<CustomerAgreement> {
    const existing = await this.getAgreementByBookingId(booking.id);
    if (existing) return existing;

    const agreementNum = `RA-2026-${booking.bookingNumber.replace(/\D/g, '') || Math.floor(100000 + Math.random() * 900000)}`;
    const nowIso = new Date().toISOString();

    const newAgreement: CustomerAgreement = {
      id: `rag-${Date.now()}`,
      agreementNumber: agreementNum,
      userId: booking.userId,
      bookingId: booking.id,
      bookingNumber: booking.bookingNumber,
      vehicleTitle: booking.vehicle?.title || 'Luxury Performance Vehicle',
      vehiclePlate: booking.vehicle?.licensePlate || 'NY-VIP-88',
      startDate: typeof booking.startDate === 'string' ? booking.startDate : booking.startDate.toISOString().split('T')[0],
      endDate: typeof booking.endDate === 'string' ? booking.endDate : booking.endDate.toISOString().split('T')[0],
      dailyRate: booking.dailyRate || 350,
      totalAmount: booking.totalAmount || 1050,
      securityDeposit: 2000,
      termsVersion: 'v2.4 - Executive VIP Rental Terms',
      status: 'PENDING_CUSTOMER_SIGNATURE',
      customerSignerName: userName,
      auditHistory: [
        {
          id: `aud-${Date.now()}-1`,
          action: 'Agreement Generated',
          actorName: 'System Compliance Engine',
          actorRole: 'SYSTEM',
          timestamp: nowIso,
          ipAddress: '10.0.0.1',
          notes: 'Contract auto-generated upon reservation creation.',
        },
      ],
    };

    this.store.agreements.unshift(newAgreement);
    return newAgreement;
  }

  async customerSignAgreement(
    agreementId: string,
    userId: string,
    signatureDataUrl: string,
    signerName: string,
    ipAddress: string = '192.168.1.100'
  ): Promise<CustomerAgreement> {
    const agreement = this.store.agreements.find((a) => a.id === agreementId && a.userId === userId);
    if (!agreement) {
      throw new Error('Agreement not found or access denied');
    }

    const nowIso = new Date().toISOString();
    agreement.customerSignatureUrl = signatureDataUrl;
    agreement.customerSignerName = signerName;
    agreement.customerSignedAt = nowIso;
    agreement.customerIpAddress = ipAddress;

    // Transition status to PENDING_COMPANY_SIGNATURE or CUSTOMER_SIGNED
    agreement.status = 'PENDING_COMPANY_SIGNATURE';

    if (!agreement.auditHistory) agreement.auditHistory = [];
    agreement.auditHistory.push({
      id: `aud-${Date.now()}`,
      action: 'Customer Signed',
      actorName: signerName,
      actorRole: 'CUSTOMER',
      timestamp: nowIso,
      ipAddress,
      notes: 'Customer e-signature recorded successfully.',
    });

    return agreement;
  }

  async companySignAgreement(
    agreementId: string,
    adminName: string,
    signatureDataUrl: string,
    ipAddress: string = '10.0.4.15'
  ): Promise<CustomerAgreement> {
    const agreement = this.store.agreements.find((a) => a.id === agreementId);
    if (!agreement) {
      throw new Error('Agreement not found');
    }

    const nowIso = new Date().toISOString();
    agreement.companySignatureUrl = signatureDataUrl;
    agreement.companySignerName = adminName;
    agreement.companySignedAt = nowIso;
    agreement.companyIpAddress = ipAddress;

    // After company signs, agreement becomes FULLY_SIGNED
    agreement.status = 'FULLY_SIGNED';
    agreement.signedAt = nowIso;

    if (!agreement.auditHistory) agreement.auditHistory = [];
    agreement.auditHistory.push({
      id: `aud-${Date.now()}`,
      action: 'Company Signed',
      actorName: adminName,
      actorRole: 'ADMIN',
      timestamp: nowIso,
      ipAddress,
      notes: 'Official company countersignature applied. Agreement is fully binding.',
    });

    return agreement;
  }

  async approveAgreement(agreementId: string, adminName: string): Promise<CustomerAgreement> {
    const agreement = this.store.agreements.find((a) => a.id === agreementId);
    if (!agreement) throw new Error('Agreement not found');

    const nowIso = new Date().toISOString();
    agreement.status = 'FULLY_SIGNED';
    if (!agreement.companySignedAt) {
      agreement.companySignedAt = nowIso;
      agreement.companySignerName = adminName;
      agreement.companySignatureUrl = 'DriveX Executive Seal';
    }

    if (!agreement.auditHistory) agreement.auditHistory = [];
    agreement.auditHistory.push({
      id: `aud-${Date.now()}`,
      action: 'Company Signed',
      actorName: adminName,
      actorRole: 'ADMIN',
      timestamp: nowIso,
      notes: 'Admin approved and counter-signed agreement.',
    });

    return agreement;
  }

  async rejectAgreement(agreementId: string, adminName: string, reason: string): Promise<CustomerAgreement> {
    const agreement = this.store.agreements.find((a) => a.id === agreementId);
    if (!agreement) throw new Error('Agreement not found');

    const nowIso = new Date().toISOString();
    agreement.status = 'REJECTED';

    if (!agreement.auditHistory) agreement.auditHistory = [];
    agreement.auditHistory.push({
      id: `aud-${Date.now()}`,
      action: 'Agreement Rejected',
      actorName: adminName,
      actorRole: 'ADMIN',
      timestamp: nowIso,
      notes: `Agreement rejected by admin: ${reason}`,
    });

    return agreement;
  }

  async recordAudit(
    agreementId: string,
    action: AgreementAuditLog['action'],
    actorName: string,
    actorRole: 'CUSTOMER' | 'ADMIN' | 'SYSTEM',
    notes?: string,
    ipAddress?: string
  ): Promise<void> {
    const agreement = this.store.agreements.find((a) => a.id === agreementId);
    if (!agreement) return;

    if (!agreement.auditHistory) agreement.auditHistory = [];
    agreement.auditHistory.push({
      id: `aud-${Date.now()}`,
      action,
      actorName,
      actorRole,
      timestamp: new Date().toISOString(),
      ipAddress: ipAddress || '127.0.0.1',
      notes,
    });
  }

  async verifyAgreementIsFullySigned(bookingIdOrNumber: string): Promise<boolean> {
    const ag = await this.getAgreementByBookingId(bookingIdOrNumber);
    if (!ag) {
      // If no agreement exists yet, return false
      return false;
    }
    return ag.status === 'FULLY_SIGNED';
  }
}

export const agreementService = new AgreementService();
