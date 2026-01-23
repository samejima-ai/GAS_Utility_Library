/**
 * 判定結果に基づいて移動先を決定し、ファイル移動を行う
 */

/**
 * フォルダを検索し、無ければ作成
 * @param {GoogleAppsScript.Drive.Folder} parent
 * @param {string} name
 * @returns {GoogleAppsScript.Drive.Folder}
 */
function ensureFolder(parent, name) {
  if (!parent || !name) return parent;
  var normalized = sanitizeForDriveName(toHalfWidthAsciiDigits(normalizeJapanese(name)));
  if (!normalized || normalized.length === 0) return parent;
  
  var iter = parent.getFoldersByName(normalized);
  if (iter.hasNext()) {
    return iter.next();
  }
  return parent.createFolder(normalized);
}

/**
 * フォルダ構造を自動生成して移動先を決定
 * @param {Object} result - Gemini 解析結果
 * @param {Object} cfg
 * @param {GoogleAppsScript.Drive.Folder} baseFolder - ベースフォルダ（監視フォルダなど）
 * @returns {GoogleAppsScript.Drive.Folder} 最終フォルダ
 */
function decideDestinationWithFolderStructure(result, cfg, baseFolder) {
  var confidence = (result && typeof result.confidence === 'number') ? result.confidence : 0.0;
  if (confidence < (cfg.confidenceThreshold || 0.6)) {
    return DriveApp.getFolderById(cfg.unknownFolderId || cfg.watchFolderId);
  }

  // フォルダ構造: {siteName}/{industry}/{surface}/{itemName}/
  var siteName = (result && result.siteName) || '不明';
  var industry = (result && result.industry) || '不明';
  var surface = (result && result.surface) || '不明';
  var itemName = (result && result.itemName) || '不明';

  var current = baseFolder;
  current = ensureFolder(current, siteName);
  current = ensureFolder(current, industry);
  current = ensureFolder(current, surface);
  current = ensureFolder(current, itemName);

  return current;
}

/**
 * @deprecated decideDestination は廃止予定
 * @param {Object} result - Gemini 解析結果
 * @param {Object} cfg
 * @returns {string} destinationFolderId
 */
function decideDestination(result, cfg) {
  var category = (result && result.category) || '不明';
  var confidence = (result && typeof result.confidence === 'number') ? result.confidence : 0.0;
  if (confidence < (cfg.confidenceThreshold || 0.6)) {
    return cfg.unknownFolderId || cfg.watchFolderId;
  }
  var map = cfg.categoryMap || {};
  return map[category] || cfg.unknownFolderId || cfg.watchFolderId;
}

/**
 * ファイルを特定フォルダへ移動
 * @param {GoogleAppsScript.Drive.File} file
 * @param {string} destFolderId
 */
function moveFileToFolder(file, destFolderId) {
  var dest = DriveApp.getFolderById(destFolderId);
  var parents = file.getParents();
  while (parents.hasNext()) {
    var p = parents.next();
    p.removeFile(file);
  }
  dest.addFile(file);
}

/**
 * ファイルを特定フォルダへ移動（フォルダオブジェクト指定）
 * @param {GoogleAppsScript.Drive.File} file
 * @param {GoogleAppsScript.Drive.Folder} destFolder
 */
function moveFileToFolderObj(file, destFolder) {
  var parents = file.getParents();
  while (parents.hasNext()) {
    var p = parents.next();
    p.removeFile(file);
  }
  destFolder.addFile(file);
}
