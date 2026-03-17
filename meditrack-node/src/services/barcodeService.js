/**
 * Enhanced service to parse GS1 formatted barcode strings (DataMatrix/QR).
 * Handles:
 * 1. GS1 with parentheses: (01)123(17)241231
 * 2. GS1 Raw: 011234567890123117241231
 * 3. Custom QR formats: Name|GTIN|Expiry
 */

function parse(barcode) {
  const result = {};
  if (!barcode || barcode.trim() === '') {
    return result;
  }

  barcode = barcode.trim();

  // 1. Check for custom delimited formats (e.g., Pipe, Semicolon)
  if (barcode.includes('|') || barcode.includes(';')) {
    const delim = barcode.includes('|') ? '|' : ';';
    const parts = barcode.split(delim);
    for (let p of parts) {
      p = p.trim();
      if (/^\d{8,14}$/.test(p)) {
        if (!result.gtin) result.gtin = p;
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(p)) {
        if (!result.expiryDate) result.expiryDate = p;
      } else if (p.length > 3 && !result.name) {
        result.name = p;
      }
    }
    if (Object.keys(result).length > 0) return result;
  }

  // 2. Handle GS1 with parentheses
  if (barcode.includes('(') && barcode.includes(')')) {
    parseGs1WithParentheses(barcode, result);
    if (Object.keys(result).length > 0) return result;
  }

  // 3. Handle Raw GS1
  if (barcode.startsWith('01') && barcode.length >= 22) {
    try {
      result.gtin = barcode.substring(2, 16);
      if (barcode.substring(16, 18) === '17') {
        const yy = barcode.substring(18, 20);
        const mm = barcode.substring(20, 22);
        const dd = barcode.substring(22, 24);
        result.expiryDate = '20' + yy + '-' + mm + '-' + dd;

        if (barcode.length >= 26 && barcode.substring(24, 26) === '10') {
          result.batchNo = barcode.substring(26);
        }
      }
      return result;
    } catch (e) {
      // fall back
    }
  }

  // 4. Fallback
  if (/^\d{8,14}$/.test(barcode)) {
    result.gtin = barcode;
  } else {
    result.gtin = barcode;
  }

  return result;
}

function parseGs1WithParentheses(barcode, result) {
  const pattern = /\((\d+)\)([^()]+)/g;
  let match;
  while ((match = pattern.exec(barcode)) !== null) {
    const ai = match[1];
    const value = match[2];
    switch (ai) {
      case '01':
        result.gtin = value;
        break;
      case '17':
        if (value.length >= 6) {
          result.expiryDate =
            '20' + value.substring(0, 2) + '-' + value.substring(2, 4) + '-' + value.substring(4, 6);
        }
        break;
      case '10':
        result.batchNo = value;
        break;
    }
  }
}

module.exports = { parse };
