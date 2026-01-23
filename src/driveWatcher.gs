/**
 * Drive 監視とフィルタ処理
 */

/**
 * 監視フォルダから未処理の画像ファイル一覧を取得
 * @param {string} folderId
 * @param {Object} cfg
 * @returns {GoogleAppsScript.Drive.File[]}
 */
function getUnprocessedImageFiles(folderId, cfg) {
  var folder = DriveApp.getFolderById(folderId);
  var iter = folder.getFiles();
  var out = [];
  while (iter.hasNext()) {
    var file = iter.next();
    var mt = file.getMimeType();
    if (mt && mt.indexOf('image/') === 0) {
      var name = file.getName() || '';
      var isUnknownByName = cfg.unknownNameKeyword && name.toLowerCase().indexOf(cfg.unknownNameKeyword.toLowerCase()) !== -1;
      if (!isProcessed(file.getId())) {
        out.push({ file: file, isUnknownByName: isUnknownByName });
      }
    }
  }
  return out;
}

/**
 * unknown 名のものを即時退避（オプション）
 * @param {GoogleAppsScript.Drive.File} file
 * @param {Object} cfg
 * @returns {boolean} moved
 */
function maybeMoveUnknownByName(file, cfg) {
  var name = (file.getName() || '').toLowerCase();
  var kw = (cfg.unknownNameKeyword || '').toLowerCase();
  if (kw && name.indexOf(kw) !== -1 && cfg.unknownFolderId) {
    if (!cfg.dryRun) {
      moveFileToFolder(file, cfg.unknownFolderId);
    }
    return true;
  }
  return false;
}
