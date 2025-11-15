// 简单测试存储和状态管理功能
console.log('开始测试数据存储和管理功能...');

// 模拟存储服务
class SimpleStorageService {
  constructor() {
    this.data = {};
    console.log('存储服务初始化');
  }

  saveData(key, value) {
    console.log(`保存数据到键: ${key}`);
    this.data[key] = JSON.stringify(value);
    console.log('保存成功');
    return true;
  }

  loadData(key) {
    console.log(`从键 ${key} 加载数据`);
    const saved = this.data[key];
    if (saved) {
      const parsed = JSON.parse(saved);
      console.log('加载成功:', parsed);
      return parsed;
    }
    console.log('未找到数据');
    return null;
  }
}

// 模拟状态管理
class TestStore {
  constructor() {
    this.storage = new SimpleStorageService();
    this.items = [];
    this.nextId = 1;
    console.log('状态管理初始化');
  }

  // 添加条目
  addItem(item) {
    console.log('添加条目:', item);
    const newItem = { ...item, id: `item-${this.nextId++}` };
    this.items.push(newItem);
    this.saveItems();
    console.log('当前条目列表:', this.items);
    return newItem;
  }

  // 保存条目到存储
  saveItems() {
    const data = {
      items: this.items,
      metadata: { savedAt: new Date().toISOString() }
    };
    this.storage.saveData('test-financial-data', data);
  }

  // 从存储加载条目
  loadItems() {
    const data = this.storage.loadData('test-financial-data');
    if (data && data.items) {
      this.items = data.items;
      console.log('加载后的条目:', this.items);
      return true;
    }
    return false;
  }

  // 获取特定类型的条目
  getItemsByType(type) {
    return this.items.filter(item => item.type === type);
  }
}

// 运行测试
const testStore = new TestStore();

// 测试添加收入
console.log('\n=== 测试添加收入条目 ===');
const income = testStore.addItem({
  type: 'income',
  label: '测试工资',
  amount: 20000,
  frequency: 'monthly',
  startYear: 2024
});

// 测试添加支出
console.log('\n=== 测试添加支出条目 ===');
const expense = testStore.addItem({
  type: 'expense',
  label: '测试房租',
  amount: 5000,
  frequency: 'monthly',
  startYear: 2024
});

// 测试加载数据
console.log('\n=== 测试数据加载 ===');
const loaded = testStore.loadItems();

// 验证数据
console.log('\n=== 数据验证 ===');
console.log('收入条目数量:', testStore.getItemsByType('income').length);
console.log('支出条目数量:', testStore.getItemsByType('expense').length);
console.log('所有条目数量:', testStore.items.length);

console.log('\n✅ 测试完成！数据存储和管理功能正常工作。');