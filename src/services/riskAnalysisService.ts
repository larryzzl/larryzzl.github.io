import { AnalysisResult, RiskLevel } from '../types/financial'

/**
 * 风险分析服务
 * 提供风险识别、敏感性分析和风险评估功能
 */

// 识别单个年度的风险等级
export function identifyRiskLevel(endingAsset: number, totalExpense: number): RiskLevel {
  // 资产为负，高风险
  if (endingAsset < 0) {
    return 'highRisk'
  }
  
  // 资产不足2年支出，预警
  if (totalExpense > 0 && endingAsset < totalExpense * 2) {
    return 'warning'
  }
  
  // 其他情况为健康
  return 'healthy'
}

// 计算风险年份的详细信息
export function getRiskYearDetails(
  results: AnalysisResult[],
  year: number
): {
  year: number
  riskLevel: RiskLevel
  asset: number
  expense: number
  deficit: number
  assetCoverage: number
  warningMessage: string
} | null {
  const result = results.find(r => r.year === year)
  if (!result) return null
  
  const assetCoverage = result.totalExpense > 0 ? result.endingAsset / result.totalExpense : Infinity
  let warningMessage = ''
  
  switch (result.riskLevel) {
    case 'highRisk':
      warningMessage = `⚠️ ${year}年资产将耗尽，赤字为${result.netCashFlow}元，请紧急调整财务计划！`
      break
    case 'warning':
      warningMessage = `⚡ ${year}年资产仅能覆盖${assetCoverage.toFixed(1)}年支出，建议增加收入或减少支出。`
      break
    default:
      warningMessage = '财务状况良好，继续保持。'
  }
  
  return {
    year: result.year,
    riskLevel: result.riskLevel,
    asset: result.endingAsset,
    expense: result.totalExpense,
    deficit: result.netCashFlow,
    assetCoverage,
    warningMessage
  }
}

// 生成风险预警建议
export function generateRiskRecommendations(
  results: AnalysisResult[]
): {
  recommendations: string[]
  criticalYears: number[]
  severity: 'low' | 'medium' | 'high'
} {
  const recommendations: string[] = []
  const criticalYears: number[] = []
  
  // 找出所有风险年份
  const riskResults = results.filter(r => r.riskLevel === 'highRisk' || r.riskLevel === 'warning')
  
  if (riskResults.length === 0) {
    return {
      recommendations: ['您的财务状况健康，建议保持当前的财务规划。'],
      criticalYears: [],
      severity: 'low'
    }
  }
  
  // 分析风险特征
  const hasHighRisk = riskResults.some(r => r.riskLevel === 'highRisk')
  const earlyRisks = riskResults.filter(r => r.year <= results[0].year + 5)
  const consecutiveDeficits = findConsecutiveDeficitYears(results)
  
  // 生成针对性建议
  if (hasHighRisk) {
    criticalYears.push(...riskResults.filter(r => r.riskLevel === 'highRisk').map(r => r.year))
    recommendations.push(
      '您的财务规划在未来几年内存在资不抵债的风险，建议立即采取行动：',
      '1. 考虑增加收入来源或提高现有收入',
      '2. 评估并减少非必要支出',
      '3. 调整资产配置，提高投资回报率'
    )
  } else if (earlyRisks.length > 0) {
    criticalYears.push(...earlyRisks.map(r => r.year))
    recommendations.push(
      `您的财务状况将在近期（${earlyRisks.map(r => r.year).join(', ')}年）出现预警，建议：`,
      '1. 审查未来5年内的大额支出计划',
      '2. 建立应急基金，确保至少覆盖6个月支出',
      '3. 考虑适当增加收入以提高财务稳定性'
    )
  }
  
  // 连续赤字分析
  if (consecutiveDeficits.length > 0) {
    consecutiveDeficits.forEach(({ start, end, count }) => {
      recommendations.push(
        `在${start}-${end}年期间将出现连续${count}年的现金流赤字，建议提前规划资金来源。`
      )
    })
  }
  
  // 评估整体风险严重程度
  let severity: 'low' | 'medium' | 'high' = 'medium'
  if (hasHighRisk || criticalYears.length > 3) {
    severity = 'high'
  } else if (earlyRisks.length === 0 && riskResults.length < 3) {
    severity = 'medium'
  } else {
    severity = 'low'
  }
  
  return {
    recommendations,
    criticalYears,
    severity
  }
}

// 找出连续赤字年份
export function findConsecutiveDeficitYears(
  results: AnalysisResult[]
): Array<{ start: number; end: number; count: number }> {
  // 添加输入验证
  if (!results || !Array.isArray(results) || results.length === 0) {
    return [];
  }
  
  const consecutive: Array<{ start: number; end: number; count: number }> = []
  let currentStart: number | null = null
  let currentCount = 0
  
  // 排序结果确保按年份顺序处理
  const sortedResults = [...results].sort((a, b) => a.year - b.year);
  
  sortedResults.forEach((result, index) => {
    // 确保结果对象有效且有必要的字段
    if (!result || typeof result.netCashFlow !== 'number' || typeof result.year !== 'number') {
      return;
    }
    
    if (result.netCashFlow < 0) {
      if (currentStart === null) {
        currentStart = result.year
        currentCount = 1
      } else {
        // 检查是否连续
        if (result.year === sortedResults[index - 1].year + 1) {
          currentCount++
        } else {
          // 不连续，保存之前的连续区间
          if (currentCount >= 2) {
            consecutive.push({
              start: currentStart,
              end: sortedResults[index - 1].year,
              count: currentCount
            })
          }
          currentStart = result.year
          currentCount = 1
        }
      }
    } else if (currentStart !== null) {
      // 赤字结束，保存区间
      if (currentCount >= 2) {
        consecutive.push({
          start: currentStart,
          end: sortedResults[index - 1].year,
          count: currentCount
        })
      }
      currentStart = null
      currentCount = 0
    }
  })
  
  // 处理最后一个连续区间
  if (currentStart !== null && currentCount >= 2) {
    consecutive.push({
      start: currentStart,
      end: sortedResults[sortedResults.length - 1].year,
      count: currentCount
    })
  }
  
  // 过滤确保返回有效的连续赤字区间
  return consecutive.filter(interval => 
    interval.start && interval.end && interval.count >= 2 &&
    !isNaN(interval.start) && !isNaN(interval.end) && !isNaN(interval.count)
  );
}

// 敏感性分析结果比较
export function compareSensitivityResults(
  conservative: AnalysisResult[],
  neutral: AnalysisResult[],
  optimistic: AnalysisResult[]
): {
  assetDifferences: {
    minDifference: number
    maxDifference: number
    finalDifference: number
  }
  riskChanges: {
    conservative: RiskLevel[]
    optimistic: RiskLevel[]
  }
  keyInsights: string[]
} {
  const insights: string[] = []
  
  // 计算资产差异
  let minDifference = Infinity
  let maxDifference = -Infinity
  let finalDifference = 0
  
  for (let i = 0; i < neutral.length; i++) {
    const conservativeAsset = conservative[i]?.endingAsset || 0
    const neutralAsset = neutral[i]?.endingAsset || 0
    const optimisticAsset = optimistic[i]?.endingAsset || 0
    
    const min = Math.min(conservativeAsset, neutralAsset, optimisticAsset)
    const max = Math.max(conservativeAsset, neutralAsset, optimisticAsset)
    const difference = max - min
    
    minDifference = Math.min(minDifference, difference)
    maxDifference = Math.max(maxDifference, difference)
    
    if (i === neutral.length - 1) {
      finalDifference = optimisticAsset - conservativeAsset
    }
  }
  
  // 分析风险变化
  const riskChanges = {
    conservative: conservative.map(r => r.riskLevel),
    optimistic: optimistic.map(r => r.riskLevel)
  }
  
  // 生成关键洞察
  const conservativeRisks = conservative.filter(r => r.riskLevel !== 'healthy')
  const optimisticRisks = optimistic.filter(r => r.riskLevel !== 'healthy')
  
  if (conservativeRisks.length > neutral.filter(r => r.riskLevel !== 'healthy').length) {
    insights.push('在保守情景下，您的财务风险明显增加，建议增加收入来源以提高抗风险能力。')
  }
  
  if (optimisticRisks.length < neutral.filter(r => r.riskLevel !== 'healthy').length) {
    insights.push('在乐观情景下，您的财务状况显著改善，适当的收入增长可以有效降低财务风险。')
  }
  
  if (finalDifference > 0) {
    insights.push(`不同情景下，最终资产差异可达${finalDifference.toLocaleString()}元，表明您的财务未来有较大弹性空间。`)
  }
  
  // 检查资产趋势
  const conservativeTrend = getAssetTrend(conservative)
  const optimisticTrend = getAssetTrend(optimistic)
  
  if (conservativeTrend === 'declining' && optimisticTrend === 'growing') {
    insights.push('您的财务状况对外部因素变化较为敏感，建议建立更稳健的财务缓冲机制。')
  }
  
  return {
    assetDifferences: {
      minDifference,
      maxDifference,
      finalDifference
    },
    riskChanges,
    keyInsights: insights
  }
}

// 获取资产趋势
export function getAssetTrend(results: AnalysisResult[]): 'growing' | 'stable' | 'declining' {
  if (results.length < 3) return 'stable'
  
  const firstThird = results.slice(0, Math.floor(results.length / 3))
  const lastThird = results.slice(Math.floor(results.length * 2 / 3))
  
  const firstAvg = firstThird.reduce((sum, r) => sum + r.endingAsset, 0) / firstThird.length
  const lastAvg = lastThird.reduce((sum, r) => sum + r.endingAsset, 0) / lastThird.length
  
  const changePercent = ((lastAvg - firstAvg) / firstAvg) * 100
  
  if (changePercent > 5) return 'growing'
  if (changePercent < -5) return 'declining'
  return 'stable'
}

// 计算风险缓解措施的潜在影响
export function calculateRiskMitigationImpact(
  baseResults: AnalysisResult[]
): AnalysisResult[] {
  // 这里可以实现基于不同缓解措施的模拟计算
  // 返回模拟后的结果数组
  return baseResults // 简化实现，实际应该根据缓解措施重新计算
}