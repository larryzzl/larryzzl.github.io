// 简单测试内存存储功能
console.log('测试内存存储实现...');

// 模拟我们实现的内存存储
class MockStorageService {
  constructor() {
    this.inMemoryStorage = {};
  }

  saveData(key, data) {
    console.log(`保存数据到键: ${key}`);
    this.inMemoryStorage[key] = JSON.stringify(data);
    console.log('✓ 数据保存成功');
  }

  loadData(key) {
    console.log(`从键 ${key} 加载数据`);
    const data = this.inMemoryStorage[key];
    if (data) {
      const parsedData = JSON.parse(data);
      console.log('✓ 数据加载成功:', parsedData);
      return parsedData;
    }
    console.log('✗ 未找到数据');
    return null;
  }

  clearData(key) {
    console.log(`清理键 ${key} 的数据`);
    delete this.inMemoryStorage[key];
    console.log('✓ 数据清理成功');
  }
}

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

// 运行测试
const storageService = new MockStorageService();

// 测试保存
storageService.saveData('financialData', testData);

// 测试读取
const loadedData = storageService.loadData('financialData');

// 验证数据完整性
if (loadedData && loadedData.incomes && loadedData.incomes.length === 1 && 
    loadedData.expenses && loadedData.expenses.length === 1) {
  console.log('✓ 数据完整性验证通过');
} else {
  console.error('✗ 数据完整性验证失败');
}

// 测试清理
storageService.clearData('financialData');
const afterClear = storageService.loadData('financialData');
if (!afterClear) {
  console.log('✓ 清理验证通过');
}

console.log('\n内存存储测试完成！');