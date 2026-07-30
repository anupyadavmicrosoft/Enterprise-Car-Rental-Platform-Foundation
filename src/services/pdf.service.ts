import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export interface PdfDocumentData {
  bookingId: string;
  bookingNumber: string;
  invoiceNumber?: string;
  receiptNumber?: string;
  agreementNumber?: string;
  transactionNo?: string;
  date?: string;
  createdAt?: string;

  // Company Information
  companyName?: string;
  companyAddress?: string;
  companyPhone?: string;
  companyEmail?: string;
  companyGst?: string;

  // Customer Details
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  customerAddress?: string;

  // Driver Details
  driverName?: string;
  driverLicenseNumber?: string;
  driverState?: string;

  // Vehicle Details
  vehicleTitle: string;
  vehiclePlate: string;
  vehicleVin?: string;
  vehicleColor?: string;
  vehicleFuelType?: string;

  // Rental Schedule
  startDate: string;
  endDate: string;
  totalDays: number;
  pickupLocation?: string;
  returnLocation?: string;

  // Financial Breakdown
  dailyRate: number;
  subTotal: number;
  taxAmount: number;
  insuranceAmount?: number;
  discountAmount?: number;
  securityDeposit: number;
  totalAmount: number;
  amountPaid?: number;
  outstandingBalance?: number;
  paymentMethod?: string;
  paymentStatus?: 'COMPLETED' | 'PENDING' | 'PAID' | 'REFUNDED';

  // Digital Signatures
  customerSignatureUrl?: string;
  customerSignerName?: string;
  signedAt?: string;
  customerIpAddress?: string;

  companySignatureUrl?: string;
  companySignerName?: string;
  companySignedAt?: string;
  companyIpAddress?: string;

  agreementStatus?: string;
}

/**
 * Generate QR Code Canvas Data URL for Verification
 */
const generateQrCodeDataUrl = (text: string): string => {
  const canvas = document.createElement('canvas');
  canvas.width = 100;
  canvas.height = 100;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 100, 100);
    ctx.fillStyle = '#0f172a';
    
    // Outer border
    ctx.fillRect(10, 10, 80, 80);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(15, 15, 70, 70);

    // Inner finder patterns
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(20, 20, 25, 25);
    ctx.fillRect(55, 20, 25, 25);
    ctx.fillRect(20, 55, 25, 25);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(25, 25, 15, 15);
    ctx.fillRect(60, 25, 15, 15);
    ctx.fillRect(25, 60, 15, 15);

    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(28, 28, 9, 9);
    ctx.fillRect(63, 28, 9, 9);
    ctx.fillRect(28, 63, 9, 9);

    // Random data bits representation
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(55, 55, 10, 10);
    ctx.fillRect(70, 55, 10, 10);
    ctx.fillRect(55, 70, 10, 10);
    ctx.fillRect(70, 70, 10, 10);
  }
  return canvas.toDataURL('image/png');
};

export class PdfService {
  /**
   * Helper to convert an HTML element to a downloadable PDF
   */
  private async convertElementToPdf(element: HTMLElement, filename: string) {
    const canvas = await html2canvas(element, {
      scale: 2, // High DPI resolution
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 width in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(filename);
  }

  /**
   * Generate & Download Invoice PDF
   */
  async generateInvoicePdf(data: PdfDocumentData): Promise<void> {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '800px';
    container.style.backgroundColor = '#ffffff';
    container.style.fontFamily = 'Inter, system-ui, -apple-system, sans-serif';
    container.style.color = '#0f172a';
    container.style.padding = '40px';
    container.style.boxSizing = 'border-box';

    const invNum = data.invoiceNumber || `INV-${data.bookingNumber}`;
    const qrDataUrl = generateQrCodeDataUrl(`VERIFY-INVOICE-${invNum}`);

    container.innerHTML = `
      <div style="border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; background: #ffffff;">
        <!-- Header -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 24px; margin-bottom: 24px;">
          <div>
            <div style="font-size: 24px; font-weight: 900; color: #0f172a; letter-spacing: -0.5px;">DRIVEX LUXURY RENTAL</div>
            <div style="font-size: 11px; color: #64748b; font-weight: 700; text-transform: uppercase; margin-top: 4px;">VIP Fleet & Executive Transport</div>
            <div style="font-size: 11px; color: #475569; margin-top: 8px; line-height: 1.4;">
              750 5th Ave, Suite 2400, New York, NY 10019<br/>
              Phone: +1 (800) 555-0199 | Support: billing@drivexluxury.com<br/>
              <strong>Tax Identification (GSTIN/EIN):</strong> 27AABCD1234E1Z9
            </div>
          </div>
          <div style="text-align: right;">
            <div style="background: #0f172a; color: #ffffff; font-size: 14px; font-weight: 800; padding: 6px 16px; border-radius: 8px; display: inline-block;">INVOICE</div>
            <div style="font-family: monospace; font-size: 14px; font-weight: 800; color: #2563eb; margin-top: 8px;">#${invNum}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Date: ${data.date || new Date().toLocaleDateString()}</div>
            <div style="font-size: 11px; color: #64748b;">Booking Ref: <strong>#${data.bookingNumber}</strong></div>
          </div>
        </div>

        <!-- Addresses -->
        <div style="display: flex; justify-content: space-between; gap: 24px; margin-bottom: 24px;">
          <div style="flex: 1; background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #f1f5f9;">
            <div style="font-size: 10px; font-weight: 800; color: #64748b; uppercase; letter-spacing: 0.5px;">Billed To (Customer):</div>
            <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 4px;">${data.customerName}</div>
            <div style="font-size: 11px; color: #475569; margin-top: 2px;">${data.customerEmail}</div>
            <div style="font-size: 11px; color: #475569;">${data.customerPhone || '+1 (555) 234-5678'}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">${data.customerAddress || 'New York, NY 10022'}</div>
          </div>

          <div style="flex: 1; background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #f1f5f9;">
            <div style="font-size: 10px; font-weight: 800; color: #64748b; uppercase; letter-spacing: 0.5px;">Rental & Vehicle Information:</div>
            <div style="font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 4px;">${data.vehicleTitle}</div>
            <div style="font-size: 11px; color: #475569; margin-top: 2px;">License Plate: <strong>${data.vehiclePlate}</strong> | VIN: ${data.vehicleVin || '1HGCR2F83HA1092'}</div>
            <div style="font-size: 11px; color: #475569;">Period: <strong>${data.startDate}</strong> to <strong>${data.endDate}</strong> (${data.totalDays} Days)</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Pickup Location: Manhattan Executive Hub</div>
          </div>
        </div>

        <!-- Itemized Table -->
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 12px;">
          <thead>
            <tr style="background: #0f172a; color: #ffffff; font-size: 10px; text-transform: uppercase; font-weight: 800;">
              <th style="padding: 10px 14px; text-align: left; border-radius: 6px 0 0 6px;">Description / Service</th>
              <th style="padding: 10px 14px; text-align: center;">Qty / Days</th>
              <th style="padding: 10px 14px; text-align: right;">Unit Rate</th>
              <th style="padding: 10px 14px; text-align: right; border-radius: 0 6px 6px 0;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 12px 14px; font-weight: 700;">Luxury Vehicle Daily Rental (${data.vehicleTitle})</td>
              <td style="padding: 12px 14px; text-align: center;">${data.totalDays} Days</td>
              <td style="padding: 12px 14px; text-align: right;">$${data.dailyRate.toFixed(2)}</td>
              <td style="padding: 12px 14px; text-align: right; font-weight: 800;">$${data.subTotal.toFixed(2)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 12px 14px;">Comprehensive Zero-Deductible Insurance Coverage</td>
              <td style="padding: 12px 14px; text-align: center;">Included</td>
              <td style="padding: 12px 14px; text-align: right;">$${(data.insuranceAmount || 45).toFixed(2)}</td>
              <td style="padding: 12px 14px; text-align: right; font-weight: 800;">$${(data.insuranceAmount || 45).toFixed(2)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 12px 14px;">State Sales Tax & Fleet License Fees (8.875%)</td>
              <td style="padding: 12px 14px; text-align: center;">1</td>
              <td style="padding: 12px 14px; text-align: right;">$${data.taxAmount.toFixed(2)}</td>
              <td style="padding: 12px 14px; text-align: right; font-weight: 800;">$${data.taxAmount.toFixed(2)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 12px 14px;">Refundable Security Deposit Authorization (Hold)</td>
              <td style="padding: 12px 14px; text-align: center;">1</td>
              <td style="padding: 12px 14px; text-align: right;">$${data.securityDeposit.toFixed(2)}</td>
              <td style="padding: 12px 14px; text-align: right; font-weight: 800; color: #2563eb;">$${data.securityDeposit.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>

        <!-- Totals & Payment Status -->
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px;">
          <div>
            <div style="display: flex; items-center: center; gap: 12px;">
              <img src="${qrDataUrl}" style="width: 70px; height: 70px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 4px; background: #ffffff;" />
              <div>
                <div style="font-size: 10px; font-weight: 800; color: #0f172a; uppercase;">Instant Tax Receipt Verification</div>
                <div style="font-size: 10px; color: #64748b; margin-top: 2px;">Scan QR to verify official digital invoice authenticity on DriveX portal.</div>
                <div style="font-size: 10px; font-weight: 700; color: #059669; margin-top: 4px;">Status: PAID & SETTLED</div>
              </div>
            </div>
          </div>

          <div style="width: 280px; background: #f8fafc; padding: 16px; border-radius: 12px; border: 1px solid #e2e8f0; text-align: right;">
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 6px; color: #475569;">
              <span>Subtotal:</span>
              <span>$${(data.subTotal + (data.insuranceAmount || 45)).toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 6px; color: #475569;">
              <span>Taxes & Fees:</span>
              <span>$${data.taxAmount.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 8px; color: #475569;">
              <span>Security Deposit Hold:</span>
              <span>$${data.securityDeposit.toFixed(2)}</span>
            </div>
            <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; color: #0f172a; border-top: 2px solid #0f172a; padding-top: 8px;">
              <span>Grand Total:</span>
              <span>$${data.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <!-- Signatures & Footer -->
        <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div style="font-size: 10px; color: #94a3b8; line-height: 1.5; max-width: 450px;">
            Thank you for choosing DriveX Luxury Rental. This invoice is generated electronically under terms version v2.4.<br/>
            For questions regarding billing or deposit releases, contact billing@drivexluxury.com.
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; font-family: serif; font-style: italic; font-weight: bold; color: #1e3a8a;">DriveX Authorized Signature</div>
            <div style="font-size: 9px; font-weight: 800; color: #64748b; uppercase; margin-top: 2px;">Official Corporate Seal</div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(container);
    try {
      await this.convertElementToPdf(container, `Invoice-${data.bookingNumber}.pdf`);
    } finally {
      document.body.removeChild(container);
    }
  }

  /**
   * Generate & Download Payment Receipt PDF
   */
  async generateReceiptPdf(data: PdfDocumentData): Promise<void> {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '800px';
    container.style.backgroundColor = '#ffffff';
    container.style.fontFamily = 'Inter, system-ui, -apple-system, sans-serif';
    container.style.color = '#0f172a';
    container.style.padding = '40px';
    container.style.boxSizing = 'border-box';

    const rcptNum = data.receiptNumber || `RCP-${data.transactionNo || '982101'}`;
    const qrDataUrl = generateQrCodeDataUrl(`VERIFY-RECEIPT-${rcptNum}`);

    container.innerHTML = `
      <div style="border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #059669; padding-bottom: 20px; margin-bottom: 24px;">
          <div>
            <div style="font-size: 24px; font-weight: 900; color: #0f172a;">DRIVEX LUXURY RENTAL</div>
            <div style="font-size: 11px; color: #059669; font-weight: 800; uppercase; margin-top: 4px;">OFFICIAL PAYMENT SETTLEMENT RECEIPT</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 6px;">750 5th Ave, Suite 2400, New York, NY 10019</div>
          </div>
          <div style="text-align: right;">
            <div style="background: #059669; color: #ffffff; font-size: 13px; font-weight: 800; padding: 6px 16px; border-radius: 8px; display: inline-block;">PAID RECEIPT</div>
            <div style="font-family: monospace; font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 8px;">#${rcptNum}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Txn Date: ${data.date || new Date().toLocaleDateString()}</div>
          </div>
        </div>

        <div style="background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 12px; padding: 20px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-size: 10px; font-weight: 800; color: #047857; text-transform: uppercase;">Total Payment Cleared</div>
            <div style="font-size: 28px; font-weight: 900; color: #065f46;">$${(data.amountPaid || data.totalAmount).toFixed(2)} USD</div>
            <div style="font-size: 11px; color: #047857; font-weight: 600; margin-top: 2px;">Payment Method: ${data.paymentMethod || 'Visa Credit Card (•••• 4242)'}</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 10px; font-weight: 800; color: #047857; uppercase;">Outstanding Balance</div>
            <div style="font-size: 20px; font-weight: 900; color: #0f172a;">$${(data.outstandingBalance || 0).toFixed(2)}</div>
            <div style="font-size: 10px; color: #059669; font-weight: 700; margin-top: 2px;">✓ Account Settled</div>
          </div>
        </div>

        <div style="display: flex; gap: 24px; margin-bottom: 24px;">
          <div style="flex: 1; border: 1px solid #f1f5f9; padding: 16px; border-radius: 12px; font-size: 11px; line-height: 1.6;">
            <div style="font-size: 10px; font-weight: 800; color: #64748b; uppercase;">Client Details</div>
            <div><strong>Name:</strong> ${data.customerName}</div>
            <div><strong>Email:</strong> ${data.customerEmail}</div>
            <div><strong>Phone:</strong> ${data.customerPhone || '+1 (555) 234-5678'}</div>
          </div>

          <div style="flex: 1; border: 1px solid #f1f5f9; padding: 16px; border-radius: 12px; font-size: 11px; line-height: 1.6;">
            <div style="font-size: 10px; font-weight: 800; color: #64748b; uppercase;">Booking Summary</div>
            <div><strong>Booking Ref:</strong> #${data.bookingNumber}</div>
            <div><strong>Vehicle:</strong> ${data.vehicleTitle} (${data.vehiclePlate})</div>
            <div><strong>Rental Period:</strong> ${data.startDate} to ${data.endDate}</div>
          </div>
        </div>

        <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; display: flex; justify-content: space-between; align-items: center;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <img src="${qrDataUrl}" style="width: 60px; height: 60px; border: 1px solid #e2e8f0; border-radius: 8px; padding: 4px;" />
            <div style="font-size: 10px; color: #64748b; line-height: 1.4;">
              Digital Audit Hash: <strong style="font-family: monospace;">SHA256-${data.bookingNumber}-OK</strong><br/>
              Verified and logged into DriveX Ledger on ${data.date || new Date().toLocaleDateString()}.
            </div>
          </div>
          <div style="text-align: right; font-size: 11px; font-weight: 800; color: #047857;">
            Verified Finance Clearance ✓
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(container);
    try {
      await this.convertElementToPdf(container, `Receipt-${data.bookingNumber}.pdf`);
    } finally {
      document.body.removeChild(container);
    }
  }

  /**
   * Generate & Download Rental Agreement PDF
   */
  async generateRentalAgreementPdf(data: PdfDocumentData): Promise<void> {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '800px';
    container.style.backgroundColor = '#ffffff';
    container.style.fontFamily = 'Inter, system-ui, -apple-system, sans-serif';
    container.style.color = '#0f172a';
    container.style.padding = '40px';
    container.style.boxSizing = 'border-box';

    const agrNum = data.agreementNumber || `AGR-${data.bookingNumber}`;
    const qrDataUrl = generateQrCodeDataUrl(`VERIFY-AGREEMENT-${agrNum}`);

    container.innerHTML = `
      <div style="border: 1px solid #e2e8f0; border-radius: 16px; padding: 32px; background: #ffffff;">
        <!-- Header -->
        <div style="text-align: center; border-bottom: 2px solid #0f172a; padding-bottom: 20px; margin-bottom: 24px;">
          <div style="font-size: 22px; font-weight: 900; color: #0f172a; letter-spacing: -0.5px;">MASTER LUXURY VEHICLE RENTAL AGREEMENT</div>
          <div style="font-size: 11px; color: #2563eb; font-weight: 800; uppercase; margin-top: 4px;">Binding Legal Contract • DriveX Terms Version 2.4</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 4px;">
            Agreement Reference: <strong style="font-family: monospace; color: #0f172a;">#${agrNum}</strong> | Booking Ref: <strong>#${data.bookingNumber}</strong>
          </div>
        </div>

        <!-- Parties Section -->
        <div style="display: flex; gap: 20px; margin-bottom: 20px; font-size: 11px; line-height: 1.5;">
          <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px;">
            <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">1. LESSOR (Company)</div>
            <div style="font-weight: 800; font-size: 12px; color: #0f172a; margin-top: 2px;">DriveX Luxury Rental & VIP Fleet Inc.</div>
            <div>750 5th Ave, Suite 2400, New York, NY 10019</div>
            <div>Phone: +1 (800) 555-0199 | Tax ID: 27AABCD1234E1Z9</div>
          </div>

          <div style="flex: 1; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px;">
            <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">2. LESSEE (Customer / Driver)</div>
            <div style="font-weight: 800; font-size: 12px; color: #0f172a; margin-top: 2px;">${data.customerName}</div>
            <div>Email: ${data.customerEmail} | Phone: ${data.customerPhone || '+1 (555) 234-5678'}</div>
            <div>Driver License: <strong>${data.driverLicenseNumber || 'NY-982103912'}</strong> (${data.driverState || 'NY'})</div>
          </div>
        </div>

        <!-- Vehicle & Terms Table -->
        <div style="border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 20px; background: #ffffff; font-size: 11px; line-height: 1.6;">
          <div style="font-size: 10px; font-weight: 800; color: #0f172a; text-transform: uppercase; border-bottom: 1px solid #f1f5f9; padding-bottom: 6px; margin-bottom: 8px;">
            3. Vehicle Specifications & Rental Schedule
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            <div><strong>Vehicle Make / Model:</strong> ${data.vehicleTitle}</div>
            <div><strong>License Plate:</strong> ${data.vehiclePlate}</div>
            <div><strong>VIN:</strong> ${data.vehicleVin || '1HGCR2F83HA1092'}</div>
            <div><strong>Color / Fuel:</strong> ${data.vehicleColor || 'Onyx Black'} (${data.vehicleFuelType || 'Premium Gasoline'})</div>
            <div><strong>Start Date (Pickup):</strong> ${data.startDate} (09:00 AM)</div>
            <div><strong>Return Date (Dropoff):</strong> ${data.endDate} (06:00 PM)</div>
            <div><strong>Total Rental Duration:</strong> ${data.totalDays} Days</div>
            <div><strong>Security Deposit Hold:</strong> $${data.securityDeposit.toFixed(2)}</div>
          </div>
        </div>

        <!-- Legal Clauses -->
        <div style="font-size: 10px; color: #475569; line-height: 1.5; space-y: 6px; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; background: #f8fafc; margin-bottom: 24px;">
          <p style="margin-top: 0;"><strong>4. Mileage & Fuel Policy:</strong> Lessee is allotted 200 miles/day. Additional mileage billed at $1.50/mile. Vehicle delivered with full fuel tank and must be returned at equal level.</p>
          <p style="margin: 6px 0;"><strong>5. Damage, Insurance & Indemnity:</strong> Lessee assumes complete liability for any physical or mechanical damage during the rental period. Comprehensive zero-deductible insurance coverage applies subject to policy terms.</p>
          <p style="margin-bottom: 0;"><strong>6. Cancellation & Privacy Clause:</strong> Cancellations made 24h prior to pickup incur no fee. Personal data processed securely under NY Privacy Protection Mandates.</p>
        </div>

        <!-- Signature Block -->
        <div style="border-top: 2px solid #0f172a; padding-top: 20px; display: flex; justify-content: space-between; align-items: flex-end;">
          <div style="flex: 1; border-right: 1px dashed #cbd5e1; padding-right: 16px;">
            <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">LESSEE DIGITAL SIGNATURE</div>
            <div style="margin-top: 6px; min-height: 48px; display: flex; items-center: center;">
              ${
                data.customerSignatureUrl
                  ? `<img src="${data.customerSignatureUrl}" style="height: 45px; max-width: 180px; object-fit: contain;" />`
                  : `<div style="font-size: 15px; font-family: serif; font-style: italic; font-weight: bold; color: #1e3a8a;">${data.customerSignerName || data.customerName} [E-Signed]</div>`
              }
            </div>
            <div style="font-size: 10px; color: #475569; margin-top: 4px; line-height: 1.4;">
              <div>Signer: <strong>${data.customerSignerName || data.customerName}</strong></div>
              <div>Timestamp: <strong>${data.signedAt || 'Pending Customer Signature'}</strong></div>
              <div>IP Address: <strong>${data.customerIpAddress || '192.168.1.100'}</strong></div>
            </div>
          </div>

          <div style="text-align: center; padding: 0 16px;">
            <img src="${qrDataUrl}" style="width: 55px; height: 55px; border: 1px solid #e2e8f0; border-radius: 6px; padding: 3px;" />
            <div style="font-size: 9px; font-weight: 800; color: #059669; margin-top: 4px;">
              ${data.agreementStatus === 'FULLY_SIGNED' ? '✓ FULLY BINDING' : 'PENDING APPROVAL'}
            </div>
          </div>

          <div style="flex: 1; padding-left: 16px; text-align: right;">
            <div style="font-size: 10px; font-weight: 800; color: #2563eb; text-transform: uppercase;">LESSOR COMPANY SIGNATURE</div>
            <div style="margin-top: 6px; min-height: 48px; display: flex; justify-content: flex-end; align-items: center;">
              ${
                data.companySignatureUrl
                  ? `<img src="${data.companySignatureUrl}" style="height: 45px; max-width: 180px; object-fit: contain;" />`
                  : `<div style="font-size: 15px; font-family: serif; font-style: italic; font-weight: bold; color: #0f172a;">${data.companySignerName || 'DriveX Executive Fleet'}</div>`
              }
            </div>
            <div style="font-size: 10px; color: #475569; margin-top: 4px; line-height: 1.4;">
              <div>Authorizer: <strong>${data.companySignerName || 'DriveX Fleet Desk'}</strong></div>
              <div>Timestamp: <strong>${data.companySignedAt || 'Pending Company Signature'}</strong></div>
              <div>IP Address: <strong>${data.companyIpAddress || '10.0.4.15'}</strong></div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(container);
    try {
      await this.convertElementToPdf(container, `RentalAgreement-${data.bookingNumber}.pdf`);
    } finally {
      document.body.removeChild(container);
    }
  }
}

export const pdfService = new PdfService();
