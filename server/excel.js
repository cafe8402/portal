import ExcelJS from 'exceljs';

export async function parseXlsxToObjects(buffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) return [];

  const headers = [];
  sheet.getRow(1).eachCell({ includeEmpty: false }, (cell, colNumber) => {
    headers[colNumber] = String(cell.value ?? '').trim();
  });

  const rows = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const obj = {};
    let hasValue = false;
    row.eachCell({ includeEmpty: false }, (cell, colNumber) => {
      const key = headers[colNumber];
      if (!key) return;
      let value = cell.value;
      if (value && typeof value === 'object' && 'text' in value) value = value.text;
      if (value && typeof value === 'object' && 'result' in value) value = value.result;
      if (value !== null && value !== undefined && value !== '') hasValue = true;
      obj[key] = value;
    });
    if (hasValue) rows.push({ rowNumber, data: obj });
  });
  return rows;
}

export async function buildXlsxTemplate(columns, sampleRows = []) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Template');
  sheet.columns = columns.map((c) => ({ header: c, key: c, width: 24 }));
  sheet.getRow(1).font = { bold: true };
  for (const row of sampleRows) sheet.addRow(row);
  return workbook.xlsx.writeBuffer();
}
