// =============================================
// Midnight Toolbar · 主逻辑
// =============================================

// ---------- 页面导航 ----------
const navLinks = document.querySelectorAll('.nav-links a');
const pages = {};

// 注册所有页面
document.querySelectorAll('.page').forEach(p => {
    const id = p.id.replace('page-', '');
    pages[id] = p;
});

navLinks.forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const page = link.dataset.page;
        navigateTo(page);
    });
});

function navigateTo(page) {
    Object.values(pages).forEach(p => p.classList.remove('active'));
    navLinks.forEach(l => l.classList.remove('active'));

    if (pages[page]) pages[page].classList.add('active');
    const target = document.querySelector(`.nav-links a[data-page="${page}"]`);
    if (target) target.classList.add('active');
}

// ---------- 工具卡片数据 ----------
const tools = [
    { icon: '📊', name: 'BMI 计算器', desc: '评估身体质量指数', page: 'bmi', status: 'ready' },
    { icon: '🍎', name: '食物热量计算', desc: '查询常见食物热量', page: 'calorie', status: 'ready' },
    { icon: '📐', name: '度量转换', desc: '长度 / 重量 / 温度', page: 'converter', status: 'ready' },
    { icon: '🔐', name: '密码生成器', desc: '生成高强度密码', page: 'password', status: 'ready' },
    { icon: '⏱️', name: '倒计时器', desc: '设定目标倒计时', page: 'countdown', status: 'ready' },
    { icon: '📅', name: '日期计算', desc: '计算日期差', page: 'datecalc', status: 'ready' },
    { icon: '📋', name: '待办清单', desc: '简易 Todo 管理', page: 'todo', status: 'ready' },
    { icon: '💰', name: '理财看板', desc: '理财资产收益记录', page: 'asset', status: 'ready' },
    { icon: '💱', name: '汇率转换', desc: '多币种快速换算', page: 'currency', status: 'ready' },
];

function renderToolCards() {
    const grid = document.getElementById('toolGrid');
    grid.innerHTML = tools.map(t => `
        <div class="tool-card" onclick="navigateTo('${t.page}')">
            <div class="icon">${t.icon}</div>
            <h3>${t.name}</h3>
            <p>${t.desc}</p>
            <span class="status-badge ready">✅ 可用</span>
        </div>
    `).join('');
}
renderToolCards();

// =============================================
// BMI 计算器
// =============================================
function calcBMI() {
    const height = parseFloat(document.getElementById('bmiHeight').value);
    const weight = parseFloat(document.getElementById('bmiWeight').value);
    if (!height || !weight || height <= 0 || weight <= 0) {
        showBMIResult('请输入有效的身高和体重', '—', '');
        return;
    }
    const h_m = height / 100;
    const bmi = weight / (h_m * h_m);
    const bmiStr = bmi.toFixed(1);
    let category, className;
    if (bmi < 18.5)      { category = '偏瘦'; className = 'warning'; }
    else if (bmi < 25)   { category = '正常'; className = 'success'; }
    else if (bmi < 30)   { category = '偏胖'; className = 'warning'; }
    else                 { category = '肥胖'; className = 'danger'; }
    showBMIResult(`你的 BMI 属于「${category}」`, bmiStr, className);
}

function showBMIResult(label, value, className) {
    const box = document.getElementById('bmiResult');
    const valEl = box.querySelector('.result-value');
    const labEl = box.querySelector('.result-label');
    valEl.textContent = value;
    valEl.className = 'result-value' + (className ? ' ' + className : '');
    labEl.textContent = label;
}

// =============================================
// 食物热量计算器
// =============================================
const foodDB = [
    { name: '白米饭 (1碗/200g)', kcal: 232 }, { name: '面条 (1碗/250g)', kcal: 285 },
    { name: '馒头 (1个/100g)', kcal: 221 }, { name: '全麦面包 (1片/40g)', kcal: 92 },
    { name: '鸡蛋 (1个/50g)', kcal: 72 }, { name: '鸡胸肉 (100g)', kcal: 165 },
    { name: '瘦猪肉 (100g)', kcal: 143 }, { name: '牛肉 (100g)', kcal: 125 },
    { name: '三文鱼 (100g)', kcal: 208 }, { name: '虾仁 (100g)', kcal: 99 },
    { name: '牛奶 (1杯/250ml)', kcal: 135 }, { name: '酸奶 (1杯/150g)', kcal: 100 },
    { name: '豆腐 (100g)', kcal: 76 }, { name: '西兰花 (100g)', kcal: 34 },
    { name: '菠菜 (100g)', kcal: 23 }, { name: '番茄 (100g)', kcal: 18 },
    { name: '苹果 (1个/200g)', kcal: 106 }, { name: '香蕉 (1根/120g)', kcal: 107 },
    { name: '橙子 (1个/150g)', kcal: 62 }, { name: '葡萄 (100g)', kcal: 69 },
    { name: '土豆 (100g)', kcal: 77 }, { name: '红薯 (100g)', kcal: 86 },
    { name: '玉米 (1根/200g)', kcal: 196 }, { name: '花生油 (1勺/10g)', kcal: 90 },
    { name: '蜂蜜 (1勺/15g)', kcal: 46 }, { name: '巧克力 (100g)', kcal: 546 },
    { name: '冰淇淋 (1球/50g)', kcal: 104 }, { name: '薯片 (1包/75g)', kcal: 390 },
    { name: '可乐 (1罐/330ml)', kcal: 139 }, { name: '橙汁 (1杯/250ml)', kcal: 110 },
];
let selectedFoods = [];

function searchFood() {
    const query = document.getElementById('foodSearch').value.trim().toLowerCase();
    const list = document.getElementById('foodList');
    let results = query ? foodDB.filter(f => f.name.toLowerCase().includes(query)) : foodDB;
    if (results.length === 0) {
        list.innerHTML = '<p style="color:var(--text-secondary);padding:12px;">未找到匹配食物</p>';
        return;
    }
    list.innerHTML = results.map(f =>
        `<div class="food-item" onclick="addFood(${foodDB.indexOf(f)})">
            <span class="name">${f.name}</span>
            <span class="kcal">${f.kcal} kcal</span>
        </div>`
    ).join('');
}
function addFood(index) { selectedFoods.push(foodDB[index]); updateSelectedList(); }
function removeFood(index) { selectedFoods.splice(index, 1); updateSelectedList(); }
function clearSelected() { selectedFoods = []; updateSelectedList(); }
function updateSelectedList() {
    const list = document.getElementById('selectedFoodList');
    const total = selectedFoods.reduce((s, f) => s + f.kcal, 0);
    list.innerHTML = selectedFoods.length === 0
        ? '<li style="color:var(--text-secondary);">尚未选择食物</li>'
        : selectedFoods.map((f, i) =>
            `<li><span>${f.name}</span><span>${f.kcal} kcal <span style="cursor:pointer;color:var(--danger);margin-left:8px;" onclick="removeFood(${i})">✕</span></span></li>`
          ).join('');
    document.getElementById('totalCalorie').textContent = `总热量：${total} kcal`;
}
searchFood();

// =============================================
// 度量转换
// =============================================
const convUnits = {
    length: { units: ['毫米 (mm)', '厘米 (cm)', '米 (m)', '千米 (km)', '英寸 (in)', '英尺 (ft)'], toBase: [1, 10, 1000, 1e6, 25.4, 304.8] },
    weight: { units: ['毫克 (mg)', '克 (g)', '千克 (kg)', '吨 (t)', '盎司 (oz)', '磅 (lb)'], toBase: [1, 1000, 1e6, 1e9, 28349.5, 453592] },
    temperature: { units: ['摄氏度 (°C)', '华氏度 (°F)', '开尔文 (K)'], custom: true }
};
function updateConvUnits() {
    const cat = document.getElementById('convCategory').value;
    const d = convUnits[cat];
    const f = document.getElementById('convFrom'), t = document.getElementById('convTo');
    f.innerHTML = d.units.map((u, i) => `<option value="${i}">${u}</option>`).join('');
    t.innerHTML = d.units.map((u, i) => `<option value="${i}" ${i===1?'selected':''}>${u}</option>`).join('');
    convertUnit();
}
function convertUnit() {
    const cat = document.getElementById('convCategory').value;
    const v = parseFloat(document.getElementById('convValue').value);
    const fi = parseInt(document.getElementById('convFrom').value);
    const ti = parseInt(document.getElementById('convTo').value);
    const el = document.getElementById('convResultValue');
    if (isNaN(v)) { el.textContent = '—'; return; }
    const d = convUnits[cat];
    let r;
    if (d.custom) {
        let c;
        if (fi === 0) c = v; else if (fi === 1) c = (v - 32) * 5 / 9; else c = v - 273.15;
        if (ti === 0) r = c; else if (ti === 1) r = c * 9 / 5 + 32; else r = c + 273.15;
    } else {
        r = v * d.toBase[fi] / d.toBase[ti];
    }
    el.textContent = r.toFixed(4);
}
updateConvUnits();

// =============================================
// 🔐 密码生成器
// =============================================
function updatePwLenLabel() {
    document.getElementById('pwLenVal').textContent = document.getElementById('pwLength').value;
}
function generatePassword() {
    const len = parseInt(document.getElementById('pwLength').value);
    const upper = document.getElementById('pwUpper').checked;
    const lower = document.getElementById('pwLower').checked;
    const number = document.getElementById('pwNumber').checked;
    const symbol = document.getElementById('pwSymbol').checked;
    let chars = '';
    if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (number) chars += '0123456789';
    if (symbol) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (!chars) { document.getElementById('pwResult').textContent = '请至少选择一种字符类型'; return; }
    let pw = '';
    for (let i = 0; i < len; i++) pw += chars[Math.floor(Math.random() * chars.length)];
    document.getElementById('pwResult').textContent = pw;
}
function copyPassword() {
    const pw = document.getElementById('pwResult').textContent;
    if (!pw || pw === '点击生成' || pw === '请至少选择一种字符类型') return;
    navigator.clipboard.writeText(pw).then(() => {
        const btn = document.querySelector('#page-password .btn-secondary');
        btn.textContent = '✅ 已复制';
        setTimeout(() => btn.textContent = '📋 复制', 1500);
    });
}

// =============================================
// ⏱️ 倒计时器
// =============================================
let cdTimer = null;
function startCountdown() {
    const target = new Date(document.getElementById('cdTarget').value);
    if (!target.getTime()) { document.getElementById('cdStatus').textContent = '请选择有效的目标时间'; return; }
    stopCountdown();
    document.getElementById('cdStatus').textContent = '倒计时运行中…';
    cdTimer = setInterval(() => {
        const now = new Date();
        const diff = target - now;
        if (diff <= 0) {
            clearInterval(cdTimer); cdTimer = null;
            document.getElementById('cdDays').textContent = '0';
            document.getElementById('cdHours').textContent = '0';
            document.getElementById('cdMins').textContent = '0';
            document.getElementById('cdSecs').textContent = '0';
            document.getElementById('cdStatus').textContent = '⏰ 倒计时结束！';
            return;
        }
        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);
        document.getElementById('cdDays').textContent = d;
        document.getElementById('cdHours').textContent = h;
        document.getElementById('cdMins').textContent = m;
        document.getElementById('cdSecs').textContent = s;
    }, 1000);
}
function stopCountdown() {
    if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
    document.getElementById('cdStatus').textContent = '倒计时已停止';
}

// =============================================
// 📅 日期计算
// =============================================
function switchDateTab(tab) {
    document.getElementById('dateDiffPanel').style.display = tab === 'diff' ? 'block' : 'none';
    document.getElementById('dateAddPanel').style.display = tab === 'add' ? 'block' : 'none';
    document.getElementById('tabDiff').className = tab === 'diff' ? 'tab-btn active' : 'tab-btn';
    document.getElementById('tabAdd').className = tab === 'add' ? 'tab-btn active' : 'tab-btn';
}
function calcDateDiff() {
    const s = new Date(document.getElementById('dateStart').value);
    const e = new Date(document.getElementById('dateEnd').value);
    if (!s.getTime() || !e.getTime()) { document.getElementById('dateDiffResult').querySelector('.result-value').textContent = '请选择日期'; return; }
    const diff = Math.abs(e - s);
    const days = Math.floor(diff / 86400000);
    document.getElementById('dateDiffResult').querySelector('.result-value').textContent = `${days} 天`;
}
function calcDateAdd() {
    const base = new Date(document.getElementById('dateBase').value);
    const days = parseInt(document.getElementById('dateDays').value);
    if (!base.getTime() || isNaN(days)) { document.getElementById('dateAddResult').querySelector('.result-value').textContent = '请填写完整'; return; }
    const r = new Date(base);
    r.setDate(r.getDate() + days);
    document.getElementById('dateAddResult').querySelector('.result-value').textContent = r.toLocaleDateString('zh-CN');
}
// 默认设置今天日期
(function initDates() {
    const today = new Date().toISOString().split('T')[0];
    const els = ['dateStart', 'dateEnd', 'dateBase'];
    els.forEach(id => { const el = document.getElementById(id); if (el) el.value = today; });
    if (document.getElementById('dateEnd')) document.getElementById('dateEnd').value = new Date(Date.now() + 86400000*7).toISOString().split('T')[0];
})();

// =============================================
// 💰 资产看板
// =============================================
const assetConfig = [
    { id: 'gold', icon: '🥇', name: '黄金ETF',
      children: [{ id: 'gold' }] },
    { id: 'cash', icon: '💵', name: '现金ETF',
      children: [{ id: 'cash' }] },
    { id: 'bond', icon: '🏛️', name: '国债',
      children: [{ id: 'bond' }] },
    { id: 'fund', icon: '📈', name: '基金',
      children: [
        { id: 'fund-csi', name: '中证300' },
        { id: 'fund-sp',  name: '标普500' },
      ]},
];

function getAssetIds() {
    const ids = [];
    assetConfig.forEach(a => a.children.forEach(c => ids.push(c.id)));
    return ids;
}

function loadAssets() {
    try { return JSON.parse(localStorage.getItem('midnight_assets')) || {}; }
    catch { return {}; }
}

function saveAssets(data) {
    localStorage.setItem('midnight_assets', JSON.stringify(data));
}

function getChildValues(data, children) {
    let p = 0, c = 0;
    children.forEach(ch => {
        const d = data[ch.id] || {};
        p += parseFloat(d.principal) || 0;
        c += parseFloat(d.current) || 0;
    });
    return { p, c, profit: c - p, rate: p > 0 ? ((c - p) / p * 100) : 0 };
}

function renderAssets() {
    const data = loadAssets();
    let totalC = 0;
    assetConfig.forEach(a => {
        const { c } = getChildValues(data, a.children);
        totalC += c;
    });
    const list = document.getElementById('assetList');
    list.innerHTML = assetConfig.map(a => {
        const { p, c, profit, rate } = getChildValues(data, a.children);
        const pct = totalC > 0 ? (c / totalC * 100) : 0;
        const cls = rate >= 0 ? 'rate-up' : 'rate-down';
        // 父级标签
        let html = '';
        if (p > 0) {
            html += `<span class="rate ${cls}">${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%</span>`;
            html += `<span class="rate-profit ${cls}">${profit >= 0 ? '+' : ''}¥${profit.toFixed(2)}</span>`;
        }
        if (c > 0 && totalC > 0) {
            html += ` <span class="rate-pct">占 ${pct.toFixed(1)}%</span>`;
        }
        // 子项
        let childHtml = '';
        if (a.children.length > 1) {
            a.children.forEach(ch => {
                const d = data[ch.id] || {};
                const cp = parseFloat(d.principal) || 0;
                const cc = parseFloat(d.current) || 0;
                const cprofit = cc - cp;
                const crate = cp > 0 ? (cprofit / cp * 100) : 0;
                const ccls = crate >= 0 ? 'rate-up' : 'rate-down';
                let ctags = '';
                if (cp > 0) {
                    ctags = `<span class="rate ${ccls}">${crate >= 0 ? '+' : ''}${crate.toFixed(2)}%</span>`;
                    ctags += `<span class="rate-profit ${ccls}">${cprofit >= 0 ? '+' : ''}¥${cprofit.toFixed(2)}</span>`;
                }
                childHtml += `
                    <div class="asset-child">
                        <div class="child-header">
                            <span class="child-name">${ch.name}</span>
                            <div class="asset-tags" data-id="${ch.id}">${ctags}</div>
                        </div>
                        <div class="asset-inputs">
                            <div class="asset-field">
                                <label>本金</label>
                                <input type="number" step="0.01" class="asset-principal" data-id="${ch.id}"
                                       value="${d.principal || ''}" placeholder="0.00" oninput="onAssetChange()">
                            </div>
                            <div class="asset-field">
                                <label>当前金额</label>
                                <input type="number" step="0.01" class="asset-current" data-id="${ch.id}"
                                       value="${d.current || ''}" placeholder="0.00" oninput="onAssetChange()">
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        return `
            <div class="asset-item ${a.children.length > 1 ? 'has-children' : ''}">
                <div class="asset-header">
                    <span class="asset-icon">${a.icon}</span>
                    <span class="asset-name">${a.name}</span>
                    <div class="asset-tags" data-id="${a.id}">${html}</div>
                </div>
                ${a.children.length === 1 ? `
                <div class="asset-inputs">
                    <div class="asset-field">
                        <label>本金</label>
                        <input type="number" step="0.01" class="asset-principal" data-id="${a.children[0].id}"
                               value="${data[a.children[0].id]?.principal || ''}" placeholder="0.00" oninput="onAssetChange()">
                    </div>
                    <div class="asset-field">
                        <label>当前金额</label>
                        <input type="number" step="0.01" class="asset-current" data-id="${a.children[0].id}"
                               value="${data[a.children[0].id]?.current || ''}" placeholder="0.00" oninput="onAssetChange()">
                    </div>
                </div>
                ` : childHtml}
            </div>
        `;
    }).join('');
    updateSummary();
}

function onAssetChange() {
    const data = {};
    document.querySelectorAll('.asset-principal').forEach(inp => {
        const id = inp.dataset.id;
        if (!data[id]) data[id] = {};
        data[id].principal = inp.value;
    });
    document.querySelectorAll('.asset-current').forEach(inp => {
        const id = inp.dataset.id;
        if (!data[id]) data[id] = {};
        data[id].current = inp.value;
    });
    saveAssets(data);
    updateAssetTags(data);
    updateSummary();
}

function updateAssetTags(data) {
    let totalC = 0;
    getAssetIds().forEach(id => { totalC += parseFloat(data[id]?.current) || 0; });
    // 更新子项标签
    getAssetIds().forEach(id => {
        const el = document.querySelector(`.asset-tags[data-id="${id}"]`);
        if (!el) return;
        const d = data[id] || {};
        const p = parseFloat(d.principal) || 0;
        const c = parseFloat(d.current) || 0;
        const profit = c - p;
        const rate = p > 0 ? (profit / p * 100) : 0;
        const cls = rate >= 0 ? 'rate-up' : 'rate-down';
        let html = '';
        if (p > 0) {
            html += `<span class="rate ${cls}">${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%</span>`;
            html += `<span class="rate-profit ${cls}">${profit >= 0 ? '+' : ''}¥${profit.toFixed(2)}</span>`;
        }
        el.innerHTML = html;
    });
    // 更新父级标签
    assetConfig.forEach(a => {
        const el = document.querySelector(`.asset-tags[data-id="${a.id}"]`);
        if (!el) return;
        const { p, c, profit, rate } = getChildValues(data, a.children);
        const pct = totalC > 0 ? (c / totalC * 100) : 0;
        const cls = rate >= 0 ? 'rate-up' : 'rate-down';
        let html = '';
        if (p > 0) {
            html += `<span class="rate ${cls}">${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%</span>`;
            html += `<span class="rate-profit ${cls}">${profit >= 0 ? '+' : ''}¥${profit.toFixed(2)}</span>`;
        }
        if (c > 0 && totalC > 0) {
            html += ` <span class="rate-pct">占 ${pct.toFixed(1)}%</span>`;
        }
        el.innerHTML = html;
    });
}

function updateSummary() {
    const data = loadAssets();
    let totalP = 0, totalC = 0;
    getAssetIds().forEach(id => {
        const d = data[id] || {};
        totalP += parseFloat(d.principal) || 0;
        totalC += parseFloat(d.current) || 0;
    });
    const profit = totalC - totalP;
    const rate = totalP > 0 ? ((totalC - totalP) / totalP * 100) : 0;
    const cls = rate >= 0 ? 'rate-up' : 'rate-down';
    document.getElementById('sumPrincipal').textContent = `¥${totalP.toFixed(2)}`;
    document.getElementById('sumCurrent').textContent = `¥${totalC.toFixed(2)}`;
    document.getElementById('sumProfit').textContent = `${profit >= 0 ? '+' : ''}¥${profit.toFixed(2)}`;
    document.getElementById('sumRate').textContent = `${rate >= 0 ? '+' : ''}${rate.toFixed(2)}%`;
    document.getElementById('sumRate').className = `sum-val ${cls}`;
}

function resetAssets() {
    if (!confirm('确定要重置所有资产数据吗？')) return;
    localStorage.removeItem('midnight_assets');
    renderAssets();
}

// 初始化
renderAssets();

// =============================================
// 📋 待办清单
// =============================================
let todos = [];
function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();
    if (!text) return;
    todos.push({ text, done: false });
    input.value = '';
    renderTodos();
}
function toggleTodo(idx) {
    todos[idx].done = !todos[idx].done;
    renderTodos();
}
function delTodo(idx) {
    todos.splice(idx, 1);
    renderTodos();
}
function clearDoneTodos() {
    todos = todos.filter(t => !t.done);
    renderTodos();
}
function renderTodos() {
    const list = document.getElementById('todoList');
    const cnt = document.getElementById('todoCount');
    const done = todos.filter(t => t.done).length;
    list.innerHTML = todos.length === 0
        ? '<p style="color:var(--text-secondary);padding:12px;">暂无待办事项</p>'
        : todos.map((t, i) =>
            `<div class="todo-item">
                <input type="checkbox" ${t.done?'checked':''} onchange="toggleTodo(${i})">
                <span class="todo-text ${t.done?'done':''}">${t.text}</span>
                <button class="todo-del" onclick="delTodo(${i})">✕</button>
            </div>`
          ).join('');
    cnt.textContent = `${todos.length} 项（${done} 已完成）`;
}
renderTodos();

// =============================================
// 💱 汇率转换（实时）
// =============================================
const fallbackRates = {
    CNY: 1, USD: 0.138, EUR: 0.127, GBP: 0.110, JPY: 20.83,
    KRW: 188.68, HKD: 1.075, SGD: 0.186, AUD: 0.212, CAD: 0.189,
    THB: 5.0, TWD: 4.545, INR: 11.494, BRL: 0.741, MXN: 2.564,
};
let rates = { ...fallbackRates };
let rateSource = '静态参考';

const currencyNames = {
    CNY:'人民币', USD:'美元', EUR:'欧元', GBP:'英镑', JPY:'日元',
    KRW:'韩元', HKD:'港币', SGD:'新加坡元', AUD:'澳元', CAD:'加元',
    THB:'泰铢', TWD:'台币', INR:'卢比', BRL:'雷亚尔', MXN:'比索'
};

async function fetchLiveRates() {
    try {
        const resp = await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/cny.json');
        if (!resp.ok) throw new Error('网络异常');
        const data = await resp.json();
        const cnyRates = data.cny;
        // API 返回的是 1 CNY = X 其他货币，直接使用
        const newRates = { CNY: 1 };
        for (const code of Object.keys(fallbackRates)) {
            if (code === 'CNY') continue;
            const key = code.toLowerCase();
            newRates[code] = cnyRates[key] || fallbackRates[code];
        }
        rates = newRates;
        document.getElementById('curSource').textContent = '✅ 实时汇率（数据来源: currency-api）';
    } catch (e) {
        rates = { ...fallbackRates };
        document.getElementById('curSource').textContent = '⚠️ 获取实时汇率失败，使用静态参考值';
    }
}

function initCurrency() {
    const from = document.getElementById('curFrom');
    const to = document.getElementById('curTo');
    const codes = Object.keys(fallbackRates);
    from.innerHTML = codes.map(c => `<option value="${c}" ${c==='CNY'?'selected':''}>${c} - ${currencyNames[c]}</option>`).join('');
    to.innerHTML = codes.map(c => `<option value="${c}" ${c==='USD'?'selected':''}>${c} - ${currencyNames[c]}</option>`).join('');
    convertCurrency();
}
function convertCurrency() {
    const amt = parseFloat(document.getElementById('curAmount').value) || 0;
    const from = document.getElementById('curFrom').value;
    const to = document.getElementById('curTo').value;
    const result = amt * rates[to] / rates[from];
    document.getElementById('curResultVal').textContent = result.toFixed(2);
    document.getElementById('curResultLabel').textContent = `${amt} ${from} = ${result.toFixed(2)} ${to}`;
}
function swapCurrency() {
    const f = document.getElementById('curFrom'), t = document.getElementById('curTo');
    const tmp = f.value; f.value = t.value; t.value = tmp;
    convertCurrency();
}
// 初始化 + 获取实时汇率
initCurrency();
fetchLiveRates();

// =============================================
// 键盘快捷键
// =============================================
document.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
        const id = document.querySelector('.page.active')?.id;
        if (id === 'page-bmi') calcBMI();
        else if (id === 'page-todo') addTodo();
    }
});
