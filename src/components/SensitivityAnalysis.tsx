import React, { useEffect, useState } from 'react'
import { Card, Radio, Empty, Statistic, Row, Col, Divider, Alert, Tooltip } from 'antd'
import { Line } from '@ant-design/plots'
import { useFinancialStore } from '../store/financialStore'
import { formatCurrency, getRiskLevelInfo } from '../services/calculationEngine'
import { compareSensitivityResults } from '../services/riskAnalysisService'

const SensitivityAnalysis: React.FC = () => {
  const { sensitivityResults } = useFinancialStore()
  const [selectedScenario, setSelectedScenario] = useState<'comparison' | 'conservative' | 'neutral' | 'optimistic'>('comparison')
  const [comparisonData, setComparisonData] = useState<{keyInsights?: string[], assetDifferences?: {minDifference: number, maxDifference: number, finalDifference: number}} | null>(null)

  // 计算情景对比数据
  useEffect(() => {
    if (sensitivityResults && sensitivityResults.conservative && sensitivityResults.neutral && sensitivityResults.optimistic) {
      const comparison = compareSensitivityResults(
        sensitivityResults.conservative,
        sensitivityResults.neutral,
        sensitivityResults.optimistic
      )
      setComparisonData(comparison)
    }
  }, [sensitivityResults])

  // 准备图表数据
  const prepareChartData = () => {
    if (!sensitivityResults || !sensitivityResults.neutral) {
      return []
    }

    const { conservative, neutral, optimistic } = sensitivityResults
    
    // 对比模式
    if (selectedScenario === 'comparison') {
      return neutral.map((year, index) => ({
        year: year.year,
        保守: conservative[index]?.endingAsset || 0,
        中性: year.endingAsset,
        乐观: optimistic[index]?.endingAsset || 0
      }))
    }
    
    // 单一情景模式
    const scenarioData = sensitivityResults[selectedScenario]
    return scenarioData.map(year => ({
      year: year.year,
      资产: year.endingAsset,
      净现金流: year.netCashFlow,
      总收入: year.totalIncome,
      总支出: year.totalExpense
    }))
  }

  // 图表配置
  const getChartConfig = () => {
    const chartData = prepareChartData()
    
    if (selectedScenario === 'comparison') {
      return {
        data: chartData,
        xField: 'year',
        yField: ['保守', '中性', '乐观'],
        seriesField: '',
        yAxis: {
          label: {
            formatter: (v: number) => {
              if (Math.abs(v) >= 10000) {
                return `${(v / 10000).toFixed(0)}万`
              }
              return v.toString()
            },
          },
        },
        legend: {
          position: 'top',
        },
        smooth: true,
        animation: true,
        color: ['#ff4d4f', '#1890ff', '#52c41a'],
        point: {
          size: 3,
          shape: 'diamond',
        },
        tooltip: {
          formatter: (datum: {year: number, dataType: string, value?: number} & Record<string, number>): string => {
            return `${datum.year}年: ${formatCurrency(datum[datum.dataType] || 0)}`
          }
        }
      }
    }
    
    return {
      data: chartData,
      xField: 'year',
      yField: '资产',
      yAxis: {
        label: {
          formatter: (v: number) => {
            if (Math.abs(v) >= 10000) {
              return `${(v / 10000).toFixed(0)}万`
            }
            return v.toString()
          },
        },
      },
      smooth: true,
      animation: true,
      color: ['#1890ff'],
      point: {
        size: 3,
        shape: 'diamond',
      },
      tooltip: {
        formatter: (datum: {year: number, asset: number}) => {
          const scenarioData = sensitivityResults?.[selectedScenario]
          const yearData = scenarioData?.find(y => y.year === datum.year)
          if (!yearData) return null
          
          return {
            name: datum.year + '年',
            items: [
              { name: '资产', value: formatCurrency(yearData.endingAsset) },
              { name: '净现金流', value: formatCurrency(yearData.netCashFlow) },
              { name: '总收入', value: formatCurrency(yearData.totalIncome) },
              { name: '总支出', value: formatCurrency(yearData.totalExpense) },
              { name: '风险等级', value: getRiskLevelInfo(yearData.riskLevel).label }
            ]
          }
        }
      }
    }
  }

  // 获取情景描述
  const getScenarioDescription = () => {
    switch (selectedScenario) {
      case 'comparison':
        return '三种情景对比：保守（收入-2%，支出+2%）、中性（原始数据）、乐观（收入+2%，支出-2%）'
      case 'conservative':
        return '保守情景：所有收入变化率-2%，支出变化率+2%'
      case 'neutral':
        return '中性情景：基于您输入的原始数据'
      case 'optimistic':
        return '乐观情景：所有收入变化率+2%，支出变化率-2%'
    }
  }

  // 获取关键指标
  const getKeyMetrics = () => {
    if (!sensitivityResults) return null
    
    const { conservative, neutral, optimistic } = sensitivityResults
    const lastYearConservative = conservative?.[conservative.length - 1]
    const lastYearNeutral = neutral?.[neutral.length - 1]
    const lastYearOptimistic = optimistic?.[optimistic.length - 1]
    
    if (!lastYearNeutral) return null
    
    return (
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={8}>
          <Statistic
            title="保守情景最终资产"
            value={lastYearConservative?.endingAsset || 0}
            valueStyle={{ color: lastYearConservative?.riskLevel === 'highRisk' ? '#ff4d4f' : '#52c41a' }}
            formatter={(value) => formatCurrency(Number(value))}
          />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Statistic
            title="中性情景最终资产"
            value={lastYearNeutral.endingAsset}
            valueStyle={{ color: lastYearNeutral.riskLevel === 'highRisk' ? '#ff4d4f' : '#52c41a' }}
            formatter={(value) => formatCurrency(Number(value))}
          />
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Statistic
            title="乐观情景最终资产"
            value={lastYearOptimistic?.endingAsset || 0}
            valueStyle={{ color: lastYearOptimistic?.riskLevel === 'highRisk' ? '#ff4d4f' : '#52c41a' }}
            formatter={(value) => formatCurrency(Number(value))}
          />
        </Col>
      </Row>
    )
  }

  if (!sensitivityResults) {
    return <Card title="敏感性分析" loading={true}></Card>
  }

  if (!sensitivityResults || !sensitivityResults.neutral || sensitivityResults.neutral.length === 0) {
    return (
      <Card title="敏感性分析">
        <Empty description="暂无数据，请先设置财务参数并进行分析" />
      </Card>
    )
  }

  return (
    <Card title="敏感性分析" extra={
      <Tooltip title={getScenarioDescription()}>
        <Radio.Group 
          value={selectedScenario} 
          onChange={e => setSelectedScenario(e.target.value)}
          buttonStyle="solid"
          size="small"
        >
          <Radio.Button value="comparison">情景对比</Radio.Button>
          <Radio.Button value="conservative">保守</Radio.Button>
          <Radio.Button value="neutral">中性</Radio.Button>
          <Radio.Button value="optimistic">乐观</Radio.Button>
        </Radio.Group>
      </Tooltip>
    }>
      {/* 关键指标 */}
      {getKeyMetrics()}
      <Divider />
      
      {/* 图表展示 */}
      <div style={{ height: 400, marginBottom: 20 }}>
        <Line {...getChartConfig()} />
      </div>
      
      {/* 风险洞察 */}
      {comparisonData?.keyInsights && comparisonData.keyInsights.length > 0 && (
        <>
          <Divider>关键洞察</Divider>
          {comparisonData.keyInsights.map((insight: string, index: number) => (
            <Alert 
              key={index} 
              message={insight} 
              type="info" 
              showIcon 
              style={{ marginBottom: 10 }}
            />
          ))}
        </>
      )}
      
      {/* 风险变化分析 */}
      {selectedScenario === 'comparison' && comparisonData && (
        <>
          <Divider>风险变化分析</Divider>
          <Row gutter={[16, 16]}>
            <Col span={24}>
              <Card title="资产差异分析">
                <p>最小差异: {formatCurrency((comparisonData.assetDifferences || { minDifference: 0 }).minDifference)}</p>
                <p>最大差异: {formatCurrency((comparisonData.assetDifferences || { maxDifference: 0 }).maxDifference)}</p>
                <p>最终差异: {formatCurrency((comparisonData.assetDifferences || { finalDifference: 0 }).finalDifference)}</p>
              </Card>
            </Col>
          </Row>
        </>
      )}
    </Card>
  )
}

export default SensitivityAnalysis