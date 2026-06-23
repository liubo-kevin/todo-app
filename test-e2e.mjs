import { chromium } from 'playwright';
import { expect } from 'playwright/test';

const BASE_URL = 'http://localhost:5173';

async function runTests() {
  console.log('🚀 启动 Todo 应用自动化测试...\n');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  const results = [];

  try {
    // 测试 1: 访问应用
    console.log('✓ 测试 1: 访问应用');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');
    const title = await page.title();
    console.log(`  - 页面标题: ${title}`);
    results.push({ test: '访问应用', passed: title === 'Cool Todo' });

    // 测试 2: 添加任务
    console.log('\n✓ 测试 2: 添加任务');
    const input = page.locator('input[placeholder="添加新任务..."]');
    await input.fill('测试任务 1');
    await page.keyboard.press('Enter');
    // 等待任务列表出现
    await expect(page.locator('text=测试任务 1')).toBeVisible({ timeout: 3000 });
    const taskCount1 = await page.locator('[role="checkbox"]').count();
    console.log(`  - 任务数量: ${taskCount1}`);
    results.push({ test: '添加任务', passed: taskCount1 === 1 });

    // 测试 3: 添加多个任务
    console.log('\n✓ 测试 3: 添加多个任务');
    await input.fill('测试任务 2');
    await page.keyboard.press('Enter');
    await expect(page.locator('text=测试任务 2')).toBeVisible({ timeout: 3000 });

    await input.fill('测试任务 3');
    await page.keyboard.press('Enter');
    await expect(page.locator('text=测试任务 3')).toBeVisible({ timeout: 3000 });

    const taskCount2 = await page.locator('[role="checkbox"]').count();
    console.log(`  - 任务数量: ${taskCount2}`);
    results.push({ test: '添加多个任务', passed: taskCount2 === 3 });

    // 测试 4: 完成任务
    console.log('\n✓ 测试 4: 完成任务');
    const firstCheckbox = page.locator('[role="checkbox"]').first();
    await firstCheckbox.click();
    await expect(page.locator('.line-through')).toHaveCount(1, { timeout: 3000 });
    const completedText = await page.locator('.line-through').count();
    console.log(`  - 已完成任务数: ${completedText}`);
    results.push({ test: '完成任务', passed: completedText === 1 });

    // 测试 5: 筛选功能
    console.log('\n✓ 测试 5: 筛选功能 - 进行中');
    const activeFilter = page.locator('button[aria-label="筛选: 进行中"]');
    await activeFilter.click();
    await expect(page.locator('[role="checkbox"]')).toHaveCount(2, { timeout: 3000 });
    const activeCount = await page.locator('[role="checkbox"]').count();
    console.log(`  - 进行中任务数: ${activeCount}`);
    results.push({ test: '筛选 - 进行中', passed: activeCount === 2 });

    console.log('\n✓ 测试 6: 筛选功能 - 已完成');
    const completedFilter = page.locator('button[aria-label="筛选: 已完成"]');
    await completedFilter.click();
    await expect(page.locator('[role="checkbox"]')).toHaveCount(1, { timeout: 3000 });
    const completedCount = await page.locator('[role="checkbox"]').count();
    console.log(`  - 已完成任务数: ${completedCount}`);
    results.push({ test: '筛选 - 已完成', passed: completedCount === 1 });

    // 测试 7: 全部筛选
    console.log('\n✓ 测试 7: 筛选功能 - 全部');
    const allFilter = page.locator('button[aria-label="筛选: 全部"]');
    await allFilter.click();
    await expect(page.locator('[role="checkbox"]')).toHaveCount(3, { timeout: 3000 });
    const allCount = await page.locator('[role="checkbox"]').count();
    console.log(`  - 总任务数: ${allCount}`);
    results.push({ test: '筛选 - 全部', passed: allCount === 3 });

    // 测试 8: 进度条
    console.log('\n✓ 测试 8: 进度条显示');
    await expect(page.locator('[role="progressbar"]')).toBeVisible({ timeout: 3000 });
    const progressText = await page.locator('text=33%').count();
    console.log(`  - 进度显示: ${progressText > 0 ? '33%' : '未找到'}`);
    results.push({ test: '进度条', passed: progressText > 0 });

    // 测试 9: 删除任务（通过确认对话框）
    console.log('\n✓ 测试 9: 删除任务');
    // 先点击删除按钮
    const firstDeleteBtn = page.locator('[aria-label="删除任务"]').first();
    await firstDeleteBtn.click();
    // 等待确认按钮出现
    await expect(page.locator('button[aria-label="确认删除"]')).toBeVisible({ timeout: 3000 });
    // 确认删除
    await page.locator('button[aria-label="确认删除"]').click();
    // 等待任务数量减少
    await expect(page.locator('[role="checkbox"]')).toHaveCount(2, { timeout: 3000 });
    const afterDeleteCount = await page.locator('[role="checkbox"]').count();
    console.log(`  - 删除后任务数: ${afterDeleteCount}`);
    results.push({ test: '删除任务', passed: afterDeleteCount === 2 });

    // 测试 10: 撤销删除
    console.log('\n✓ 测试 10: 撤销删除');
    await expect(page.locator('text=撤销')).toBeVisible({ timeout: 3000 });
    await page.locator('text=撤销').click();
    await expect(page.locator('[role="checkbox"]')).toHaveCount(3, { timeout: 3000 });
    const afterUndoCount = await page.locator('[role="checkbox"]').count();
    console.log(`  - 撤销后任务数: ${afterUndoCount}`);
    results.push({ test: '撤销删除', passed: afterUndoCount === 3 });

    // 测试 11: 空状态（删除所有任务）
    console.log('\n✓ 测试 11: 空状态');
    const groups = await page.locator('[aria-label="删除任务"]').all();
    for (const group of groups) {
      await group.click();
      await page.locator('button[aria-label="确认删除"]').click();
      // 等待删除动画完成
      await expect(page.locator('text=撤销')).toBeVisible({ timeout: 3000 }).catch(() => {});
    }
    const emptyStateText = await page.locator('text=开始添加你的第一个任务吧').count();
    console.log(`  - 空状态提示: ${emptyStateText > 0 ? '显示' : '未显示'}`);
    results.push({ test: '空状态', passed: emptyStateText > 0 });

    // 截图
    await page.screenshot({ path: 'test-final.png', fullPage: true });
    console.log('\n📸 已保存截图: test-final.png');

  } catch (error) {
    console.error('\n❌ 测试出错:', error.message);
    await page.screenshot({ path: 'test-error.png', fullPage: true });
  } finally {
    await browser.close();
  }

  // 输出结果汇总
  console.log('\n' + '='.repeat(50));
  console.log('📊 测试结果汇总');
  console.log('='.repeat(50));
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  results.forEach(r => {
    console.log(`${r.passed ? '✅' : '❌'} ${r.test}`);
  });
  console.log('='.repeat(50));
  console.log(`总计: ${passed}/${total} 通过`);
  console.log('='.repeat(50));

  process.exit(passed === total ? 0 : 1);
}

runTests();
