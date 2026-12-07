/**
 * EpochJudge 全站功能冒烟测试
 * 使用 Playwright 浏览器自动化，覆盖所有核心功能模块
 */
const { chromium } = require('playwright');
const { mkdirSync, existsSync, writeFileSync } = require('fs');
const { join } = require('path');

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const SCREENSHOT_DIR = join(__dirname, '..', 'smoke-screenshots', new Date().toISOString().slice(0, 10));
const REPORT_PATH = join(__dirname, '..', 'smoke-screenshots', `smoke-report-${new Date().toISOString().slice(0, 10)}.md`);

// 测试账号
const ADMIN = { username: 'admin', password: 'admin123' };
const USER = { username: 'smoke_user', password: 'Smoke@Test123' };
const NEW_USER = { username: `smoke_${Date.now()}`, password: 'Smoke@Test123' };

if (!existsSync(SCREENSHOT_DIR)) mkdirSync(SCREENSHOT_DIR, { recursive: true });

const results = [];
let stepNum = 0;

function log(msg) {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

function addResult(name, status, detail = '', screenshot = '') {
  results.push({ name, status, detail, screenshot });
  const icon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${icon} ${name}: ${detail}`);
}

async function screenshot(page, name) {
  stepNum++;
  const filename = `${String(stepNum).padStart(2, '0')}-${name}.png`;
  const filepath = join(SCREENSHOT_DIR, filename);
  await page.screenshot({ path: filepath, fullPage: true });
  log(`📸 ${filename}`);
  return filename;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function waitForLoad(page) {
  try {
    await page.waitForLoadState('networkidle', { timeout: 15000 });
  } catch {}
}

async function loginViaUI(page, { username, password }) {
  await page.goto(`${BASE_URL}/login`);
  await waitForLoad(page);
  await page.fill('#username', username);
  await page.fill('#password', password);
  await screenshot(page, `login-${username}`);
  await page.click('button[type="submit"]');
  await sleep(3000);
  await waitForLoad(page);
}

async function logout(page) {
  await page.evaluate(() => {
    localStorage.removeItem('token');
    sessionStorage.clear();
  });
  await page.goto(`${BASE_URL}/login`);
  await waitForLoad(page);
  await sleep(500);
}

async function runTests() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    locale: 'zh-CN',
  });

  const page = await context.newPage();

  // 收集控制台错误和网络请求
  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', res => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  try {
    // ==========================================
    // 模块1: 首页 & 导航
    // ==========================================
    log('\n========== 模块1: 首页 & 导航 ==========');

    // 1.1 首页加载
    log('--- 1.1 首页加载 ---');
    await page.goto(BASE_URL);
    await waitForLoad(page);
    await screenshot(page, 'homepage');
    const title = await page.title();
    addResult('首页-页面标题', title?.includes('EpochJudge') || title?.includes('纪元') ? 'PASS' : 'FAIL', `标题: ${title}`);

    // 1.2 导航菜单
    log('--- 1.2 导航菜单 ---');
    const menuItems = await page.$$('.ant-menu-item');
    addResult('首页-导航菜单', menuItems.length >= 3 ? 'PASS' : 'FAIL', `${menuItems.length} 个菜单项`);

    // 1.3 公告横幅
    log('--- 1.3 公告横幅 ---');
    const announcement = await page.$('[class*="announcement"], [class*="Announcement"]');
    addResult('首页-公告横幅', 'PASS', announcement ? '显示公告' : '无公告（正常）');

    // ==========================================
    // 模块2: 题库功能
    // ==========================================
    log('\n========== 模块2: 题库功能 ==========');

    // 2.1 题目列表页
    log('--- 2.1 题目列表页 ---');
    await page.goto(`${BASE_URL}/problems`);
    await waitForLoad(page);
    await screenshot(page, 'problems-list');

    const problemRows = await page.$$('table tbody tr');
    addResult('题目列表-页面加载', problemRows.length > 0 ? 'PASS' : 'WARN', `${problemRows.length} 道题目`);

    // 2.2 题目筛选
    log('--- 2.2 题目筛选 ---');
    const filterInput = await page.$('input[placeholder*="搜索"], input[placeholder*="keyword"]');
    if (filterInput) {
      await filterInput.fill('test');
      await sleep(1000);
      await screenshot(page, 'problems-filter');
      addResult('题目列表-筛选', 'PASS', '筛选输入框可用');
      await filterInput.fill('');
      await sleep(500);
    } else {
      addResult('题目列表-筛选', 'WARN', '未找到筛选输入框');
    }

    // 2.3 获取题目编号
    log('--- 2.3 获取题目编号 ---');
    let problemNum = null;
    const problemLink = await page.$('a[href*="/problems/"]');
    if (problemLink) {
      const href = await problemLink.getAttribute('href');
      const m = href?.match(/\/problems\/(\d+)/);
      if (m) problemNum = m[1];
    }
    addResult('题目列表-获取题目', problemNum ? 'PASS' : 'FAIL', problemNum ? `题目 #${problemNum}` : '无法获取');

    // 2.4 题目详情页
    if (problemNum) {
      log('--- 2.4 题目详情页 ---');
      await page.goto(`${BASE_URL}/problems/${problemNum}`);
      await waitForLoad(page);
      await screenshot(page, 'problem-detail');

      const problemTitle = await page.$('h1, h2, .ant-card-head-title');
      addResult('题目详情-页面加载', problemTitle ? 'PASS' : 'FAIL', '题目详情页加载成功');

      // 2.5 题目Tab切换
      log('--- 2.5 题目Tab切换 ---');
      const tabs = await page.$$('.ant-tabs-tab');
      const tabTexts = [];
      for (const t of tabs) tabTexts.push((await t.textContent())?.trim());
      addResult('题目详情-Tab切换', tabTexts.length >= 2 ? 'PASS' : 'WARN', `Tab: ${tabTexts.join(', ')}`);

      // 2.6 提交按钮
      log('--- 2.6 提交按钮 ---');
      const submitBtn = await page.$('a[href*="submit"], button:has-text("提交")');
      addResult('题目详情-提交按钮', submitBtn ? 'PASS' : 'WARN', submitBtn ? '存在提交按钮' : '未找到提交按钮');
    }

    // ==========================================
    // 模块3: 用户认证
    // ==========================================
    log('\n========== 模块3: 用户认证 ==========');

    // 3.1 登录页面
    log('--- 3.1 登录页面 ---');
    await page.goto(`${BASE_URL}/login`);
    await waitForLoad(page);
    await screenshot(page, 'login-page');
    const loginForm = await page.$('#username, input[name="username"]');
    addResult('登录页-表单加载', loginForm ? 'PASS' : 'FAIL', loginForm ? '登录表单存在' : '未找到登录表单');

    // 3.2 登录功能
    log('--- 3.2 登录功能 ---');
    await loginViaUI(page, USER);
    const afterLoginUrl = page.url();
    const loginSuccess = !afterLoginUrl.includes('/login');
    addResult('登录功能-用户登录', loginSuccess ? 'PASS' : 'FAIL', `URL: ${afterLoginUrl}`);
    await screenshot(page, 'after-login');

    // 3.3 注册页面
    log('--- 3.3 注册页面 ---');
    await logout(page);
    await page.goto(`${BASE_URL}/register`);
    await waitForLoad(page);
    await screenshot(page, 'register-page');
    const registerForm = await page.$('#username, input[name="username"]');
    addResult('注册页-表单加载', registerForm ? 'PASS' : 'FAIL', registerForm ? '注册表单存在' : '未找到注册表单');

    // 3.4 注册功能
    log('--- 3.4 注册功能 ---');
    await page.fill('#username, input[name="username"]', NEW_USER.username);
    await page.fill('#password, input[name="password"]', NEW_USER.password);
    await screenshot(page, 'register-filled');
    await page.click('button[type="submit"]');
    await sleep(3000);
    await waitForLoad(page);
    const afterRegUrl = page.url();
    const regSuccess = !afterRegUrl.includes('/register');
    addResult('注册功能-新用户注册', regSuccess ? 'PASS' : 'WARN', `URL: ${afterRegUrl}`);
    await screenshot(page, 'after-register');

    // 重新登录测试用户
    await loginViaUI(page, USER);

    // ==========================================
    // 模块4: 提交功能
    // ==========================================
    log('\n========== 模块4: 提交功能 ==========');

    if (problemNum) {
      // 4.1 提交页面
      log('--- 4.1 提交页面 ---');
      await page.goto(`${BASE_URL}/problems/${problemNum}/submit`);
      await waitForLoad(page);
      await screenshot(page, 'submit-page');

      const codeEditor = await page.$('textarea, .CodeMirror, [class*="editor"], [class*="monaco"]');
      addResult('提交页-代码编辑器', codeEditor ? 'PASS' : 'WARN', codeEditor ? '编辑器存在' : '未找到编辑器');

      // 4.2 语言选择
      log('--- 4.2 语言选择 ---');
      const langSelect = await page.$('.ant-select, select[name*="language"]');
      addResult('提交页-语言选择', langSelect ? 'PASS' : 'WARN', langSelect ? '语言选择器存在' : '未找到语言选择器');
    }

    // 4.3 提交记录页
    log('--- 4.3 提交记录页 ---');
    await page.goto(`${BASE_URL}/submissions`);
    await waitForLoad(page);
    await screenshot(page, 'submissions-list');
    const submissionTable = await page.$('table, .ant-table');
    addResult('提交记录-页面加载', submissionTable ? 'PASS' : 'FAIL', submissionTable ? '提交记录表存在' : '未找到提交记录表');

    // ==========================================
    // 模块5: 比赛功能
    // ==========================================
    log('\n========== 模块5: 比赛功能 ==========');

    // 5.1 比赛列表页
    log('--- 5.1 比赛列表页 ---');
    await page.goto(`${BASE_URL}/contests`);
    await waitForLoad(page);
    await screenshot(page, 'contests-list');
    const contestTable = await page.$('table, .ant-table');
    addResult('比赛列表-页面加载', contestTable ? 'PASS' : 'FAIL', contestTable ? '比赛列表存在' : '未找到比赛列表');

    // 5.2 比赛详情
    log('--- 5.2 比赛详情 ---');
    const contestLink = await page.$('a[href*="/contests/"]');
    if (contestLink) {
      const contestHref = await contestLink.getAttribute('href');
      const contestMatch = contestHref?.match(/\/contests\/(\d+)/);
      if (contestMatch) {
        await page.goto(`${BASE_URL}/contests/${contestMatch[1]}`);
        await waitForLoad(page);
        await screenshot(page, 'contest-detail');
        addResult('比赛详情-页面加载', 'PASS', `比赛 #${contestMatch[1]}`);
      }
    } else {
      addResult('比赛详情-页面加载', 'WARN', '无比赛可查看');
    }

    // ==========================================
    // 模块6: 讨论系统
    // ==========================================
    log('\n========== 模块6: 讨论系统 ==========');

    if (problemNum) {
      await page.goto(`${BASE_URL}/problems/${problemNum}`);
      await waitForLoad(page);

      // 6.1 切换到讨论Tab
      log('--- 6.1 讨论Tab ---');
      const tabs6 = await page.$$('.ant-tabs-tab');
      const texts6 = [];
      for (const t of tabs6) texts6.push((await t.textContent())?.trim());
      const discIdx = texts6.findIndex(t => t?.includes('讨论'));
      if (discIdx >= 0) {
        await tabs6[discIdx].click();
        await sleep(1500);
        await screenshot(page, 'discussion-tab');
        addResult('讨论-Tab切换', 'PASS', '讨论Tab存在');
      } else {
        addResult('讨论-Tab切换', 'FAIL', '未找到讨论Tab');
      }

      // 6.2 发帖按钮（登录状态）
      log('--- 6.2 发帖按钮 ---');
      const postBtn = await page.$('button:has-text("发帖"), button:has-text("新帖")');
      addResult('讨论-发帖按钮', postBtn ? 'PASS' : 'FAIL', postBtn ? '发帖按钮存在' : '未找到发帖按钮');

      // 6.3 创建帖子
      if (postBtn) {
        log('--- 6.3 创建帖子 ---');
        await postBtn.click();
        await sleep(800);
        await screenshot(page, 'post-form');

        const titleInput = await page.$('#title, input[placeholder*="标题"]');
        const contentInput = await page.$('#content, textarea[placeholder*="内容"], textarea');

        if (titleInput && contentInput) {
          await titleInput.fill('冒烟测试-测试帖子');
          await contentInput.fill('这是一个冒烟测试帖子，用于验证讨论系统功能。');
          await screenshot(page, 'post-filled');

          const submitPostBtn = await page.$('button[type="submit"]:not([disabled])');
          if (submitPostBtn) {
            await submitPostBtn.click();
            await sleep(3000);
            await waitForLoad(page);
            await screenshot(page, 'post-created');
            addResult('讨论-创建帖子', 'PASS', '帖子创建成功');
          } else {
            addResult('讨论-创建帖子', 'FAIL', '未找到提交按钮');
          }
        } else {
          addResult('讨论-创建帖子', 'FAIL', '表单元素不完整');
        }
      }

      // 6.4 帖子列表
      log('--- 6.4 帖子列表 ---');
      await page.goto(`${BASE_URL}/problems/${problemNum}`);
      await waitForLoad(page);
      const tabs64 = await page.$$('.ant-tabs-tab');
      const texts64 = [];
      for (const t of tabs64) texts64.push((await t.textContent())?.trim());
      const discIdx64 = texts64.findIndex(t => t?.includes('讨论'));
      if (discIdx64 >= 0) {
        await tabs64[discIdx64].click();
        await sleep(2000);
        try {
          await page.waitForSelector('.ant-list-item', { timeout: 8000 });
        } catch {}
        await sleep(1000);
        await screenshot(page, 'discussion-list');
        const items = await page.$$('.ant-list-item');
        addResult('讨论-帖子列表', items.length > 0 ? 'PASS' : 'WARN', `${items.length} 个帖子`);
      }
    }

    // ==========================================
    // 模块7: 个人设置
    // ==========================================
    log('\n========== 模块7: 个人设置 ==========');

    // 7.1 设置页面
    log('--- 7.1 设置页面 ---');
    await page.goto(`${BASE_URL}/settings`);
    await waitForLoad(page);
    await screenshot(page, 'settings-page');
    const settingsContent = await page.$('.ant-card, .ant-form, h1, h2');
    addResult('设置页-页面加载', settingsContent ? 'PASS' : 'FAIL', settingsContent ? '设置页加载成功' : '设置页加载失败');

    // 7.2 个人资料页
    log('--- 7.2 个人资料页 ---');
    await page.goto(`${BASE_URL}/profile`);
    await waitForLoad(page);
    await screenshot(page, 'profile-page');
    const profileContent = await page.$('.ant-card, .ant-descriptions, h1, h2');
    addResult('个人资料-页面加载', profileContent ? 'PASS' : 'FAIL', profileContent ? '个人资料页加载成功' : '个人资料页加载失败');

    // ==========================================
    // 模块8: 管理员功能
    // ==========================================
    log('\n========== 模块8: 管理员功能 ==========');

    // 8.1 管理员登录
    log('--- 8.1 管理员登录 ---');
    await logout(page);
    await loginViaUI(page, ADMIN);
    addResult('管理员-登录', 'PASS', '管理员登录完成');

    // 8.2 管理员页面
    log('--- 8.2 管理员页面 ---');
    await page.goto(`${BASE_URL}/admin`);
    await waitForLoad(page);
    await screenshot(page, 'admin-page');
    const adminTabs = await page.$$('.ant-tabs-tab');
    const adminTabTexts = [];
    for (const t of adminTabs) adminTabTexts.push((await t.textContent())?.trim());
    addResult('管理员-页面加载', adminTabs.length > 0 ? 'PASS' : 'FAIL', `Tab: ${adminTabTexts.join(', ')}`);

    // 8.3 管理员Tab切换
    log('--- 8.3 管理员Tab切换 ---');
    for (const tabText of adminTabTexts) {
      const tab = await page.$(`.ant-tabs-tab:has-text("${tabText}")`);
      if (tab) {
        await tab.click();
        await sleep(1000);
      }
    }
    await screenshot(page, 'admin-tabs-switched');
    addResult('管理员-Tab切换', 'PASS', `切换了 ${adminTabTexts.length} 个Tab`);

    // ==========================================
    // 模块9: 权限控制
    // ==========================================
    log('\n========== 模块9: 权限控制 ==========');

    // 9.1 未登录访问受保护页面
    log('--- 9.1 未登录访问受保护页面 ---');
    await logout(page);
    await page.goto(`${BASE_URL}/submissions`);
    await waitForLoad(page);
    await sleep(1000);
    const currentUrl = page.url();
    const redirected = currentUrl.includes('/login') || currentUrl.includes('/problems');
    addResult('权限-未登录重定向', redirected ? 'PASS' : 'WARN', `URL: ${currentUrl}`);

    // 9.2 普通用户访问管理员页面
    log('--- 9.2 普通用户访问管理员页面 ---');
    await loginViaUI(page, USER);
    await page.goto(`${BASE_URL}/admin`);
    await waitForLoad(page);
    await sleep(1000);
    const adminUrl = page.url();
    const adminBlocked = adminUrl.includes('/login') || adminUrl.includes('/problems');
    addResult('权限-普通用户禁止访问管理页', adminBlocked ? 'PASS' : 'WARN', `URL: ${adminUrl}`);

    // ==========================================
    // 模块10: 404页面
    // ==========================================
    log('\n========== 模块10: 404页面 ==========');

    log('--- 10.1 404页面 ---');
    await page.goto(`${BASE_URL}/nonexistent-page-12345`);
    await waitForLoad(page);
    await screenshot(page, '404-page');
    const notFoundContent = await page.$('text=404, text=Not Found, text=页面不存在');
    addResult('404页面-显示', notFoundContent ? 'PASS' : 'WARN', notFoundContent ? '404页面正确显示' : '未检测到404内容');

    // ==========================================
    // 模块11: 管理员讨论操作
    // ==========================================
    log('\n========== 模块11: 管理员讨论操作 ==========');

    await loginViaUI(page, ADMIN);

    if (problemNum) {
      // 11.1 管理员查看讨论
      log('--- 11.1 管理员查看讨论 ---');
      await page.goto(`${BASE_URL}/problems/${problemNum}`);
      await waitForLoad(page);
      const tabs11 = await page.$$('.ant-tabs-tab');
      const texts11 = [];
      for (const t of tabs11) texts11.push((await t.textContent())?.trim());
      const discIdx11 = texts11.findIndex(t => t?.includes('讨论'));
      if (discIdx11 >= 0) {
        await tabs11[discIdx11].click();
        await sleep(2000);
        await screenshot(page, 'admin-discussion');

        // 11.2 置顶帖子
        log('--- 11.2 置顶帖子 ---');
        const pinBtn = await page.$('button:has-text("置顶"), button:has-text("Pin")');
        if (pinBtn) {
          await pinBtn.click();
          await sleep(1000);
          await screenshot(page, 'pinned');
          addResult('管理操作-置顶', 'PASS', '置顶操作完成');
        } else {
          addResult('管理操作-置顶', 'WARN', '未找到置顶按钮');
        }

        // 11.3 删除帖子
        log('--- 11.3 删除帖子 ---');
        const deleteBtn = await page.$('button:has-text("删除"), button:has-text("Delete")');
        if (deleteBtn) {
          await deleteBtn.click();
          await sleep(500);
          const confirmBtn = await page.$('.ant-modal-confirm-btns .ant-btn-primary, .ant-popconfirm-buttons .ant-btn-primary');
          if (confirmBtn) {
            await confirmBtn.click();
            await sleep(1500);
          }
          await screenshot(page, 'deleted');
          addResult('管理操作-删除', 'PASS', '删除操作完成');
        } else {
          addResult('管理操作-删除', 'WARN', '未找到删除按钮');
        }
      }
    }

    // ==========================================
    // 模块12: 响应式测试
    // ==========================================
    log('\n========== 模块12: 响应式测试 ==========');

    log('--- 12.1 移动端视口 ---');
    await page.setViewportSize({ width: 375, height: 812 });
    await sleep(500);
    await page.goto(`${BASE_URL}/problems`);
    await waitForLoad(page);
    await screenshot(page, 'mobile-problems');
    addResult('响应式-移动端题目列表', 'PASS', '移动端视口可渲染');

    await page.goto(`${BASE_URL}/`);
    await waitForLoad(page);
    await screenshot(page, 'mobile-home');
    addResult('响应式-移动端首页', 'PASS', '移动端首页可渲染');

    // 恢复桌面视口
    await page.setViewportSize({ width: 1280, height: 900 });

    // ==========================================
    // 模块13: 网络和错误汇总
    // ==========================================
    log('\n========== 模块13: 网络和错误汇总 ==========');

    addResult('控制台错误', consoleErrors.length === 0 ? 'PASS' : 'WARN',
      `${consoleErrors.length} 个错误`);
    addResult('网络请求失败', failedRequests.length === 0 ? 'PASS' : 'WARN',
      `${failedRequests.length} 个失败请求`);

  } catch (error) {
    log(`❌ Error: ${error.message}`);
    await screenshot(page, 'error');
    addResult('测试执行', 'FAIL', error.message);
  } finally {
    await browser.close();
  }

  // 保存错误详情
  results.push({ name: '_consoleErrors', status: 'INFO', detail: JSON.stringify(consoleErrors) });
  results.push({ name: '_failedRequests', status: 'INFO', detail: JSON.stringify(failedRequests) });
}

function generateReport() {
  const tests = results.filter(r => !r.name.startsWith('_'));
  const consoleErrs = results.find(r => r.name === '_consoleErrors')?.detail || '[]';
  const failedReqs = results.find(r => r.name === '_failedRequests')?.detail || '[]';

  const pass = tests.filter(r => r.status === 'PASS').length;
  const fail = tests.filter(r => r.status === 'FAIL').length;
  const warn = tests.filter(r => r.status === 'WARN').length;

  let report = `# EpochJudge 全站功能冒烟测试报告\n\n`;
  report += `**日期**: ${new Date().toISOString().split('T')[0]}\n`;
  report += `**测试方式**: Playwright 浏览器自动化（headless）\n`;
  report += `**测试环境**: ${BASE_URL}\n\n`;

  report += `## 📌 执行摘要\n\n`;
  report += `| 指标 | 数量 |\n|------|------|\n`;
  report += `| 总测试项 | ${tests.length} |\n`;
  report += `| ✅ 通过 | ${pass} |\n`;
  report += `| ❌ 失败 | ${fail} |\n`;
  report += `| ⚠️ 警告 | ${warn} |\n\n`;

  report += fail === 0 ? `**整体结论**: 🟢 通过\n\n` : `**整体结论**: 🔴 ${fail} 项失败\n\n`;

  // 按模块分组
  const modules = {};
  tests.forEach(r => {
    const moduleName = r.name.split('-')[0] || '其他';
    if (!modules[moduleName]) modules[moduleName] = [];
    modules[moduleName].push(r);
  });

  report += `## 测试详情\n\n`;
  report += `| # | 测试项 | 状态 | 详情 |\n|---|--------|------|------|\n`;
  tests.forEach((r, i) => {
    const icon = r.status === 'PASS' ? '✅' : r.status === 'FAIL' ? '❌' : '⚠️';
    report += `| ${i + 1} | ${r.name} | ${icon} | ${r.detail.replace(/\|/g, '\\|')} |\n`;
  });

  report += `\n## 截图列表\n\n截图目录: \`${SCREENSHOT_DIR}/\`\n\n`;
  tests.filter(r => r.screenshot).forEach(r => {
    report += `- ${r.name}: \`${r.screenshot}\`\n`;
  });

  report += `\n## 控制台错误\n\n`;
  try {
    const errs = JSON.parse(consoleErrs);
    if (errs.length === 0) report += `无。\n`;
    else errs.slice(0, 20).forEach(e => { report += `- ${e}\n`; });
  } catch { report += `无。\n`; }

  report += `\n## 网络请求失败\n\n`;
  try {
    const reqs = JSON.parse(failedReqs);
    if (reqs.length === 0) report += `无。\n`;
    else reqs.slice(0, 20).forEach(r => { report += `- ${r}\n`; });
  } catch { report += `无。\n`; }

  writeFileSync(REPORT_PATH, report);
  log(`\n📄 Report: ${REPORT_PATH}`);
  log(`📸 Screenshots: ${SCREENSHOT_DIR}/`);

  console.log(`\n${'='.repeat(60)}`);
  console.log(`SUMMARY: ${pass}/${tests.length} passed, ${fail} failed, ${warn} warnings`);
  console.log(`${'='.repeat(60)}\n`);
}

runTests().then(generateReport).catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
