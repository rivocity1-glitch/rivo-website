export interface InvoiceRowForGst {
  id: string;
  invoice_number: string | null;
  invoice_type: string | null;
  subtotal: number | null;
  discount_amount: number | null;
  taxable_amount: number | null;
  cgst_amount: number | null;
  sgst_amount: number | null;
  igst_amount: number | null;
  gst_amount: number | null;
  total_amount: number | null;
  status: string | null;
  created_at: string | null;
}

export interface GstPeriodSummary {
  invoiceCount: number;
  productTaxable: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  gstTotal: number;
  grossTotal: number;
  platformFeeInvoiceCount: number;
  platformFeeTotal: number;
}

export function isPlatformFeeInvoice(invoice: InvoiceRowForGst): boolean {
  const kind = String(invoice.invoice_type || '').toLowerCase();
  return kind.includes('commission') || kind.includes('subscription') || kind.includes('platform');
}

export function summarizeGstInvoices(rows: InvoiceRowForGst[]): GstPeriodSummary {
  return rows.reduce<GstPeriodSummary>(
    (acc, row) => {
      if (isPlatformFeeInvoice(row)) {
        return {
          ...acc,
          platformFeeInvoiceCount: acc.platformFeeInvoiceCount + 1,
          platformFeeTotal: acc.platformFeeTotal + Number(row.total_amount || 0),
        };
      }
      return {
        ...acc,
        invoiceCount: acc.invoiceCount + 1,
        productTaxable: acc.productTaxable + Number(row.taxable_amount || 0),
        cgstTotal: acc.cgstTotal + Number(row.cgst_amount || 0),
        sgstTotal: acc.sgstTotal + Number(row.sgst_amount || 0),
        igstTotal: acc.igstTotal + Number(row.igst_amount || 0),
        gstTotal: acc.gstTotal + Number(row.gst_amount || 0),
        grossTotal: acc.grossTotal + Number(row.total_amount || 0),
      };
    },
    {
      invoiceCount: 0,
      productTaxable: 0,
      cgstTotal: 0,
      sgstTotal: 0,
      igstTotal: 0,
      gstTotal: 0,
      grossTotal: 0,
      platformFeeInvoiceCount: 0,
      platformFeeTotal: 0,
    },
  );
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  if (/[",\n\r]/.test(raw)) {
    return `"${raw.replace(/"/g, '""')}"`;
  }
  return raw;
}

/**
 * Generates a CA-ready CSV export clearly labeled as Draft Preparation Only.
 * This never submits or claims to file any GST return (GSTR-1 / GSTR-3B).
 */
export function buildGstReportCsv(rows: InvoiceRowForGst[], periodLabel: string): string {
  const headerLines = [
    `# RivoCity GST Sales Report — DRAFT PREPARATION ONLY (NOT FILED)`,
    `# Period: ${periodLabel}`,
    `# Note: Vendor product GST invoices are separated from RivoCity platform commission/subscription invoices.`,
  ];

  const columns = [
    'Invoice Number',
    'Date',
    'Invoice Category',
    'Status',
    'Taxable Value (INR)',
    'CGST (INR)',
    'SGST (INR)',
    'IGST (INR)',
    'Total GST (INR)',
    'Invoice Total (INR)',
  ];

  const dataLines = rows.map((row) => [
    escapeCsvCell(row.invoice_number || row.id),
    escapeCsvCell(row.created_at ? row.created_at.slice(0, 10) : ''),
    escapeCsvCell(isPlatformFeeInvoice(row) ? 'Platform Fee / Subscription' : 'Vendor Product Sale'),
    escapeCsvCell(row.status || ''),
    escapeCsvCell(Number(row.taxable_amount || 0).toFixed(2)),
    escapeCsvCell(Number(row.cgst_amount || 0).toFixed(2)),
    escapeCsvCell(Number(row.sgst_amount || 0).toFixed(2)),
    escapeCsvCell(Number(row.igst_amount || 0).toFixed(2)),
    escapeCsvCell(Number(row.gst_amount || 0).toFixed(2)),
    escapeCsvCell(Number(row.total_amount || 0).toFixed(2)),
  ].join(','));

  return [...headerLines, columns.join(','), ...dataLines].join('\n');
}

export function downloadCsvFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
