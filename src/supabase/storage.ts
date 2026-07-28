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

    const filePath = `vehicles/${vehicleId}/${Date.now()}_${file.name}`;
    const { data } = supabaseClient.storage.from(this.vehicleBucket).getPublicUrl(filePath);
    return data.publicUrl;
  }

  public getPublicUrl(bucket: string, path: string): string {
    return supabaseClient.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }
}

export const storageService = new StorageService();
