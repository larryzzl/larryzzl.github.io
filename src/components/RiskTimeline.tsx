import React from 'react'
import { Card, Timeline, Tag, Empty } from 'antd'
import { useFinancialStore } from '../store/financialStore'
import { formatCurrency } from '../services/calculationEngine'

interface AnalysisResult {
  year: number
  riskLevel: 'highRisk' | 'warning' | 'healthy'
  endingAsset: number
  totalExpense: number
}

const RiskTimeline: React.FC = () => {
  const { analysisResults } = useFinancialStore()
  
  // 过滤出有风险的年份
  const riskYears = analysisResults
    .filter(r => r.riskLevel !== 'healthy')
    .sort((a, b) => a.year - b.year)
  
  const getRiskLevelTag = (riskLevel: string) => {
    switch (riskLevel) {
      case 'highRisk':
        return <Tag color="error">⚠️ 高风险</Tag>
      case 'warning':
        return <Tag color="warning">⚡ 预警</Tag>
      default:
        return <Tag color="success">✅ 健康</Tag>
    }
  }
  
  const getRiskDescription = (result: AnalysisResult) => {
    if (result.riskLevel === 'highRisk') {
      return `资产耗尽风险：资产余额为${formatCurrency(result.endingAsset)}，已资不抵债`
    } else if (result.riskLevel === 'warning') {
      const months = Math.floor((result.endingAsset / result.totalExpense) * 12)
      return `资产不足预警：资产余额为${formatCurrency(result.endingAsset)}，仅能覆盖约${months}个月的支出`
    }
    return ''
  }
  
  const getRiskRecommendation = (result: AnalysisResult) => {
    if (result.riskLevel === 'highRisk') {
      return [
        '🚨 紧急调整财务计划',
        '🔄 考虑增加收入来源',
        '📉 削减非必要支出',
        '💡 寻求专业财务顾问建议'
      ]
    } else if (result.riskLevel === 'warning') {
      return [
        '⚠️ 建议调整财务策略',
        '📈 考虑增加投资回报',
        '💰 控制支出增长速度',
        '📝 制定应急资金计划'
      ]
    }
    return []
  }
  
  return (
      <Card title="风险预警时间轴" className="mb-6">
        {riskYears.length > 0 ? (
          <Timeline mode="left"
            items={riskYears.map((result) => ({
              color: result.riskLevel === 'highRisk' ? '#ff4d4f' : '#faad14',
              children: (
                <>
                  <div className="mb-2">
                    <strong className="text-lg">{result.year}年{getRiskLevelTag(result.riskLevel)}</strong>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-md mb-3">
                    <div className="space-y-2">
                      <div>{getRiskDescription(result)}</div>
                      <div>收入：{formatCurrency(result.totalIncome)}</div>
                      <div>支出：{formatCurrency(result.totalExpense)}</div>
                      <div>净现金流：${formatCurrency(result.netCashFlow)}</div>
                      <div>期末资产：${formatCurrency(result.endingAsset)}</div>
                    </div>
                  </div>
                  <div className="border-l-4 pl-4"
                    style={{ borderColor: result.riskLevel === 'highRisk' ? '#ff4d4f' : '#faad14' }}
                  >
                    <div className="font-semibold mb-2">建议措施：</div>
                    <ul className="list-disc list-inside space-y-1 pl-2">
                      {getRiskRecommendation(result).map((rec, index) => (
                        <li key={index}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                </>
              )
            }))}
          />
        ) : (
          <Empty
            description="预测期内未发现财务风险"
            className="my-10"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        )}
      </Card>
  )
}

export default RiskTimeline