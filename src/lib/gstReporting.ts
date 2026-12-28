export interface InvoiceRowForGst {
  id: string;
  order_id: string | null;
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

export type GstReportDraftStatus = 'draft' | 'ready_for_ca' | 'exported';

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
  cancelledCount: number;
  duplicateCount: number;
  missingTaxBreakdownCount: number;
  warnings: string[];
}

export function isPlatformFeeInvoice(invoice: InvoiceRowForGst): boolean {
  const kind = String(invoice.invoice_type || '').toLowerCase();
  return kind.includes('commission') || kind.includes('subscription') || kind.includes('platform');
}

export function isCancelledInvoice(invoice: InvoiceRowForGst): boolean {
  const status = String(invoice.status || '').toLowerCase();
  return status.includes('cancel') || status.includes('void') || status.includes('refund');
}

export function summarizeGstInvoices(
  rows: InvoiceRowForGst[],
  vendorGstNumber?: string | null,
): GstPeriodSummary {
  const seenNumbers = new Set<string>();
  const seenOrderProductKey = new Set<string>();
  let duplicateCount = 0;
  let cancelledCount = 0;
  let missingTaxBreakdownCount = 0;

  const summary = rows.reduce<Omit<GstPeriodSummary, 'cancelledCount' | 'duplicateCount' | 'missingTaxBreakdownCount' | 'warnings'>>(
    (acc, row) => {
      if (isCancelledInvoice(row)) {
        cancelledCount += 1;
        return acc;
      }

      const invKey = row.invoice_number?.trim().toUpperCase();
      const isPlatform = isPlatformFeeInvoice(row);
      const orderKey = row.order_id ? `${row.order_id}:${isPlatform ? 'fee' : 'sale'}` : null;

      if ((invKey && seenNumbers.has(invKey)) || (orderKey && seenOrderProductKey.has(orderKey))) {
        duplicateCount += 1;
        return acc;
      }
      if (invKey) seenNumbers.add(invKey);
      if (orderKey) seenOrderProductKey.add(orderKey);

      if (isPlatform) {
        return {
          ...acc,
          platformFeeInvoiceCount: acc.platformFeeInvoiceCount + 1,
          platformFeeTotal: acc.platformFeeTotal + Number(row.total_amount || 0),
        };
      }

      if (row.taxable_amount === null || row.gst_amount === null) {
        missingTaxBreakdownCount += 1;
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

  const warnings: string[] = [];
  if (!vendorGstNumber?.trim()) {
    warnings.push(
      'No GSTIN is recorded on your vendor profile. Confirm with your CA whether GST registration applies before filing.',
    );
  }
  if (missingTaxBreakdownCount > 0) {
    warnings.push(
      `${missingTaxBreakdownCount} invoice(s) are missing taxable_amount or gst_amount values. Do not assume tax rates; verify source records manually.`,
    );
  }
  if (duplicateCount > 0) {
    warnings.push(
      `${duplicateCount} duplicate invoice/order entry(s) were excluded from totals. Review invoices before submitting to your CA.`,
    );
  }
  if (cancelledCount > 0) {
    warnings.push(
      `${cancelledCount} cancelled/refunded/void invoice(s) were excluded from taxable sales totals.`,
    );
  }

  return {
    ...summary,
    cancelledCount,
    duplicateCount,
    missingTaxBreakdownCount,
    warnings,
  };
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  // Neutralize spreadsheet formula injection
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

/**
 * Generates a CA-ready CSV export clearly labeled with preparation status.
 * This never submits or claims to file any GST return (GSTR-1 / GSTR-3B).
 */
export function buildGstReportCsv(
  rows: InvoiceRowForGst[],
  periodLabel: string,
  status: GstReportDraftStatus = 'exported',
): string {
  const statusLabel = status === 'ready_for_ca' ? 'READY FOR CA REVIEW' : status === 'exported' ? 'EXPORTED (NOT FILED)' : 'DRAFT';
  const headerLines = [
    `# RivoCity GST Sales Report — ${statusLabel} — PREPARATION ONLY (NOT FILED WITH GST PORTAL)`,
    `# Period: ${periodLabel}`,
    `# Note: Vendor product GST invoices are separated from RivoCity platform commission/subscription invoices.`,
  ];

  const columns = [
    'Invoice Number',
    'Order ID',
    'Date',
    'Invoice Category',
    'Invoice Status',
    'Taxable Value (INR)',
    'CGST (INR)',
    'SGST (INR)',
    'IGST (INR)',
    'Total GST (INR)',
    'Invoice Total (INR)',
    'Missing GST Fields Warning',
  ];

  const dataLines = rows.map((row) =>
    [
      escapeCsvCell(row.invoice_number || row.id),
      escapeCsvCell(row.order_id || ''),
      escapeCsvCell(row.created_at ? row.created_at.slice(0, 10) : ''),
      escapeCsvCell(
        isCancelledInvoice(row)
          ? 'Excluded (Cancelled/Void/Refund)'
          : isPlatformFeeInvoice(row)
            ? 'Platform Fee / Subscription'
            : 'Vendor Product Sale',
      ),
      escapeCsvCell(row.status || ''),
      escapeCsvCell(Number(row.taxable_amount || 0).toFixed(2)),
      escapeCsvCell(Number(row.cgst_amount || 0).toFixed(2)),
      escapeCsvCell(Number(row.sgst_amount || 0).toFixed(2)),
      escapeCsvCell(Number(row.igst_amount || 0).toFixed(2)),
      escapeCsvCell(Number(row.gst_amount || 0).toFixed(2)),
      escapeCsvCell(Number(row.total_amount || 0).toFixed(2)),
      escapeCsvCell(
        !isCancelledInvoice(row) && !isPlatformFeeInvoice(row) && (row.taxable_amount === null || row.gst_amount === null)
          ? 'MISSING_TAX_BREAKDOWN'
          : '',
      ),
    ].join(','),
  );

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
