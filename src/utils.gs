/**
 * 日本語名の正規化とファイル名生成ユーティリティ
 */

/**
 * Unicode を NFC に正規化
 * @param {string} s
 * @returns {string}
 */
function normalizeJapanese(s) {
  if (!s) return '';
  try { return s.normalize('NFC'); } catch (e) { return s; }
}

/**
 * 全角の英数字記号を半角へ簡易変換
 * @param {string} s
 * @returns {string}
 */
function toHalfWidthAsciiDigits(s) {
  if (!s) return '';
  var result = '';
  for (var i = 0; i < s.length; i++) {
    var code = s.charCodeAt(i);
    // 全角英数字（FF01〜FF5E）
    if (code >= 0xFF01 && code <= 0xFF5E) {
      result += String.fromCharCode(code - 0xFEE0);
    } else {
      result += s[i];
    }
  }
  return result;
}

/**
 * Drive 名で問題になりがちな文字を置換
 * @param {string} s
 * @returns {string}
 */
function sanitizeForDriveName(s) {
  if (!s) return '';
  var out = s.replace(/[\\/:*?\[\]<>|]/g, '-');
  out = out.replace(/\s+/g, '_');
  return out;
}

/**
 * yyyymmdd 形式
 * @param {Date} d
 * @returns {string}
 */
function formatDateYYMMDD(d) {
  var y = d.getFullYear();
  var m = ('0' + (d.getMonth() + 1)).slice(-2);
  var day = ('0' + d.getDate()).slice(-2);
  return '' + y + m + day;
}

/**
 * ファイル名生成
 * @param {Object} p
 * @param {string} p.siteName
 * @param {string} p.industry
 * @param {string} p.surface
 * @param {string} p.itemName
 * @param {number} p.processOrder
 * @param {string} p.processName
 * @param {Date} p.date
 * @returns {string}
 */
function composeFilename(p) {
  var parts = [
    sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(p.siteName || ''))),
    sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(p.industry || ''))),
    sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(p.surface || ''))),
    sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(p.itemName || ''))),
    sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(String(p.processOrder || '0') + '-' + (p.processName || ''))))
  ];
  var dateStr = formatDateYYMMDD(p.date || new Date());
  return parts.filter(function (x) { return x && x.length > 0; }).join('_') + '-' + dateStr + '.jpg';
}

/**
 * 工程名ファイル名（簡潔版）: {n-工程名}-{yymmdd}.jpg
 * @param {number} processOrder
 * @param {string} processName
 * @param {Date} date
 * @returns {string}
 */
function composeProcessFilename(processOrder, processName, date) {
  var sanitized = sanitizeForDriveName(
    toHalfWidthAsciiDigits(
      normalizeJapanese(String(processOrder || '0') + '-' + (processName || ''))
    )
  );
  var dateStr = formatDateYYMMDD(date || new Date());
  return sanitized + '-' + dateStr + '.jpg';
}
