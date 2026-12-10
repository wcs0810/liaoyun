/**
 * AI 文化助手控制器（阿里云百炼 · 通义千问；未配置密钥时使用本地知识库兜底）
 * 姓名：王传淞（wcs-810）｜学号：810｜时间：2026-12-07｜大模型：DeepSeek-V4.1-Flash
 */
'use strict';

const https = require('https');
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

/* 调用百炼兼容接口 */
function wcs_callDashScope(question) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      model: process.env.DASHSCOPE_MODEL || 'qwen-plus',
      messages: [
        { role: 'system', content: '你是"辽韵"辽宁文化助手的智能客服，请用简洁准确的中文介绍辽宁的风景、美食、民俗与非遗。' },
        { role: 'user', content: question },
      ],
    });
    const req = https.request({
      hostname: 'dashscope.aliyuncs.com',
      path: '/compatible-mode/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.DASHSCOPE_API_KEY,
        'Content-Length': Buffer.byteLength(payload),
      },
    }, (r) => {
      let raw = '';
      r.on('data', (c) => { raw += c; });
      r.on('end', () => {
        try {
          const j = JSON.parse(raw);
          const msg = j.choices && j.choices[0] && j.choices[0].message;
          resolve(msg ? msg.content : null);
        } catch {
          resolve(null);
        }
      });
    });
    req.on('error', () => resolve(null));
    req.write(payload);
    req.end();
  });
}

/* POST /api/ai/chat —— 问答 */
async function wcs_chat(req, res) {
  const question = String((req.body || {}).question || '').trim();
  if (!question) return res.json(wcs_fail(400, '问题不能为空'));
  let answer = null;
  if (process.env.DASHSCOPE_API_KEY) answer = await wcs_callDashScope(question);
  const source = answer ? 'dashscope' : 'local';
  if (!answer) answer = wcs_localAnswer(question);
  res.json(wcs_ok({ answer, source }));
}

module.exports = { wcs_chat };
