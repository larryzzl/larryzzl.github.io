import React, { useState } from 'react';
import { Table, Card, Typography, Row, Col, Collapse, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useFinancialStore } from '../store/financialStore';
import { formatCurrency, getRiskLevelInfo } from '../services/calculationEngine';

const { Text } = Typography;
const { Panel } = Collapse;

interface TableData {
  year: number;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  beginningAsset?: number;
  endingAsset: number;
  riskLevel: string;
  key?: string;
}

const DataTable: React.FC = () => {
  // 从store获取分析结果数据和财务项目
  const { analysisResults, financialItems } = useFinancialStore();
  
  // 展开行状态管理
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  
  // 处理展开/折叠事件
  const handleExpand = (expanded: boolean, record: TableData) => {
    console.log('展开状态变化:', expanded, '记录:', record);
    if (expanded) {
      // 确保使用字符串类型的key
      setExpandedRowKeys([record.year.toString()]);
    } else {
      // 移除指定行的展开状态
      setExpandedRowKeys(expandedRowKeys.filter(key => key !== record.year.toString()));
    }
  };

  // 获取指定年份的收入和支出项目
  const getYearItems = (type: 'income' | 'expense', year: number) => {
    if (!financialItems || !Array.isArray(financialItems)) return [];
    return financialItems.filter(item => 
      item.type === type && 
      item.startYear <= year && 
      (item.endYear === undefined || item.endYear >= year)
    )
  }
  
  // 计算项目在指定年份的金额
  const calculateItemAmount = (item: any, year: number) => {
    if (!item) return 0;
    const yearsPassed = Math.max(0, year - item.startYear);
    return item.initialAmount * Math.pow(1 + (item.growthRate || 0) / 100, yearsPassed);
  }
  
  // 展开行渲染函数
  const expandedRowRender = (record: TableData) => {
    console.log('渲染展开行:', record.year);
    
    // 获取风险等级信息
    const riskInfo = getRiskLevelInfo(record.riskLevel as any);
    
    // 获取当年的收入和支出项目
    const incomeItems = getYearItems('income', record.year);
    const expenseItems = getYearItems('expense', record.year);
    
    return (
      <div style={{ padding: '20px' }}>
        <Collapse defaultActiveKey={['1', '2', '3']}>
          <Panel header="财务概览" key="1">
            <div className="bg-gray-50 p-4 rounded-lg">
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="text-gray-500 text-sm mb-1">总收入</div>
                    <div className="text-green-600 font-bold text-lg">{formatCurrency(incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0))}</div>
                  </div>
                </Col>
                <Col span={8}>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="text-gray-500 text-sm mb-1">总支出</div>
                    <div className="text-red-600 font-bold text-lg">{formatCurrency(record.totalExpense)}</div>
                  </div>
                </Col>
                <Col span={8}>
                  <div className="bg-white p-3 rounded shadow-sm">
                    <div className="text-gray-500 text-sm mb-1">净现金流</div>
                    <div className={`font-bold text-lg ${incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0) - record.totalExpense >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {formatCurrency(incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0) - record.totalExpense)}
                    </div>
                  </div>
                </Col>
              </Row>
              
              <div className="mt-4 bg-white p-4 rounded shadow-sm">
                <div className="text-gray-500 text-sm mb-2">资产状况</div>
                <div className="mb-2 flex justify-between">
                  <span>年初资产</span>
                  <span className="font-medium">{formatCurrency(record.beginningAsset || 0)}</span>
                </div>
                <div className="mb-2 flex justify-between">
                  <span>年末资产</span>
                  <span className="font-medium">{formatCurrency(record.endingAsset)}</span>
                </div>
                
                <div className="mt-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium">财务健康度</span>
                    <Tag color={riskInfo.color}>{riskInfo.label}</Tag>
                  </div>
                </div>
              </div>
            </div>
          </Panel>
          
          <Panel header="收入明细" key="2">
            <div className="bg-white p-4 rounded-lg">
              {incomeItems.length > 0 ? (
                <div className="space-y-2">
                  {incomeItems.map((item, index) => {
                    const amount = calculateItemAmount(item, record.year);
                    return (
                      <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-green-600 font-bold">{formatCurrency(amount)}</span>
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between items-center font-bold">
                    <span>合计</span>
                    <span className="text-green-600">{formatCurrency(incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0))}</span>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 text-center py-4">当年无收入项目</div>
              )}
            </div>
          </Panel>
          
          <Panel header="支出明细" key="3">
            <div className="bg-white p-4 rounded-lg">
              {expenseItems.length > 0 ? (
                <div className="space-y-2">
                  {expenseItems.map((item, index) => {
                    const amount = calculateItemAmount(item, record.year);
                    return (
                      <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-red-600 font-bold">{formatCurrency(amount)}</span>
                      </div>
                    );
                  })}
                  <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between items-center font-bold">
                    <span>合计</span>
                    <span className="text-red-600">{formatCurrency(record.totalExpense)}</span>
                  </div>
                </div>
              ) : (
                <div className="text-gray-500 text-center py-4">当年无支出项目</div>
              )}
            </div>
          </Panel>
        </Collapse>
      </div>
    );
  };

  // 定义表格列
  const columns: ColumnsType<TableData> = [
    {
      title: '年份',
      dataIndex: 'year',
      key: 'year',
      width: 80,
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: '收入',
      dataIndex: 'totalIncome',
      key: 'totalIncome',
      width: 120,
      render: (_text, record) => {
        const incomeItems = getYearItems('income', record.year);
        const calculatedIncome = incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0);
        return (
          <Text type="success">
            {formatCurrency(calculatedIncome)}
          </Text>
        );
      },
    },
    {
      title: '支出',
      dataIndex: 'totalExpense',
      key: 'totalExpense',
      width: 120,
      render: (_text, record) => {
        const expenseItems = getYearItems('expense', record.year);
        const calculatedExpense = expenseItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0);
        return (
          <Text type="danger">
            {formatCurrency(calculatedExpense)}
          </Text>
        );
      },
    },
    {
      title: '结余',
      dataIndex: 'netCashFlow',
      key: 'netCashFlow',
      width: 120,
      render: (_text, record) => {
        const incomeItems = getYearItems('income', record.year);
        const calculatedIncome = incomeItems.reduce((sum, item) => sum + calculateItemAmount(item, record.year), 0);
        const calculatedNetCashFlow = calculatedIncome - record.totalExpense;
        return (
          <Text className={calculatedNetCashFlow >= 0 ? 'text-green-600' : 'text-red-600'}>
            {formatCurrency(calculatedNetCashFlow)}
          </Text>
        );
      },
    },
    {
      title: '年末资产',
      dataIndex: 'endingAsset',
      key: 'endingAsset',
      width: 150,
      render: (text) => (
        <Text>
          {formatCurrency(text)}
        </Text>
      ),
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 100,
      render: (text) => {
        const riskInfo = getRiskLevelInfo(text as any);
        return <Tag color={riskInfo.color}>{riskInfo.label}</Tag>;
      },
    },
  ];

  // 提供mock数据作为后备
  const mockData: TableData[] = [
    {
      year: 2024,
      totalIncome: 5000000,
      totalExpense: 4500000,
      netCashFlow: 500000,
      beginningAsset: 10000000,
      endingAsset: 10500000,
      riskLevel: 'healthy',
      key: '2024'
    },
    {
      year: 2025,
      totalIncome: 5200000,
      totalExpense: 4800000,
      netCashFlow: 400000,
      beginningAsset: 10500000,
      endingAsset: 10900000,
      riskLevel: 'healthy',
      key: '2025'
    },
    {
      year: 2026,
      totalIncome: 5300000,
      totalExpense: 5100000,
      netCashFlow: 200000,
      beginningAsset: 10900000,
      endingAsset: 11100000,
      riskLevel: 'warning',
      key: '2026'
    },
    {
      year: 2027,
      totalIncome: 5400000,
      totalExpense: 5300000,
      netCashFlow: 100000,
      beginningAsset: 11100000,
      endingAsset: 11200000,
      riskLevel: 'warning',
      key: '2027'
    },
    {
      year: 2028,
      totalIncome: 5500000,
      totalExpense: 5600000,
      netCashFlow: -100000,
      beginningAsset: 11200000,
      endingAsset: 11100000,
      riskLevel: 'danger',
      key: '2028'
    }
  ];

  // 使用实际数据或mock数据
  const displayData = (analysisResults && analysisResults.length > 0) ? analysisResults : mockData;

  return (
    <Card title="财务预测明细" className="mb-6">
      {/* 显示数据统计信息 */}
      <div style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#f0f0f0' }}>
        <h3>数据统计:</h3>
        <p>预测总年数: {displayData.length}</p>
        <p>数据范围: {displayData[0]?.year} - {displayData[displayData.length - 1]?.year}</p>
        {!analysisResults || analysisResults.length === 0 && (
          <p className="text-yellow-600">* 当前显示示例数据，请调整财务参数以查看实际预测结果</p>
        )}
      </div>
      
      <Table
        // 处理数据，确保每个记录都有key字段
        dataSource={displayData.map(item => ({
          ...item,
          key: item.year.toString()
        }))}
        columns={columns}
        pagination={false}
        rowKey="key"
        expandable={{
          expandedRowRender: expandedRowRender,
          onExpand: handleExpand,
          expandedRowKeys: expandedRowKeys,
          expandRowByClick: false
        }}
      />
    </Card>
  );
};

export default DataTable;