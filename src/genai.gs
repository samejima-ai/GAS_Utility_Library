/**
 * Gemini API 呼び出し（generateContent）
 */

/**
 * @param {Blob} blob - 画像
 * @param {string} prompt
 * @param {string} model
 * @param {string} apiKey
 * @returns {Object} 解析 JSON（パース済み）
 */
function analyzeImageWithGemini(blob, prompt, model, apiKey) {
  var endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent?key=' + encodeURIComponent(apiKey);
  var parts = [
    { text: prompt },
    {
      inline_data: {
        mime_type: blob.getContentType() || 'image/jpeg',
        data: Utilities.base64Encode(blob.getBytes())
      }
    }
  ];
  var payload = {
    contents: [{ role: 'user', parts: parts }],
    generationConfig: { responseMimeType: 'application/json' }
  };

  var res = UrlFetchApp.fetch(endpoint, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  var status = res.getResponseCode();
  var body = res.getContentText();
  if (status < 200 || status >= 300) {
    throw new Error('Gemini API error ' + status + ': ' + body);
  }

  var obj = JSON.parse(body);
  try {
    var text = ((obj.candidates || [])[0] || {}).content.parts[0].text;
    return JSON.parse(text);
  } catch (e) {
    Logger.log('Gemini parse error: ' + e + ' body=' + body);
    throw e;
  }
}
