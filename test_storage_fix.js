// 测试存储服务功能
const { JSDOM } = require('jsdom');

// 创建一个包含localStorage的模拟DOM环境
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost/',
});

global.window = dom.window;
global.document = dom.window.document;
global.localStorage = dom.window.localStorage;
global.sessionStorage = dom.window.sessionStorage;

// 模拟浏览器环境
Object.defineProperty(global, 'isBrowser', {
  value: true,
  writable: false
});

// 测试数据
const testData = {
  incomes: [{
    id: 'test-income-1',
    name: '测试收入',
    amount: 10000,
    type: 'income',
    frequency: 'monthly',
    startYear: 2024
  }],
  expenses: [{
    id: 'test-expense-1',
    name: '测试支出',
    amount: 5000,
    type: 'expense',
    frequency: 'monthly',
    startYear: 2024
  }]
};

console.log('测试存储服务...');
console.log('localStorage 可用:', !!localStorage);

// 测试保存数据
try {
  localStorage.setItem('financialData', JSON.stringify(testData));
  console.log('✓ 数据保存成功');
  
  // 测试读取数据
  const savedData = JSON.parse(localStorage.getItem('financialData'));
  console.log('✓ 数据读取成功:', savedData);
  
  // 验证数据完整性
  if (savedData.incomes && savedData.incomes.length === 1 && savedData.expenses && savedData.expenses.length === 1) {
    console.log('✓ 数据完整性验证通过');
  } else {
    console.error('✗ 数据完整性验证失败');
  }
  
  // 清理测试数据
  localStorage.removeItem('financialData');
  console.log('✓ 测试数据清理成功');
  
} catch (error) {
  console.error('✗ 存储操作失败:', error.message);
}

console.log('\n存储服务测试完成！');