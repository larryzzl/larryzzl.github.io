import React from 'react'
import { Card, Statistic, Row, Col } from 'antd'
import { useFinancialStore } from '../store/financialStore'
import { calculateHealthScore, formatCurrency } from '../services/calculationEngine'

const FinancialDashboard: React.FC = () => {
  const { analysisResults } = useFinancialStore()
  
  const healthScore = calculateHealthScore(analysisResults)
  
  // 找出最低资产和对应年份
  const minAssetResult = analysisResults.length > 0
    ? analysisResults.reduce((min, current) => 
        current.endingAsset < min.endingAsset ? current : min
      )
    : null
  
  // 找出最大年度赤字和对应年份
  const deficitResults = analysisResults.filter(r => r.netCashFlow < 0);
  const maxDeficitResult = deficitResults.length > 0
    ? deficitResults.reduce((min, current) => 
        current.netCashFlow < min.netCashFlow ? current : min
      )
    : null
  
  // 检查资产耗尽风险
  const hasAssetExhaustionRisk = analysisResults.some(r => r.endingAsset < 0)
  
  const getRiskLevelIcon = () => {
    if (healthScore < 60) return '🟥'
    if (healthScore < 80) return '🟧'
    return '🟢'
  }
  
  const getRiskLevelText = () => {
    if (healthScore < 60) return '高风险'
    if (healthScore < 80) return '中等风险'
    return '安全'
  }
  
  return (
      <>
        <Card className="mb-6"
          title="财务健康评分"
          extra={
            <span className="text-2xl">{getRiskLevelIcon()}</span>
          }>
        <div className="text-center"
          style={{
            fontSize: '48px',
            fontWeight: 'bold',
            color: healthScore < 60 ? '#ff4d4f' : healthScore < 80 ? '#faad14' : '#52c41a'
          }}
        >
          {healthScore}
          <span className="text-xl ml-2 text-gray-500">/100</span>
        </div>
        <div className="text-center text-lg mt-2"
          style={{
            color: healthScore < 60 ? '#ff4d4f' : healthScore < 80 ? '#faad14' : '#52c41a'
          }}
        >
          风险等级：{getRiskLevelText()}
        </div>
      </Card>
      
      <Row gutter={16} className="mb-6">
        <Col span={8}>
          <Card>
            <Statistic
              title="最低资产"
              value={minAssetResult?.endingAsset || 0}
              precision={0}
              valueStyle={{ color: minAssetResult?.riskLevel === 'highRisk' ? '#ff4d4f' : '#1f1f1f' }}
              prefix="¥"
              suffix={` (${minAssetResult?.year || '--'}年)`}
            />
            </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="最大年度赤字"
              value={maxDeficitResult?.netCashFlow || 0}
              precision={0}
              valueStyle={{ color: '#ff4d4f' }}
              prefix="¥"
              suffix={` (${maxDeficitResult?.year || '--'}年)`}
            />
            </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic
              title="资产耗尽风险"
              value={hasAssetExhaustionRisk ? '⚠️ 有风险' : '✅ 无风险'}
              valueStyle={{ color: hasAssetExhaustionRisk ? '#ff4d4f' : '#52c41a' }}
              suffix="（预测期内）"
            />
            </Card>
        </Col>
      </Row>
      
      <Card title="关键指标详情"
        className="mb-6"
      >
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <span>最低资产：</span>
            <span className="font-semibold">
              {minAssetResult ? `${formatCurrency(minAssetResult.endingAsset)} (${minAssetResult.year}年)` : '暂无数据'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>最大年度赤字：</span>
            <span className="font-semibold text-red-600">
              {maxDeficitResult ? `${formatCurrency(maxDeficitResult.netCashFlow)} (${maxDeficitResult.year}年)` : '暂无数据'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>资产耗尽风险：</span>
            <span className="font-semibold"
              style={{ color: hasAssetExhaustionRisk ? '#ff4d4f' : '#52c41a' }}
          >
          {hasAssetExhaustionRisk ? '⚠️ 预测期内资产将耗尽' : '✅ 预测期内资产充足'}
        </span>
          </div>
          <div className="flex justify-between items-center">
            <span>风险年份数量：</span>
            <span className="font-semibold">
              {analysisResults.filter(r => r.riskLevel === 'highRisk' || r.riskLevel === 'warning').length} 年
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span>预测期末资产：</span>
            <span className="font-semibold">
              {analysisResults.length > 0 
                ? formatCurrency(analysisResults[analysisResults.length - 1].endingAsset)
                : '暂无数据'
              }
            </span>
          </div>
        </div>
      </Card>
    </>
  )
}

export default FinancialDashboard