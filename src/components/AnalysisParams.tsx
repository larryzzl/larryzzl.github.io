import React, { useEffect } from 'react'
import { Card, Form, InputNumber, Slider } from 'antd'
import { useFinancialStore } from '../store/financialStore'
import { calculateFinancialResults, calculateSensitivityAnalysis } from '../services/calculationEngine'

const AnalysisParams: React.FC = () => {
  const {
    currentYear,
    predictionYears,
    setCurrentYear,
    setPredictionYears,
    financialItems,
    currentAsset,
    assetGrowthRate,
    assetChanges,
    setAnalysisResults,
    setSensitivityResults
  } = useFinancialStore()

  const handleStartAnalysis = () => {
    console.log('[AnalysisParams] 开始计算分析结果');
    console.log('[AnalysisParams] 当前年份:', currentYear);
    console.log('[AnalysisParams] 财务条目数量:', financialItems.length);
    console.log('[AnalysisParams] 支出条目详情:', financialItems.filter(item => item.type === 'expense'));
    console.log('[AnalysisParams] 当前资产:', currentAsset);
    console.log('[AnalysisParams] 预测年数:', predictionYears);
    
    // 直接计算并显示2026年的支出明细，用于排查计算问题
    console.log('======================================');
    console.log('开始计算2026年支出明细...');
    
    // 简单的手动计算2026年支出示例
    let manualTotalExpense2026 = 0;
    console.log('2026年支出条目明细:');
    
    financialItems.forEach((item) => {
      if (item.type === 'expense') {
        // 这里简化处理，实际应该根据不同的增长类型和参数计算
        const yearsFromStart = 2026 - (item.startYear || currentYear);
        let amount = item.initialAmount || 0;
        
        // 简单的增长率计算示例
        if (yearsFromStart > 0 && item.growthRate) {
          for (let i = 0; i < yearsFromStart; i++) {
            amount *= (1 + item.growthRate / 100);
          }
        }
        
        if (amount > 0) {
          console.log(`- ${item.label}: ${amount.toFixed(2)}元 (增长率: ${item.growthRate || 0}%, 开始年: ${item.startYear || currentYear})`);
          manualTotalExpense2026 += amount;
        }
      }
    });
    
    console.log(`手动计算2026年总支出: ${manualTotalExpense2026.toFixed(2)}元 (${(manualTotalExpense2026 / 10000).toFixed(2)}万元)`);
    console.log('======================================');
    
    try {
      // 计算分析结果
      const results = calculateFinancialResults(
        financialItems,
        currentAsset,
        assetGrowthRate,
        assetChanges,
        currentYear,
        predictionYears
      )
      
      console.log('[AnalysisParams] 分析结果计算完成，生成了', results.length, '年的数据');
      
      // 查找2026年的结果
      const year2026Result = results.find(r => r.year === 2026);
      if (year2026Result) {
        console.log('[AnalysisParams] 2026年结果 - 收入:', year2026Result.totalIncome, '支出:', year2026Result.totalExpense);
        console.log('[AnalysisParams] 2026年净现金流:', year2026Result.netCashFlow);
        console.log('[AnalysisParams] 2026年支出(万元):', year2026Result.totalExpense / 10000);
        console.log('[AnalysisParams] 差异: 手动计算(', manualTotalExpense2026.toFixed(2), ') vs 引擎计算(', year2026Result.totalExpense.toFixed(2), ')');
      } else {
        console.log('[AnalysisParams] 未找到2026年的分析结果');
      }
      
      // 计算敏感性分析结果
      const sensitivityResults = calculateSensitivityAnalysis(
        financialItems,
        currentAsset,
        assetGrowthRate,
        assetChanges,
        currentYear,
        predictionYears
      )
      
      console.log('[AnalysisParams] 敏感性分析完成，将更新状态');
      
      // 更新状态
      setAnalysisResults(results)
      setSensitivityResults(sensitivityResults)
      
      console.log('[AnalysisParams] 状态更新完成，图表应重新渲染');
    } catch (error) {
      console.error('[AnalysisParams] 分析计算出错:', error);
      alert(`分析计算出错: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }

  const isAnalysisDisabled = financialItems.length === 0

  // 添加直接调试函数

  


  // 滑块变动时自动更新测算结果（带防抖）
  useEffect(() => {
    // 只有当有财务条目时才执行自动计算
    if (!isAnalysisDisabled) {
      // 添加防抖处理，避免滑动过程中频繁计算
      const debounceTimer = setTimeout(() => {
        handleStartAnalysis();
      }, 300);
      
      return () => clearTimeout(debounceTimer);
    }
  }, [predictionYears, isAnalysisDisabled]);

  return (
    <Card title="分析参数设置" className="mb-6">
      <Form layout="vertical">
        <Form.Item label="当前年份">
          <InputNumber
            min={new Date().getFullYear()}
            max={new Date().getFullYear() + 10}
            style={{ width: '100%' }}
            value={currentYear}
            onChange={(value) => setCurrentYear(value || new Date().getFullYear())}
          />
        </Form.Item>
        <Form.Item label={
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>预测年数</span>
            <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{predictionYears} 年</span>
          </div>
        }>
          <Slider
            min={1}
            max={50}
            value={predictionYears}
            onChange={(value) => setPredictionYears(value)}
            marks={{
              1: '1年',
              10: '10年',
              20: '20年',
              30: '30年',
              40: '40年',
              50: '50年'
            }}
            tooltip={{ formatter: (value) => `${value}年` }}
          />
        </Form.Item>

      </Form>
    </Card>
  )
}

export default AnalysisParams