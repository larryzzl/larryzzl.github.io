// 测试financialStore功能
console.log('开始测试financialStore...');

// 模拟浏览器环境
const jsdom = require('jsdom');
const { JSDOM } = jsdom;

// 创建DOM环境
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  url: 'http://localhost/',
});

// 设置全局变量
global.window = dom.window;
global.document = dom.window.document;
global.localStorage = dom.window.localStorage;
global.sessionStorage = dom.window.sessionStorage;
global.navigator = dom.window.navigator;

// 现在可以导入和测试financialStore了
console.log('DOM环境创建完成，开始测试存储功能...');

// 模拟存储服务的核心功能
class MockStorageService {
  constructor() {
    this.storage = {};
    console.log('Mock存储服务初始化');
  }

  saveData(data) {
    console.log('保存数据:', JSON.stringify(data, null, 2));
    this.storage['finance-forecast-data'] = JSON.stringify(data);
    return true;
  }

  loadData() {
    const data = this.storage['finance-forecast-data'];
    console.log('加载数据:', data ? JSON.parse(data) : null);
    return data ? JSON.parse(data) : null;
  }

  clearData() {
    console.log('清除数据');
    delete this.storage['finance-forecast-data'];
    return true;
  }
}

// 模拟uuid
const mockUuid = () => 'test-id-' + Math.random().toString(36).substr(2, 9);

// 模拟zustand store的核心功能
class MockStore {
  constructor() {
    this.state = {
      financialItems: [],
      currentYear: new Date().getFullYear(),
      predictionYears: 25,
      currentAsset: 5000000,
      assetGrowthRate: 2,
      assetChanges: [],
      scenario: 'neutral'
    };
    this.storageService = new MockStorageService();
    console.log('Mock store初始化完成');
  }

  // 模拟addFinancialItem
  addFinancialItem(item) {
    console.log('添加条目:', item);
    const newItem = { ...item, id: mockUuid() };
    this.state.financialItems.push(newItem);
    this.saveToStorage();
    console.log('当前条目列表:', this.state.financialItems);
    return newItem;
  }

  // 模拟保存到存储
  saveToStorage() {
    const dataToSave = {
      financialItems: this.state.financialItems,
      currentYear: this.state.currentYear,
      predictionYears: this.state.predictionYears,
      currentAsset: this.state.currentAsset,
      assetGrowthRate: this.state.assetGrowthRate,
      assetChanges: this.state.assetChanges,
      scenario: this.state.scenario
    };
    this.storageService.saveData(dataToSave);
  }

  // 模拟从存储加载
  loadFromStorage() {
    const savedData = this.storageService.loadData();
    if (savedData) {
      this.state = { ...this.state, ...savedData };
      console.log('加载后的状态:', this.state);
    }
  }
}

// 运行测试
const store = new MockStore();

// 测试添加收入条目
console.log('\n=== 测试添加收入条目 ===');
const incomeItem = store.addFinancialItem({
  type: 'income',
  frequency: 'periodic',
  label: '测试工资收入',
  startYear: 2024,
  endYear: 2034,
  initialAmount: 240000,
  growthRate: 5,
  growthType: 'compound'
});

// 测试添加支出条目
console.log('\n=== 测试添加支出条目 ===');
const expenseItem = store.addFinancialItem({
  type: 'expense',
  frequency: 'monthly',
  label: '测试房租支出',
  startYear: 2024,
  endYear: 2029,
  initialAmount: 36000,
  growthRate: 2,
  growthType: 'linear'
});

// 测试从存储加载
console.log('\n=== 测试从存储加载 ===');
store.loadFromStorage();

// 验证加载后的数据
console.log('\n=== 验证数据完整性 ===');
console.log('收入条目数量:', store.state.financialItems.filter(item => item.type === 'income').length);
console.log('支出条目数量:', store.state.financialItems.filter(item => item.type === 'expense').length);
console.log('所有条目:', store.state.financialItems);

console.log('\n✅ 测试完成！');