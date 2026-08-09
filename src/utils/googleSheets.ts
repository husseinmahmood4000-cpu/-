import { PurchaseOrder, Quote, SampleReport, InspectionReport, GRN, Payment, Supplier } from '../types';
import { poTotalValue } from './formatters';

// Generate Google Apps Script code for the user to paste into their Google Sheet
export function generateGoogleAppsScriptCode(): string {
  return `/**
 * كود جوجل ابس سكريبت (Google Apps Script) الخاص بنظام إدارة توريد السجاد اليدوي
 * قم بنسخ هذا الكود ووضعه في: Extensions -> Apps Script داخل شيت جوجل الخاص بك
 */

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    
    if (data.action === 'sync_all') {
      updateSheet(ss, "أوامر التوريد POs", data.posHeaders, data.posRows);
      updateSheet(ss, "الموردين وصناع السجاد", data.suppliersHeaders, data.suppliersRows);
      updateSheet(ss, "عروض الأسعار", data.quotesHeaders, data.quotesRows);
      updateSheet(ss, "العينات الفنية", data.samplesHeaders, data.samplesRows);
      updateSheet(ss, "محاضر الفحص", data.inspectionsHeaders, data.inspectionsRows);
      updateSheet(ss, "إذونات المخزن GRN", data.grnsHeaders, data.grnsRows);
      updateSheet(ss, "المدفوعات المالية", data.paymentsHeaders, data.paymentsRows);
      
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "تمت المزامنة بنجاح مع Google Sheets" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "إجراء غير معروف" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function updateSheet(ss, sheetName, headers, rows) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  } else {
    sheet.clear();
  }
  
  if (headers && headers.length > 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#1E2C3D").setFontColor("#FFFFFF");
  }
  
  if (rows && rows.length > 0) {
    sheet.getRange(2, 1, rows.length, rows[0].length).setValues(rows);
  }
  sheet.setRightToLeft(true);
}
`;
}

// Convert ERP state to tabular array format for Google Sheets export
export function prepareGoogleSheetsPayload(
  pos: PurchaseOrder[],
  suppliers: Supplier[],
  quotes: Quote[],
  samples: SampleReport[],
  inspections: InspectionReport[],
  grns: GRN[],
  payments: Payment[]
) {
  const getSupName = (id: string) => suppliers.find(s => s.id === id)?.name || id;
  const getPONumber = (id: string) => pos.find(p => p.id === id)?.poNumber || id;

  // POs
  const posHeaders = ["رقم أمر التوريد", "المورد", "تاريخ الإصدار", "بدء النول", "تسليم نهائي", "المرحلة الحالية", "الحالة", "إجمالي القيمة (ج.م)"];
  const posRows = pos.map(p => [
    p.poNumber,
    getSupName(p.supplierId),
    p.issueDate,
    p.startDate,
    p.finalDeliveryDate,
    `${p.currentStage}/5`,
    p.status,
    poTotalValue(p)
  ]);

  // Suppliers
  const suppliersHeaders = ["كود المورد", "اسم المورد والورشة", "مقر الورشة", "الهاتف", "أنواع السجاد", "التقييم", "تاريخ التسجيل"];
  const suppliersRows = suppliers.map(s => [
    s.code,
    s.name,
    s.workshop,
    s.phone,
    s.carpetTypes.join(', '),
    s.rating,
    s.createdAt
  ]);

  // Quotes
  const quotesHeaders = ["رقم عرض السعر", "أمر التوريد", "المورد", "التاريخ", "الحالة", "عدد الأصناف", "ملاحظات"];
  const quotesRows = quotes.map(q => [
    q.quoteNumber,
    getPONumber(q.poId),
    getSupName(q.supplierId),
    q.date,
    q.status,
    q.items?.length || 0,
    q.notes || ''
  ]);

  // Samples
  const samplesHeaders = ["رقم محضر العينة", "أمر التوريد", "المورد", "التاريخ", "كود التصميم", "المقاس", "نتيجة الاعتماد"];
  const samplesRows = samples.map(s => [
    s.saNumber,
    getPONumber(s.poId),
    getSupName(s.supplierId),
    s.date,
    s.designCode,
    s.size,
    s.result
  ]);

  // Inspections
  const inspectionsHeaders = ["رقم محضر الفحص", "أمر التوريد", "المورد", "تاريخ الفحص", "القطع الموردة", "المقبولة", "المرفوضة", "مهلة الإصلاح (أيام)"];
  const inspectionsRows = inspections.map(i => [
    i.irNumber,
    getPONumber(i.poId),
    getSupName(i.supplierId),
    i.inspectionDate,
    i.totalPieces,
    i.acceptedPieces,
    i.rejectedPieces,
    i.repairDeadlineDays
  ]);

  // GRNs
  const grnsHeaders = ["رقم إذن الاستلام GRN", "أمر التوريد", "المورد", "تاريخ الورود", "المخزن", "عدد القطع المستلمة"];
  const grnsRows = grns.map(g => [
    g.grnNumber,
    getPONumber(g.poId),
    getSupName(g.supplierId),
    g.date,
    g.warehouseLocation,
    g.pieces?.length || 0
  ]);

  // Payments
  const paymentsHeaders = ["معرف القسط", "أمر التوريد", "نوع الدفعة", "النسبة (%)", "المبلغ (ج.م)", "الحالة", "تاريخ السداد"];
  const paymentsRows = payments.map(p => [
    p.id,
    getPONumber(p.poId),
    p.type,
    `${p.pct}%`,
    p.amount,
    p.status,
    p.paidDate || 'لم يسدد بعد'
  ]);

  return {
    action: 'sync_all',
    posHeaders, posRows,
    suppliersHeaders, suppliersRows,
    quotesHeaders, quotesRows,
    samplesHeaders, samplesRows,
    inspectionsHeaders, inspectionsRows,
    grnsHeaders, grnsRows,
    paymentsHeaders, paymentsRows
  };
}

// Download CSV format optimized for drag-and-drop or importing to Google Sheets
export function exportToGoogleSheetsCSV(
  pos: PurchaseOrder[],
  suppliers: Supplier[],
  quotes: Quote[],
  samples: SampleReport[],
  inspections: InspectionReport[],
  grns: GRN[],
  payments: Payment[]
) {
  const payload = prepareGoogleSheetsPayload(pos, suppliers, quotes, samples, inspections, grns, payments);
  
  let csvContent = "\uFEFF"; // UTF-8 BOM for Arabic text in Excel / Google Sheets
  
  const appendTable = (title: string, headers: string[], rows: (string | number)[][]) => {
    csvContent += `=== ${title} ===\n`;
    csvContent += headers.map(h => `"${h}"`).join(',') + '\n';
    rows.forEach(r => {
      csvContent += r.map(val => `"${String(val).replace(/"/g, '""')}"`).join(',') + '\n';
    });
    csvContent += '\n\n';
  };

  appendTable("أوامر التوريد POs", payload.posHeaders, payload.posRows);
  appendTable("سجل الموردين", payload.suppliersHeaders, payload.suppliersRows);
  appendTable("عروض الأسعار", payload.quotesHeaders, payload.quotesRows);
  appendTable("اعتماد العينات الفنية", payload.samplesHeaders, payload.samplesRows);
  appendTable("محاضر الفحص والفرز", payload.inspectionsHeaders, payload.inspectionsRows);
  appendTable("إذونات الاستلام GRN", payload.grnsHeaders, payload.grnsRows);
  appendTable("المدفوعات والتصفيات المالية", payload.paymentsHeaders, payload.paymentsRows);

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `carpet_erp_google_sheets_${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// Send live web request to Google Apps Script / Google Sheets Webhook
export async function syncToGoogleSheetsWebhook(
  webhookUrl: string,
  pos: PurchaseOrder[],
  suppliers: Supplier[],
  quotes: Quote[],
  samples: SampleReport[],
  inspections: InspectionReport[],
  grns: GRN[],
  payments: Payment[]
): Promise<{ success: boolean; message: string }> {
  if (!webhookUrl || !webhookUrl.startsWith('http')) {
    return { success: false, message: 'برجاء إدخال رابط Google Webhook صحيح (https://script.google.com/macros/s/...)' };
  }

  try {
    const payload = prepareGoogleSheetsPayload(pos, suppliers, quotes, samples, inspections, grns, payments);
    
    // Send post request mode no-cors or JSON
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload)
    });

    return { success: true, message: 'تم إرسال كافة البيانات بنجاح إلى شيت جوجل Google Sheets!' };
  } catch (error: any) {
    console.error('Google Sheets sync error:', error);
    return { success: false, message: `تعذر الاتصال بـ Google Sheets: ${error?.message || 'خطأ في الشبكة'}` };
  }
}
