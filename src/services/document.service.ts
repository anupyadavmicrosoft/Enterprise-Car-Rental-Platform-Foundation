import { BaseService } from './base.service';
import { DriverDocuments } from '../types/booking';

export interface StoredDocument {
  id: string;
  bookingId?: string;
  userId?: string;
  docType: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof';
  fileUrl: string;
  fileName: string;
  fileSize?: string;
  mimeType?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE';
  uploadedAt: string;
  notes?: string;
}

export class DocumentService extends BaseService {
  private documentStore: StoredDocument[] = [];

  constructor() {
    super('DocumentService');
  }

  async uploadAndRegisterDocument(params: {
    bookingId?: string;
    userId?: string;
    docType: 'licenseFront' | 'licenseBack' | 'governmentId' | 'passport' | 'selfie' | 'addressProof';
    fileUrl: string;
    fileName?: string;
    notes?: string;
  }): Promise<StoredDocument> {
    this.logInfo('Storing document metadata for docType:', params.docType);

    const docRecord: StoredDocument = {
      id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      bookingId: params.bookingId,
      userId: params.userId,
      docType: params.docType,
      fileUrl: params.fileUrl,
      fileName: params.fileName || `${params.docType}_upload.jpg`,
      fileSize: '2.4 MB',
      mimeType: 'image/jpeg',
      status: 'PENDING',
      uploadedAt: new Date().toISOString(),
      notes: params.notes,
    };

    this.documentStore.unshift(docRecord);
    return docRecord;
  }

  async saveBookingDocuments(
    bookingId: string,
    userId: string,
    docs: DriverDocuments
  ): Promise<StoredDocument[]> {
    const records: StoredDocument[] = [];

    if (docs.licenseFrontUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'licenseFront',
          fileUrl: docs.licenseFrontUrl,
          fileName: 'Driver_License_Front.jpg',
        })
      );
    }

    if (docs.licenseBackUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'licenseBack',
          fileUrl: docs.licenseBackUrl,
          fileName: 'Driver_License_Back.jpg',
        })
      );
    }

    if (docs.governmentIdUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'governmentId',
          fileUrl: docs.governmentIdUrl,
          fileName: 'Government_ID.jpg',
        })
      );
    }

    if (docs.passportUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'passport',
          fileUrl: docs.passportUrl,
          fileName: 'Passport_Copy.jpg',
        })
      );
    }

    if (docs.selfieUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'selfie',
          fileUrl: docs.selfieUrl,
          fileName: 'Verification_Selfie.jpg',
        })
      );
    }

    if (docs.addressProofUrl) {
      records.push(
        await this.uploadAndRegisterDocument({
          bookingId,
          userId,
          docType: 'addressProof',
          fileUrl: docs.addressProofUrl,
          fileName: 'Proof_Of_Address.jpg',
        })
      );
    }

    return records;
  }

  async getDocumentsByBooking(bookingId: string): Promise<StoredDocument[]> {
    return this.documentStore.filter((d) => d.bookingId === bookingId);
  }

  async updateDocumentVerification(
    documentId: string,
    status: 'APPROVED' | 'REJECTED' | 'REQUESTED_MORE',
    notes?: string
  ): Promise<StoredDocument | null> {
    const doc = this.documentStore.find((d) => d.id === documentId);
    if (doc) {
      doc.status = status;
      if (notes) doc.notes = notes;
      return doc;
    }
    return null;
  }
}

export const documentService = new DocumentService();
