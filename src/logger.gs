/**
 * ログフォルダ作成と Spreadsheet ログ出力
 */

/**
 * @param {string} programName
 * @returns {GoogleAppsScript.Drive.Folder}
 */
function ensureLogsFolder(programName) {
  var name = programName + '_logs';
  var it = DriveApp.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return DriveApp.createFolder(name);
}

/**
 * ログ用 Spreadsheet を取得/作成
 * @param {GoogleAppsScript.Drive.Folder} folder
 * @returns {GoogleAppsScript.Spreadsheet.Sheet}
 */
function getOrCreateLogSheet(folder) {
  var files = folder.getFilesByName('run_logs');
  var ss;
  if (files.hasNext()) {
    var file = files.next();
    ss = SpreadsheetApp.openById(file.getId());
  } else {
    ss = SpreadsheetApp.create('run_logs');
    // 移動
    var rootFile = DriveApp.getFileById(ss.getId());
    folder.addFile(rootFile);
    DriveApp.getRootFolder().removeFile(rootFile);
    // ヘッダ
    var sh = ss.getSheets()[0];
    sh.getRange(1, 1, 1, 9).setValues([[
      'timestamp', 'fileId', 'fileName', 'category', 'confidence', 'action', 'destFolderId', 'error', 'notes'
    ]]);
  }
  return ss.getSheets()[0];
}

/**
 * 1行追記
 * @param {Object} row
 */
function appendLog(row) {
  var cfg = getConfig();
  var folder = ensureLogsFolder(cfg.programName);
  var sheet = getOrCreateLogSheet(folder);
  var values = [[
    new Date(), row.fileId || '', row.fileName || '', row.category || '', row.confidence || '',
    row.action || '', row.destFolderId || '', row.error || '', row.notes || ''
  ]];
  sheet.appendRow(values[0]);
}

/**
 * ドライラン用の詳細ログ出力（Logger.log）
 * @param {Object} info
 * @param {string} info.fileName
 * @param {Object} info.result - Gemini 解析結果
 * @param {string} info.newFileName
 * @param {string} info.folderPath - 生成されるフォルダ構造パス
 * @param {number} info.confidence
 * @param {number} info.threshold
 * @param {Object} info.processesByIndustry - 業種ごとの工程リスト
 */
function logDryRunDetail(info) {
  var lines = [
    '='.repeat(60),
    'ドライラン詳細ログ',
    '='.repeat(60),
    '【ファイル】: ' + (info.fileName || '-'),
    '',
    '【Gemini 解析結果】',
    '  現場名 (siteName)    : ' + ((info.result && info.result.siteName) || '-'),
    '  業種 (industry)      : ' + ((info.result && info.result.industry) || '-'),
    '  面 (surface)         : ' + ((info.result && info.result.surface) || '-'),
    '  項目名 (itemName)    : ' + ((info.result && info.result.itemName) || '-'),
    '  工程順 (processOrder): ' + ((info.result && info.result.processOrder) || '-'),
    '  工程名 (processName) : ' + ((info.result && info.result.processName) || '-'),
    '  信頼度 (confidence) : ' + ((info.confidence !== undefined) ? (info.confidence * 100).toFixed(1) + '%' : '-'),
    ''
  ];

  // 選ばれた業種の工程リストを表示
  if (info.result && info.result.industry && info.processesByIndustry) {
    var industry = info.result.industry;
    var processes = info.processesByIndustry[industry];
    if (processes) {
      lines.push('【選ばれた業種の工程リスト】');
      processes.forEach(function (p) {
        var marker = (p.order === info.result.processOrder) ? ' ◆' : '  ';
        lines.push(marker + p.order + ': ' + p.name);
      });
      lines.push('');
    }
  }

  lines = lines.concat([
    '【信頼度判定】',
    '  しきい値            : ' + ((info.threshold !== undefined) ? (info.threshold * 100).toFixed(1) + '%' : '-'),
    '  判定結果            : ' + (info.confidence >= info.threshold ? '✓ 合格' : '✗ 不合格'),
    '',
    '【ファイル名変更】',
    '  変更前              : ' + (info.fileName || '-'),
    '  変更後              : ' + (info.newFileName || '-'),
    '',
    '【フォルダ構造（自動生成）】',
    '  パス                : ' + (info.folderPath || '-'),
    '',
    (info.notes ? ('【備考】\n  ' + info.notes) : ''),
    '='.repeat(60)
  ]);
  
  Logger.log(lines.filter(function (x) { return x !== undefined; }).join('\n'));
}

