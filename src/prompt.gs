/**
 * Gemini 解析用プロンプト生成
 * 
 * カテゴリー ≒ 業種（塗装、防水、電気など）
 * 各業種には工程（processOrder, processName）の定義リストがある
 */

/**
 * 業種ごとの工程リストをフォーマットしてテキスト化
 * @param {Object} processesByIndustry
 * @returns {string}
 */
function formatProcessesForPrompt(processesByIndustry) {
  var lines = [];
  Object.keys(processesByIndustry).forEach(function (industry) {
    var processes = processesByIndustry[industry] || [];
    var processesText = processes.map(function (p) {
      return '  ' + p.order + ': ' + p.name;
    }).join('\n');
    lines.push(industry + ':\n' + processesText);
  });
  return lines.join('\n\n');
}

/**
 * @param {Object} cfg - getConfig() の結果
 * @returns {string}
 */
function buildClassificationPrompt(cfg) {
  var industries = (cfg.categories || []).join(', ');
  var processesText = formatProcessesForPrompt(cfg.processesByIndustry || {});

  var text = [
    'あなたは建築現場の工程写真を分類する専門家です。',
    '与えられた画像から以下を推定し、JSON で返してください。',
    '',
    'フィールド: siteName, industry, surface, itemName, processOrder (number), processName, confidence (0.0-1.0), flags { nsfw, sensitive, non_compliant }, reasons [string]',
    '',
    '制約:',
    '- industry（業種）は次の候補から最適な1つを選ぶ: [' + industries + ']',
    '- processOrder と processName は、選んだ industry に対応する工程リストから選ぶ。',
    '',
    '【各業種の工程リスト】',
    processesText,
    '',
    '- confidence は 0.0〜1.0 の小数。画像から判定できる情報の多さと確実性で決める。',
    '- 不明な場合は industry を "不明" とし、confidence は低めに設定。',
    '- 個人情報・顔・ナンバー等が写る場合は flags.sensitive を true。',
    '- 法令・安全基準に抵触の可能性があれば flags.non_compliant を true。',
    '- nsfw（不適切な内容）の場合は flags.nsfw を true。',
    '- 日本語のフィールドは原則日本語で返す。',
    '',
    '出力は厳密な JSON（1 オブジェクト）のみ。追加説明やコードブロックは禁止。'
  ].join('\n');
  return text;
}
