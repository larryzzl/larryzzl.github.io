import React from 'react'
import { Card, Tabs, Button, message } from 'antd'
import AnalysisParams from '../components/AnalysisParams'
import FinancialItems from '../components/FinancialItems'
import AssetConfig from '../components/AssetConfig'
import { useFinancialStore } from '../store/financialStore'
import { calculateFinancialResults, calculateSensitivityAnalysis } from '../services/calculationEngine'

const ConfigPanel: React.FC = () => {
  const { 
    financialItems, 
    currentAsset, 
    assetGrowthRate, 
    assetChanges, 
    currentYear, 
    predictionYears,
    setAnalysisResults,
    setSensitivityResults
  } = useFinancialStore()
  
  const handleStartAnalysis = () => {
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
      
      // 计算敏感性分析结果
      const sensitivityResults = calculateSensitivityAnalysis(
        financialItems,
        currentAsset,
        assetGrowthRate,
        assetChanges,
        currentYear,
        predictionYears
      )
      
      // 更新状态
      setAnalysisResults(results)
      setSensitivityResults(sensitivityResults)
    } catch (error) {
      // 生产环境下使用友好的错误提示
      message.error(`分析计算出错: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  }
  
  const isAnalysisDisabled = financialItems.length === 0
  const items = [
    {
      key: '1',
      label: '分析参数',
      children: <AnalysisParams />,
    },
    {
      key: '2',
      label: '收入条目',
      children: <FinancialItems type="income" />,
    },
    {
      key: '3',
      label: '支出条目',
      children: <FinancialItems type="expense" />,
    },
    {
      key: '4',
      label: '资产配置',
      children: <AssetConfig />,
    },
  ]

  return (
    <Card title="财务配置" className="h-full"
      extra={
        <Button 
          type="primary" 
          size="large" 
          onClick={handleStartAnalysis}
          disabled={isAnalysisDisabled}
        >
          开始分析
        </Button>
      }
    >
      <Tabs defaultActiveKey="1" items={items} className="min-h-[600px]" />
    </Card>
  )
}

export default ConfigPanel