/**
 * AI 文化助手控制器
 * provider 优先级：硅基流动（SiliconFlow）> 阿里云百炼（DashScope）> 本地知识库兜底
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 * 后续改动：2026-12-10 增加 SiliconFlow 主 provider 支持
 */
'use strict';

const https = require('https');
const http = require('http');
const { wcs_ok, wcs_fail } = require('../utils/response');

/* 本地知识库兜底答案 */
function wcs_localAnswer(q) {
  const wcs_answers = {
    '沈阳故宫': '沈阳故宫又称盛京皇宫，始建于 1625 年，是清王朝入关前的皇宫，融合满、汉、蒙、藏多民族建筑风格，2004 年列入世界文化遗产。',
    '锅包肉': '锅包肉是东北名菜，选用猪里脊肉切片裹粉油炸，浇糖醋汁，外酥里嫩、酸甜可口，是沈阳菜馆的看家功夫菜。',
    '满族剪纸': '满族剪纸流传于辽宁岫岩、新宾等地，题材多取自满族神话与萨满崇拜，2008 年列入国家级非物质文化遗产名录。',
    '二人转': '二人转是流行于东北的民间说唱艺术，载歌载舞、幽默风趣，2006 年列入国家级非物质文化遗产名录。',
    '本溪水洞': '本溪水洞是数百万年形成的特大型充水溶洞，可乘船游览，有"世界第一长地下充水溶洞"之称。',
    '红海滩': '红海滩位于盘锦，由碱蓬草构成红色海岸，每年夏秋季节绵延数百公里，是丹顶鹤等珍稀鸟类的栖息地。',
  };
  for (const k in wcs_answers) {
    if (q.indexOf(k) > -1) return wcs_answers[k];
  }
  return '关于"' + q + '"，建议在"搜索"页查找相关内容，或询问：沈阳故宫、锅包肉、满族剪纸、二人转、本溪水洞、红海滩等辽宁文化主题。';
}

/**
 * 通用 OpenAI 兼容接口调用（SiliconFlow、DashScope compatible 模式等均支持）
 * @param {string} hostname  e.g. 'api.siliconflow.cn'
 * @param {string} path      e.g. '/v1/chat/completions'
 * @param {string} apiKey    Bearer token
 * @param {string} model     模型名
 * @param {string} question  用户问题
 * @returns {Promise<{answer:string|null, source:string, error?:string}>}
 */
function wcs_callOpenAICompatible(hostname, path, apiKey, model, question) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      model,
      messages: [
        { role: 'system', content: '你是"辽韵"辽宁文化助手的智能客服，请用简洁准确的中文（150 字以内）介绍辽宁的风景、美食、民俗与非遗。' },
        { role: 'user', content: question },
      ],
      temperature: 0.6,
      max_tokens: 512,
    });
    const isHttps = /^https$/i.test(process.env.NODE_SILICON_PROTOCOL || 'https') || hostname !== '127.0.0.1';
    const lib = isHttps ? https : http;
    const req = lib.request({
      hostname,
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey,
        'Content-Length': Buffer.byteLength(payload),
      },
      timeout: 15000,
    }, (r) => {
      let raw = '';
      r.on('data', (c) => { raw += c; });
      r.on('end', () => {
        try {
          const j = JSON.parse(raw);
          const msg = j.choices && j.choices[0] && j.choices[0].message;
          if (msg && msg.content) resolve({ answer: String(msg.content).trim(), source: 'siliconflow' });
          else resolve({ answer: null, source: 'siliconflow', error: j.error ? (j.error.message || JSON.stringify(j.error)) : 'no content' });
        } catch (e) {
          resolve({ answer: null, source: 'siliconflow', error: 'parse fail: ' + raw.slice(0, 200) });
        }
      });
    });
    req.on('timeout', () => { req.destroy(); resolve({ answer: null, source: 'siliconflow', error: 'timeout' }); });
    req.on('error', (e) => resolve({ answer: null, source: 'siliconflow', error: e.message }));
    req.write(payload);
    req.end();
  });
}

/* POST /api/ai/chat —— 问答 */
async function wcs_chat(req, res) {
  const question = String((req.body || {}).question || '').trim();
  if (!question) return res.json(wcs_fail(400, '问题不能为空'));

  let answer = null;
  let source = 'local';

  /* 优先级 1：硅基流动 SiliconFlow（OpenAI 兼容） */
  if (process.env.SILICONFLOW_API_KEY) {
    const model = process.env.SILICONFLOW_MODEL || 'deepseek-chat';
    const r = await wcs_callOpenAICompatible('api.siliconflow.cn', '/v1/chat/completions', process.env.SILICONFLOW_API_KEY, model, question);
    if (r.answer) { answer = r.answer; source = r.source; }
    else console.warn('[ai] SiliconFlow fail:', r.error);
  }

  /* 优先级 2：阿里云百炼 DashScope（兼容模式，走同一个通用函数） */
  if (!answer && process.env.DASHSCOPE_API_KEY) {
    const model = process.env.DASHSCOPE_MODEL || 'qwen-plus';
    const r = await wcs_callOpenAICompatible('dashscope.aliyuncs.com', '/compatible-mode/v1/chat/completions', process.env.DASHSCOPE_API_KEY, model, question);
    if (r.answer) { answer = r.answer; source = 'dashscope'; }
    else console.warn('[ai] DashScope fail:', r.error);
  }

  /* 兜底：本地知识库 */
  if (!answer) {
    answer = wcs_localAnswer(question);
    source = 'local';
  }

  res.json(wcs_ok({ answer, source }));
}

module.exports = { wcs_chat };
