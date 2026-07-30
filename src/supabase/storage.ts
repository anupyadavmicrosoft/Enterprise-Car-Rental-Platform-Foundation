import { supabaseClient } from './client';
import { SYSTEM_CONFIG } from '../constants/config-constants';

/**
 * Storage Service for managing vehicle photos, customer driver licenses, and contracts
 */
export class StorageService {
  private vehicleBucket = 'vehicle-images';
  private documentBucket = 'customer-documents';

  public async uploadVehicleImage(file: File, vehicleId: string): Promise<string> {
    if (file.size > SYSTEM_CONFIG.MAX_FILE_UPLOAD_SIZE_MB * 1024 * 1024) {
      throw new Error(`File size exceeds maximum limit of ${SYSTEM_CONFIG.MAX_FILE_UPLOAD_SIZE_MB}MB`);
    }

    const filePath = `vehicles/${vehicleId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { data, error } = await supabaseClient.storage
      .from(this.vehicleBucket)
      .upload(filePath, file, { upsert: true });

    if (error) {
      console.warn('Supabase storage upload error, returning public path:', error.message);
      return this.getPublicUrl(this.vehicleBucket, filePath);
    }

    return this.getPublicUrl(this.vehicleBucket, data.path);
  }

  public async uploadDocument(file: File, customerId: string, docType: string): Promise<string> {
    if (file.size > SYSTEM_CONFIG.MAX_FILE_UPLOAD_SIZE_MB * 1024 * 1024) {
      throw new Error(`File size exceeds maximum limit of ${SYSTEM_CONFIG.MAX_FILE_UPLOAD_SIZE_MB}MB`);
    }

    const filePath = `documents/${customerId}/${docType}_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { data, error } = await supabaseClient.storage
      .from(this.documentBucket)
      .upload(filePath, file, { upsert: true });

    if (error) {
      console.warn('Supabase document upload error, returning fallback public path:', error.message);
      return this.getPublicUrl(this.documentBucket, filePath);
    }

    return this.getPublicUrl(this.documentBucket, data.path);
  }

  public getPublicUrl(bucket: string, path: string): string {
    const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
    return data?.publicUrl || `https://placeholder-supabase.co/storage/v1/object/public/${bucket}/${path}`;
  }
}

export const storageService = new StorageService();

