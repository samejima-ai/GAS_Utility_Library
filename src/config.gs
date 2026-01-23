/**
 * 設定管理（PropertiesService/CONFIG.json）
 * - スクリプトプロパティ優先
 * - 任意で Drive の CONFIG.json を読み込み、上書き可能
 * 
 * 業種ごとの工程リスト：
 * - config.processesByIndustry オブジェクトで定義
 * - Gemini が工程リストから processOrder（数値）と processName（文字列）を判定
 */

/**
 * 業種ごとの工程リスト（デフォルト値）
 * JSON 文字列で保存され、PROCESSES_BY_INDUSTRY_JSON プロパティで上書き可能
 */
var DEFAULT_PROCESSES_BY_INDUSTRY = {
  '共通仮設': [
    { order: 1, name: '施工前' },
    { order: 2, name: '施工中' },
    { order: 3, name: '施工後' }
  ],
  '足場': [
    { order: 1, name: '施工前' },
    { order: 2, name: '組立' },
    { order: 3, name: '安全検査' },
    { order: 4, name: '施工後' }
  ],
  '下地調査': [
    { order: 1, name: '調査準備' },
    { order: 2, name: '調査実施' },
    { order: 3, name: '報告書作成' }
  ],
  '下地補修': [
    { order: 1, name: '施工前' },
    { order: 2, name: '補修施工' },
    { order: 3, name: '施工後' }
  ],
  'タイル': [
    { order: 1, name: '施工前' },
    { order: 2, name: '下地処理' },
    { order: 3, name: 'タイル貼付' },
    { order: 4, name: '目地施工' },
    { order: 5, name: '施工後' }
  ],
  'クリーニング': [
    { order: 1, name: '施工前' },
    { order: 2, name: '粗掃除' },
    { order: 3, name: '仕上げ掃除' },
    { order: 4, name: '施工後' }
  ],
  'シーリング': [
    { order: 1, name: '施工前' },
    { order: 2, name: '既設シール撤去' },
    { order: 3, name: '撤去後' },
    { order: 4, name: 'プライマー塗布' },
    { order: 5, name: '材料充填' },
    { order: 6, name: '仕上げ' },
    { order: 7, name: '施工後' }
  ],
  '塗装': [
    { order: 1, name: '施工前' },
    { order: 2, name: '下地処理' },
    { order: 3, name: '養生' },
    { order: 4, name: '下塗り' },
    { order: 5, name: '中塗り' },
    { order: 6, name: '上塗り' },
    { order: 7, name: '施工後' }
  ],
  '改質アスファルトシート防水': [
    { order: 1, name: '施工前' },
    { order: 2, name: 'プライマー塗布' },
    { order: 3, name: 'シート施工' },
    { order: 4, name: '接合部処理' },
    { order: 5, name: '施工後' }
  ],
  'ウレタン防水': [
    { order: 1, name: '施工前' },
    { order: 2, name: '下地処理' },
    { order: 3, name: 'プライマー塗布' },
    { order: 4, name: 'ウレタン塗工' },
    { order: 5, name: 'トップコート' },
    { order: 6, name: '施工後' }
  ],
  '端末シール': [
    { order: 1, name: '施工前' },
    { order: 2, name: '施工中' },
    { order: 3, name: '施工後' }
  ],
  '現場状況': [
    { order: 1, name: '施工前' },
    { order: 2, name: '施工中' },
    { order: 3, name: '施工後' },
    { order: 4, name: '検査状況' }
  ],
  '安全': [
    { order: 1, name: '安全教育' },
    { order: 2, name: '朝礼' },
    { order: 3, name: '危険作業' },
    { order: 4, name: '事故防止対策' },
    { order: 5, name: '完了検査' }
  ],
  '清掃': [
    { order: 1, name: '施工前' },
    { order: 2, name: '粗掃除' },
    { order: 3, name: '中掃除' },
    { order: 4, name: '仕上げ掃除' },
    { order: 5, name: '施工後' }
  ],
  '検査': [
    { order: 1, name: '工事前検査' },
    { order: 2, name: '中間検査' },
    { order: 3, name: '工事完了検査' },
    { order: 4, name: '引渡検査' }
  ],
  '引渡': [
    { order: 1, name: '引渡準備' },
    { order: 2, name: '最終確認' },
    { order: 3, name: 'お客様確認' },
    { order: 4, name: '引渡完了' }
  ]
};

/**
 * @returns {Object} config
 */
function getConfig() {
  var props = PropertiesService.getScriptProperties();
  var cfg = {
    programName: props.getProperty('PROGRAM_NAME') || 'SiteSorter',
    watchFolderId: props.getProperty('WATCH_FOLDER_ID') || '',
    unknownFolderId: props.getProperty('UNKNOWN_FOLDER_ID') || '',
    logsFolderName: props.getProperty('LOGS_FOLDER_NAME') || 'SiteSorter_logs',
    model: props.getProperty('GENAI_MODEL') || 'gemini-3-flash-preview',
    apiKey: props.getProperty('GENAI_API_KEY') || '',
    confidenceThreshold: parseFloat(props.getProperty('CONFIDENCE_THRESHOLD')) || 0.6,
    dryRun: props.getProperty('DRY_RUN') === 'true',
    unknownNameKeyword: props.getProperty('UNKNOWN_NAME_KEYWORD') || 'unknown',
    processesByIndustry: {},
    categories: []
  };

  // 業種ごとの工程リスト
  var procJson = props.getProperty('PROCESSES_BY_INDUSTRY_JSON');
  if (procJson) {
    try {
      cfg.processesByIndustry = JSON.parse(procJson);
    } catch (e) {
      Logger.log('PROCESSES_BY_INDUSTRY_JSON parse error: ' + e);
      cfg.processesByIndustry = DEFAULT_PROCESSES_BY_INDUSTRY;
    }
  } else {
    cfg.processesByIndustry = DEFAULT_PROCESSES_BY_INDUSTRY;
  }

  // 業種一覧
  var catsJson = props.getProperty('CATEGORIES_JSON');
  if (catsJson) {
    try {
      cfg.categories = JSON.parse(catsJson);
    } catch (e) {
      Logger.log('CATEGORIES_JSON parse error: ' + e);
      cfg.categories = Object.keys(cfg.processesByIndustry);
    }
  } else {
    cfg.categories = Object.keys(cfg.processesByIndustry);
  }

  var configDriveFileId = props.getProperty('CONFIG_DRIVE_FILE_ID');
  if (configDriveFileId) {
    var override = loadConfigFromDrive_(configDriveFileId);
    if (override) {
      Object.keys(override).forEach(function (k) {
        cfg[k] = override[k];
      });
    }
  }

  return cfg;
}

/**
 * Drive 上の CONFIG.json を読み込む
 * @param {string} fileId
 * @returns {Object|null}
 */
function loadConfigFromDrive_(fileId) {
  try {
    var file = DriveApp.getFileById(fileId);
    var json = file.getBlob().getDataAsString('utf-8');
    return JSON.parse(json);
  } catch (e) {
    Logger.log('loadConfigFromDrive_ error: ' + e);
    return null;
  }
}

/**
 * 処理済みファイルID管理（簡易）
 */
function isProcessed(fileId) {
  var props = PropertiesService.getScriptProperties();
  var data = props.getProperty('PROCESSED_IDS_JSON');
  if (!data) return false;
  try {
    var set = JSON.parse(data);
    return !!set[fileId];
  } catch (e) {
    Logger.log('isProcessed parse error: ' + e);
    return false;
  }
}

function markProcessed(fileId) {
  var props = PropertiesService.getScriptProperties();
  var data = props.getProperty('PROCESSED_IDS_JSON');
  var set = {};
  if (data) {
    try { set = JSON.parse(data); } catch (e) {}
  }
  set[fileId] = true;
  props.setProperty('PROCESSED_IDS_JSON', JSON.stringify(set));
}
