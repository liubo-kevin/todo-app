import { chromium } from 'playwright';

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
    const input = await page.locator('input[placeholder="添加新任务..."]');
    await input.fill('测试任务 1');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(500);
    const taskCount1 = await page.locator('.group').count();
    console.log(`  - 任务数量: ${taskCount1}`);
    results.push({ test: '添加任务', passed: taskCount1 === 1 });

    // 测试 3: 添加多个任务
    console.log('\n✓ 测试 3: 添加多个任务');
    await input.fill('测试任务 2');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    await input.fill('测试任务 3');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    const taskCount2 = await page.locator('.group').count();
    console.log(`  - 任务数量: ${taskCount2}`);
    results.push({ test: '添加多个任务', passed: taskCount2 === 3 });

    // 测试 4: 完成任务
    console.log('\n✓ 测试 4: 完成任务');
    const firstCheckbox = await page.locator('.group').first().locator('button').first();
    await firstCheckbox.click();
    await page.waitForTimeout(300);
    const completedText = await page.locator('.line-through').count();
    console.log(`  - 已完成任务数: ${completedText}`);
    results.push({ test: '完成任务', passed: completedText === 1 });

    // 测试 5: 筛选功能
    console.log('\n✓ 测试 5: 筛选功能 - 进行中');
    const activeFilter = await page.locator('button:has-text("进行中")');
    await activeFilter.click();
    await page.waitForTimeout(300);
    const activeCount = await page.locator('.group').count();
    console.log(`  - 进行中任务数: ${activeCount}`);
    results.push({ test: '筛选 - 进行中', passed: activeCount === 2 });

    console.log('\n✓ 测试 6: 筛选功能 - 已完成');
    const completedFilter = await page.locator('button:has-text("已完成")');
    await completedFilter.click();
    await page.waitForTimeout(300);
    const completedCount = await page.locator('.group').count();
    console.log(`  - 已完成任务数: ${completedCount}`);
    results.push({ test: '筛选 - 已完成', passed: completedCount === 1 });

    // 测试 7: 全部筛选
    console.log('\n✓ 测试 7: 筛选功能 - 全部');
    const allFilter = await page.locator('button:has-text("全部")');
    await allFilter.click();
    await page.waitForTimeout(300);
    const allCount = await page.locator('.group').count();
    console.log(`  - 总任务数: ${allCount}`);
    results.push({ test: '筛选 - 全部', passed: allCount === 3 });

    // 测试 8: 进度条
    console.log('\n✓ 测试 8: 进度条显示');
    const progressText = await page.locator('text=33%').count();
    console.log(`  - 进度显示: ${progressText > 0 ? '33%' : '未找到'}`);
    results.push({ test: '进度条', passed: progressText > 0 });

    // 测试 9: 删除任务
    console.log('\n✓ 测试 9: 删除任务');
    const deleteButton = await page.locator('.group').first().locator('button:has(svg)');
    await deleteButton.hover();
    await page.waitForTimeout(300);
    // 找到垃圾桶图标按钮
    const trashButton = await page.locator('.group').first().locator('button').last();
    await trashButton.click();
    await page.waitForTimeout(300);
    const afterDeleteCount = await page.locator('.group').count();
    console.log(`  - 删除后任务数: ${afterDeleteCount}`);
    results.push({ test: '删除任务', passed: afterDeleteCount === 2 });

    // 测试 10: 空状态
    console.log('\n✓ 测试 10: 空状态（删除所有任务）');
    // 清除所有任务
    const groups = await page.locator('.group').all();
    for (const group of groups) {
      const trashBtn = group.locator('button').last();
      await trashBtn.click();
      await page.waitForTimeout(300);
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
