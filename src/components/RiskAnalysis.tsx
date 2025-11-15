import React, { useMemo } from 'react'
import { Card, Alert, Tag, List, Statistic, Row, Col, Empty, Progress, Divider, Timeline } from 'antd'

import { useFinancialStore } from '../store/financialStore'
import { formatCurrency, getHealthRating, calculateHealthScore } from '../services/calculationEngine'
import { generateRiskRecommendations, findConsecutiveDeficitYears } from '../services/riskAnalysisService'

const RiskAnalysis: React.FC = () => {
  const { analysisResults } = useFinancialStore()

  // 生成风险分析结果
  const riskAnalysis = useMemo(() => {
    if (!analysisResults || analysisResults.length === 0) {
      return null
    }
    return generateRiskRecommendations(analysisResults)
  }, [analysisResults])

  // 找出连续赤字年份
  const consecutiveDeficits = useMemo(() => {
    if (!analysisResults || analysisResults.length === 0) {
      return []
    }
    return findConsecutiveDeficitYears(analysisResults)
  }, [analysisResults])

  // 动态计算健康评分
  const healthScore = useMemo(() => {
    if (!analysisResults || analysisResults.length === 0) {
      return 0;
    }
    return calculateHealthScore(analysisResults);
  }, [analysisResults]);

  // 获取健康评分信息
  const healthInfo = useMemo(() => {
    return getHealthRating(healthScore);
  }, [healthScore])



  // 风险统计
  const getRiskStats = () => {
    if (!analysisResults) {
      return { highRisk: 0, warning: 0, healthy: 0 }
    }
    
    const stats = {
      highRisk: analysisResults.filter(r => r.riskLevel === 'highRisk').length,
      warning: analysisResults.filter(r => r.riskLevel === 'warning').length,
      healthy: analysisResults.filter(r => r.riskLevel === 'healthy').length
    }
    
    return stats
  }

  const riskStats = getRiskStats()
  const totalYears = Object.values(riskStats).reduce((sum, count) => sum + count, 0)
  
  // 生成风险时间轴数据
  const timelineData = useMemo(() => {
    if (!analysisResults || analysisResults.length === 0) {
      return []
    }
    return analysisResults
      .filter(r => r.riskLevel !== 'healthy') // 只显示有风险的年份
      .map(r => ({
        year: r.year,
        riskInfo: { ...getHealthRating(r.riskLevel === 'highRisk' ? 0 : 50), icon: '' }, // 添加icon属性
          asset: r.endingAsset,
        expense: r.totalExpense,
        deficit: r.netCashFlow
      }))
  }, [analysisResults])

  if (!analysisResults || analysisResults.length === 0) {
    return (
      <Card title="风险分析">
        <Empty description="暂无数据，请先设置财务参数并进行分析" />
      </Card>
    )
  }

  return (
    <Card title="风险分析">
      {/* 健康评分 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} md={8}>
          <Card variant="outlined">
            <Statistic
              title="财务健康评分"
              value={healthScore}
              valueStyle={{ color: healthInfo.color }}
              suffix={
                <Tag color={healthInfo.color} style={{ fontSize: '14px', padding: '4px 8px' }}
                >
                  {healthInfo.grade} - {healthInfo.label}
                </Tag>
              }
            />
            <Progress
              percent={healthScore}
              strokeColor={healthInfo.color}
              showInfo={false}
              style={{ marginTop: 10 }}
            />
          </Card>
        </Col>
        <Col xs={24} md={16}>
          <Card variant="outlined" title="风险年份统计"
          >
            <Row gutter={[16, 16]}>
              <Col xs={8}>
                <Statistic
                  title="高风险年份"
                  value={riskStats.highRisk}
                  valueStyle={{ color: '#ff4d4f' }}
                  suffix={totalYears > 0 ? `/${totalYears}年` : '年'}
                />
              </Col>
              <Col xs={8}>
                <Statistic
                  title="预警年份"
                  value={riskStats.warning}
                  valueStyle={{ color: '#faad14' }}
                  suffix={totalYears > 0 ? `/${totalYears}年` : '年'}
                />
              </Col>
              <Col xs={8}>
                <Statistic
                  title="健康年份"
                  value={riskStats.healthy}
                  valueStyle={{ color: '#52c41a' }}
                  suffix={totalYears > 0 ? `/${totalYears}年` : '年'}
                />
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>

      <Divider />

      {/* 风险预警 */}
      {riskAnalysis?.severity !== 'low' && (
        <>
          <Alert
            message={riskAnalysis?.severity === 'high' ? '⚠️ 高风险预警' : '⚡ 风险预警'}
            description={
              <List
                size="small"
                dataSource={riskAnalysis?.recommendations || []}
                renderItem={(item) => (
                  <List.Item>{item}</List.Item>
                )}
              />
            }
            type={riskAnalysis?.severity === 'high' ? 'error' : 'warning'}
            showIcon
            style={{ marginBottom: 20 }}
          />
        </>
      )}

      {/* 风险时间轴 */}
      {timelineData.length > 0 && (
        <>
          <Card title="风险时间轴" style={{ marginBottom: 20 }}>
            <Timeline
              mode="alternate"
              items={timelineData.map(item => ({
                color: item.riskInfo.color,
                children: (
                  <div style={{ padding: '10px 0' }}>
                    <strong style={{ fontSize: '16px' }}>
                      {item.year}年 {item.riskInfo.label}
                    </strong>
                    <ul style={{ marginTop: 8, marginBottom: 0, paddingLeft: 20 }}>
                      <li>期末资产: {formatCurrency(item.asset)}</li>
                      <li>年度支出: {formatCurrency(item.expense)}</li>
                      <li>净现金流: 
                        <span style={{ color: item.deficit < 0 ? '#ff4d4f' : '#52c41a' }}>
                          {formatCurrency(item.deficit)}
                        </span>
                      </li>
                    </ul>
                  </div>
                )
              }))}
            />
          </Card>
        </>
      )}

      {/* 连续赤字提醒 */}
      {consecutiveDeficits.length > 0 && (
        <Card title="连续赤字预警" type="inner" style={{ marginBottom: 20 }}>
          {consecutiveDeficits.map((period, index) => (
            <Alert
              key={index}
              message={`${period.start}-${period.end}年期间将出现连续${period.count}年的现金流赤字`}
              description="建议提前规划资金来源，考虑增加收入或减少支出以避免资产快速消耗。"
              type="warning"
              showIcon
              style={{ marginBottom: 10 }}
            />
          ))}
        </Card>
      )}

      {/* 健康提示 */}
      {riskAnalysis?.severity === 'low' && (
        <Alert
          message="✅ 财务状况良好"
          description="您的财务规划健康稳定，没有发现明显的风险点。建议继续保持当前的财务习惯，并定期进行财务规划调整。"
          type="success"
          showIcon
        />
      )}
    </Card>
  )
}

export default RiskAnalysis