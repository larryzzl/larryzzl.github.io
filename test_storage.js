// 简单的localStorage测试脚本
console.log('测试localStorage功能...');

// 测试写入
const testKey = 'test-finance-forecast';
const testData = { test: '数据保存测试', timestamp: new Date().toISOString() };

try {
  localStorage.setItem(testKey, JSON.stringify(testData));
  console.log('✓ 成功写入localStorage');
  
  // 测试读取
  const readData = localStorage.getItem(testKey);
  if (readData) {
    console.log('✓ 成功读取localStorage');
    console.log('读取的数据:', JSON.parse(readData));
  } else {
    console.error('✗ 无法读取localStorage数据');
  }
  
  // 清理测试数据
  localStorage.removeItem(testKey);
  console.log('✓ 清理测试数据');
} catch (error) {
  console.error('✗ localStorage操作失败:', error.message);
  console.log('这可能是导致数据不保存的原因');
}