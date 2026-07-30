import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { bookingService } from './src/services/booking.service';
import { vehicleService } from './src/services/vehicle.service';
import { customerService } from './src/services/customer.service';
import { paymentService } from './src/services/payment.service';
import { notificationService } from './src/services/notification.service';
import { documentService } from './src/services/document.service';
import { auditService } from './src/services/audit.service';
import { adminService } from './src/services/admin.service';
import { authService } from './src/services/auth.service';
import { userRepository } from './src/repositories/user.repository';
import { storageService } from './src/supabase/storage';
import { BookingStatus } from './src/types/booking';
import { USER_ROLES } from './src/constants/roles';
import authRouter from './src/routes/auth.routes';

async function resolveCustomerUser(req: express.Request, fallbackUserId?: string) {
  const authHeader = req.headers.authorization || req.headers.Authorization;
  if (authHeader) {
    const token = String(authHeader).replace('Bearer ', '').trim();
    try {
      const session = await authService.authenticateSession(token);
      if (session && session.user) {
        return session.user;
      }
    } catch {}
  }

  const userId = req.body?.userId || req.query?.userId || fallbackUserId;
  if (userId && userId !== 'usr_customer' && userId !== 'demo_customer' && userId !== 'mock_customer') {
    const user = await userRepository.findById(String(userId));
    if (user) return user;
    const userByEmail = await userRepository.findByEmail(String(userId));
    if (userByEmail) return userByEmail;
  }

  // Find active customer in user repository
  const allUsers = await userRepository.findMany();
  const customer = allUsers.find((u) => u.role === USER_ROLES.CUSTOMER);
  if (customer) return customer;

  throw new Error('Customer identity could not be resolved. Customer user record does not exist.');
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '25mb' }));

  // API Routes
  const router = express.Router();

  // Auth routes
  router.use('/auth', authRouter);

  // Health check
  router.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
  });

  // BOOKING API ENDPOINTS

  // POST /api/v1/bookings - Transactional booking creation
  router.post('/bookings', async (req, res) => {
    try {
      const { userId, ...dto } = req.body;
      const customer = await resolveCustomerUser(req, userId);

      // Execute transactional booking creation
      const booking = await bookingService.createBooking(customer.id, dto);
      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        booking,
        data: booking,
      });
    } catch (err: any) {
      console.error('[API Error] POST /api/v1/bookings failed:', err);
      res.status(err.statusCode || 400).json({
        success: false,
        error: err.message || 'Failed to create booking',
      });
    }
  });

  // GET /api/v1/bookings - List & search bookings
  router.get('/bookings', async (req, res) => {
    try {
      const { query, status, vehicleId, userId, page, limit } = req.query;
      const result = await bookingService.listBookings({
        query: query ? String(query) : undefined,
        status: status ? (status as BookingStatus | 'ALL') : undefined,
        vehicleId: vehicleId ? String(vehicleId) : undefined,
        userId: userId ? String(userId) : undefined,
        page: page ? parseInt(String(page), 10) : 1,
        limit: limit ? parseInt(String(limit), 10) : 100,
      });

      res.json({
        success: true,
        ...result,
        data: result.bookings,
      });
    } catch (err: any) {
      console.error('[API Error] GET /api/v1/bookings failed:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET /api/v1/bookings/:id - Single booking
  router.get('/bookings/:id', async (req, res) => {
    try {
      const booking = await bookingService.getBookingById(req.params.id);
      res.json({ success: true, booking, data: booking });
    } catch (err: any) {
      res.status(err.statusCode || 404).json({ success: false, error: err.message });
    }
  });

  // PATCH /api/v1/bookings/:id - Update booking
  router.patch('/bookings/:id', async (req, res) => {
    try {
      const adminUserId = req.body.adminUserId || 'usr_admin';
      const updated = await bookingService.updateBooking(req.params.id, req.body, adminUserId);
      res.json({ success: true, booking: updated, data: updated });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }
  });

  // PATCH /api/v1/bookings/:id/approve - Approve booking
  router.patch('/bookings/:id/approve', async (req, res) => {
    try {
      const adminUserId = req.body.adminUserId || 'usr_admin';
      const notes = req.body.notes;
      const updated = await bookingService.approveBooking(req.params.id, adminUserId, notes);
      res.json({
        success: true,
        message: 'Booking approved successfully',
        booking: updated,
        data: updated,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }
  });

  // PATCH /api/v1/bookings/:id/reject - Reject booking
  router.patch('/bookings/:id/reject', async (req, res) => {
    try {
      const adminUserId = req.body.adminUserId || 'usr_admin';
      const reason = req.body.reason || 'Failed compliance / verification requirements';
      const updated = await bookingService.rejectBooking(req.params.id, reason, adminUserId);
      res.json({
        success: true,
        message: 'Booking rejected',
        booking: updated,
        data: updated,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }
  });

  // PATCH /api/v1/bookings/:id/request-documents - Request additional docs
  router.patch('/bookings/:id/request-documents', async (req, res) => {
    try {
      const adminUserId = req.body.adminUserId || 'usr_admin';
      const notes = req.body.notes || 'Please upload clear driver identification.';
      const updated = await bookingService.requestMoreDocs(req.params.id, notes, adminUserId);
      res.json({
        success: true,
        message: 'Additional documents requested',
        booking: updated,
        data: updated,
      });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }
  });

  // DELETE /api/v1/bookings/:id - Delete booking
  router.delete('/bookings/:id', async (req, res) => {
    try {
      const adminUserId = req.body.adminUserId || req.query.adminUserId || 'usr_admin';
      const deleted = await bookingService.deleteBooking(req.params.id, String(adminUserId));
      res.json({ success: deleted, message: deleted ? 'Booking deleted successfully' : 'Booking not found' });
    } catch (err: any) {
      res.status(err.statusCode || 400).json({ success: false, error: err.message });
    }
  });

  // DOCUMENT UPLOAD ENDPOINT (Supabase Storage & Persistence)
  router.post('/documents/upload', async (req, res) => {
    try {
      const { bookingId, userId, docType, fileData, fileName } = req.body;
      const customer = await resolveCustomerUser(req, userId);
      const effectiveUserId = customer.id;
      let publicUrl = fileData;

      if (fileData && fileData.startsWith('data:')) {
        try {
          const base64Content = fileData.split(',')[1];
          const buffer = Buffer.from(base64Content, 'base64');
          const mime = fileData.split(';')[0].split(':')[1] || 'image/jpeg';
          const file = new File([buffer], fileName || `${docType}.jpg`, { type: mime });

          const uploadedUrl = await storageService.uploadDocument(file, effectiveUserId, docType || 'license');
          if (uploadedUrl && !uploadedUrl.includes('placeholder-supabase')) {
            publicUrl = uploadedUrl;
          }
        } catch (stgErr) {
          console.warn('[Storage Warning] Supabase storage upload fallback to base64 Data URL:', stgErr);
        }
      }

      const storedDoc = await documentService.uploadAndRegisterDocument({
        bookingId,
        userId: effectiveUserId,
        docType: docType || 'licenseFront',
        fileUrl: publicUrl,
        fileName,
      });

      // Sync booking document if bookingId provided
      if (bookingId) {
        try {
          const booking = await bookingService.getBookingById(bookingId);
          if (booking) {
            const urlKeyMap: Record<string, string> = {
              licenseFront: 'licenseFrontUrl',
              licenseBack: 'licenseBackUrl',
              governmentId: 'governmentIdUrl',
              passport: 'passportUrl',
              selfie: 'selfieUrl',
              addressProof: 'addressProofUrl',
            };
            const propKey = urlKeyMap[docType];
            if (propKey) {
              const updatedDocs = {
                ...(booking.documents || {}),
                [propKey]: publicUrl,
                verificationStatus: 'PENDING' as const,
              };
              await bookingService.updateBooking(bookingId, { documents: updatedDocs as any });
            }
          }
        } catch (bErr) {
          console.warn('[Booking Sync Warning] Failed to sync booking document:', bErr);
        }
      }

      // Sync customer repository documents
      try {
        const docTypeMap: Record<string, any> = {
          licenseFront: 'DRIVER_LICENSE',
          licenseBack: 'DRIVER_LICENSE',
          governmentId: 'GOVERNMENT_ID',
          passport: 'PASSPORT',
          selfie: 'DRIVER_LICENSE',
          addressProof: 'PROOF_OF_ADDRESS',
        };
        const mappedType = docTypeMap[docType] || 'DRIVER_LICENSE';
        await customerService.uploadDocument(effectiveUserId, {
          type: mappedType,
          title: fileName || `${docType} Upload`,
          fileUrl: publicUrl,
          fileName: fileName || `${docType}.jpg`,
          fileSize: '2.5 MB',
          status: 'PENDING',
        });
      } catch (cErr) {
        console.warn('[Customer Sync Warning] Failed to sync customer doc:', cErr);
      }

      res.json({ success: true, url: publicUrl, document: storedDoc });
    } catch (err: any) {
      console.error('[API Error] Document upload failed:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // VEHICLES ENDPOINTS
  router.get('/vehicles', async (req, res) => {
    try {
      const vehicles = await vehicleService.listVehicles(req.query as any);
      res.json({ success: true, data: vehicles.vehicles, total: vehicles.total });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // NOTIFICATIONS ENDPOINTS
  router.get('/notifications', async (req, res) => {
    try {
      const customer = await resolveCustomerUser(req, req.query.userId as string);
      const notifications = await notificationService.getUserNotifications(customer.id);
      res.json({ success: true, data: notifications });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // AUDIT LOGS ENDPOINTS
  router.get('/audit-logs', async (req, res) => {
    try {
      const logs = await auditService.getAuditLogs({ limit: 100 });
      res.json({ success: true, data: logs });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Mount API router
  app.use('/api/v1', router);

  // Vite middleware for dev or static server for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Enterprise App Server] Listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
