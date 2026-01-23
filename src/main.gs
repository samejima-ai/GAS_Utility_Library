/**
 * エントリポイント（時間主導トリガーから起動）
 */

/**
 * メイン処理
 */
function run() {
  var cfg = getConfig();
  if (!cfg.watchFolderId) throw new Error('WATCH_FOLDER_ID 未設定');
  if (!cfg.apiKey) throw new Error('GENAI_API_KEY 未設定');

  Logger.log('='.repeat(60));
  Logger.log('SiteSorter 実行開始');
  Logger.log('ドライラン: ' + (cfg.dryRun ? 'ON（実際には移動しません）' : 'OFF（実際に移動します）'));
  Logger.log('='.repeat(60));

  var prompt = buildClassificationPrompt(cfg);
  var targets = getUnprocessedImageFiles(cfg.watchFolderId, cfg);
  var watchFolder = DriveApp.getFolderById(cfg.watchFolderId);

  Logger.log('監視対象ファイル数: ' + targets.length);

  targets.forEach(function (t) {
    var file = t.file;
    var fileId = file.getId();
    var fileName = file.getName();

    try {
      // 事前フィルタ: 名前に unknown を含む場合は退避
      if (t.isUnknownByName) {
        Logger.log('');
        Logger.log('[フィルタ] ファイル名に "' + cfg.unknownNameKeyword + '" を含むため退避: ' + fileName);
        var moved = maybeMoveUnknownByName(file, cfg);
        appendLog({
          fileId: fileId,
          fileName: fileName,
          category: '不明',
          confidence: '',
          action: moved && !cfg.dryRun ? 'moved-unknown-by-name' : 'dryrun-unknown-by-name',
          destFolderId: cfg.unknownFolderId,
          notes: 'name keyword matched'
        });
        markProcessed(fileId);
        return;
      }

      // 画像解析
      Logger.log('');
      Logger.log('[解析開始] ファイル: ' + fileName);
      var blob = file.getBlob();
      var result = analyzeImageWithGemini(blob, prompt, cfg.model, cfg.apiKey);
      Logger.log('[解析完了]');

      // フォルダ構造を自動生成して移動先を決定
      var destFolder = decideDestinationWithFolderStructure(result, cfg, watchFolder);

      // ファイル名変更: {n-工程名}-{yymmdd}.jpg
      var newName = composeProcessFilename(result.processOrder, result.processName, new Date());

      // フォルダパスを構築（ドライラン時のログ用）
      var folderPath = [
        watchFolder.getName(),
        result.siteName || '不明',
        result.industry || '不明',
        result.surface || '不明',
        result.itemName || '不明'
      ].join(' / ');

      if (cfg.dryRun) {
        logDryRunDetail({
          fileName: fileName,
          result: result,
          newFileName: newName,
          folderPath: folderPath,
          confidence: result.confidence,
          threshold: cfg.confidenceThreshold,
          processesByIndustry: cfg.processesByIndustry,
          notes: result.reasons ? result.reasons.join(' | ') : ''
        });
      } else {
        if (newName && typeof newName === 'string' && newName.length > 5) {
          file.setName(newName);
        }
        moveFileToFolderObj(file, destFolder);
        Logger.log('✓ ファイル移動完了: ' + folderPath + ' / ' + newName);
      }

      appendLog({
        fileId: fileId,
        fileName: cfg.dryRun ? fileName : file.getName(),
        category: result.industry,
        confidence: result.confidence,
        action: cfg.dryRun ? 'dryrun' : 'moved',
        destFolderId: destFolder.getId(),
        notes: (result.reasons && result.reasons.join(';')) || ''
      });

      markProcessed(fileId);
    } catch (e) {
      Logger.log('✗ エラー: ' + String(e));
      appendLog({
        fileId: fileId,
        fileName: fileName,
        category: '',
        confidence: '',
        action: 'error',
        destFolderId: '',
        error: String(e),
        notes: ''
      });
    }
  });

  Logger.log('');
  Logger.log('='.repeat(60));
  Logger.log('SiteSorter 実行完了');
  Logger.log('='.repeat(60));
}

