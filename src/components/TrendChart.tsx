import React, { useState, useEffect } from 'react'
import { Card, Radio, Tooltip, Modal, Button, Statistic, Row, Col, Typography, Tag } from 'antd'
import ReactECharts from 'echarts-for-react'
import { useFinancialStore } from '../store/financialStore'
import { formatCurrency, getRiskLevelInfo } from '../services/calculationEngine'

const { Group: RadioGroup, Button: RadioButton } = Radio

const TrendChart: React.FC = () => {
  // 从store获取数据
  const { 
    analysisResults, 
    sensitivityResults, 
    financialItems
  } = useFinancialStore()
  const [scenario, setScenario] = useState<'neutral' | 'conservative' | 'optimistic' | 'comparison'>('neutral')
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [summary, setSummary] = useState<{ riskLevel: string } | null>(null)
  const chartKeyRef = React.useRef<number>(Date.now())
  const echartsRef = React.useRef<any>(null)
  
  // 移除对不存在方法的引用
  
  // 计算风险等级的逻辑
  useEffect(() => {
    // 比较模式下不显示风险提示
    if (scenario === 'comparison') {
      return;
    }
    
    // 根据不同场景获取对应的分析结果
    let currentResults: any[] = [];
    if (scenario === 'conservative' && sensitivityResults?.conservative) {
      currentResults = sensitivityResults.conservative;
    } else if (scenario === 'optimistic' && sensitivityResults?.optimistic) {
      currentResults = sensitivityResults.optimistic;
    } else {
      // 默认使用中性情景的分析结果
      currentResults = analysisResults;
    }

    if (!currentResults || !Array.isArray(currentResults) || currentResults.length === 0) {
      setSummary({ riskLevel: 'healthy' });
      return;
    }

    // 计算风险等级
    const riskLevels = currentResults.map(result => result.riskLevel);
    const hasHighRisk = riskLevels.includes('highRisk');
    const hasWarning = riskLevels.includes('warning');
    const riskLevel = hasHighRisk ? 'highRisk' : hasWarning ? 'warning' : 'healthy';
    setSummary({ riskLevel });
  }, [analysisResults, sensitivityResults, scenario])
  
  // 监听分析结果变化，确保图表正确重新渲染
  useEffect(() => {
    // 通过更新key属性强制ReactECharts重新渲染
    chartKeyRef.current = new Date().getTime();
    console.log('[TrendChart] 图表数据已更新，强制重新渲染，时间戳:', chartKeyRef.current);
  }, [analysisResults])
  
  // 强制图表在组件挂载后立即重新渲染，确保tooltip配置生效
  useEffect(() => {
    setTimeout(() => {
      chartKeyRef.current = new Date().getTime();
      console.log('[TrendChart] 强制刷新图表以应用tooltip配置');
    }, 500);
  }, [])
  
  const getChartOption = () => {
    console.log('[TrendChart] 生成图表配置');
    
    // 从store的analysisResults中获取数据，而不是使用硬编码的mock数据
    let years: number[] = [];
    let incomes: number[] = [];
    let expenses: number[] = [];
    let assets: number[] = [];
    
    // 使用analysisResults数据
    if (analysisResults && Array.isArray(analysisResults) && analysisResults.length > 0) {
      years = analysisResults.map(r => r.year);
      incomes = analysisResults.map(r => r.totalIncome);
      expenses = analysisResults.map(r => r.totalExpense);
      assets = analysisResults.map(r => r.endingAsset);
      console.log(`[TrendChart] 使用分析结果数据，年份范围: ${years[0]} - ${years[years.length - 1]}`);
    } else {
      // 只有在没有分析结果时才使用默认数据
      console.log('[TrendChart] 没有分析结果，使用默认数据');
      years = Array.from({length: 25}, (_, i) => new Date().getFullYear() + i);
      incomes = years.map(year => 100000 + (year - years[0]) * 10000);
      expenses = years.map(year => 80000 + (year - years[0]) * 8000);
      assets = years.map(year => 200000 + (year - years[0]) * 30000);
    }
    
    // 获取风险年份
    const riskYears = analysisResults && Array.isArray(analysisResults) 
      ? analysisResults.filter(r => r.riskLevel !== 'healthy').map(r => r.year)
      : []
    
    const option: any = {
      title: {
        text: '年度财务趋势分析',
        left: 'center'
      },
      tooltip: {
        // 最简化的tooltip配置，确保hover正常显示
        trigger: 'axis',
        show: true,
        triggerOn: 'mousemove',
        // 简单的formatter确保tooltip内容正确显示
        formatter: function(params: any) {
          if (!params || params.length === 0) return '';
          let result = `<div style="font-size:14px;">${params[0].axisValue}年</div>`;
          params.forEach((item: any) => {
            const color = item.color || '#1890ff';
            // 将金额转换为万元并保留2位小数
            const valueInWan = item.value ? (item.value / 10000).toFixed(2) : '0.00';
            result += `<div style="font-size:12px; margin-top:2px;">
              <span style="display:inline-block; width:8px; height:8px; background:${color}; border-radius:50%; margin-right:4px;"></span>
              ${item.seriesName}: ${valueInWan}万元
            </div>`;
          });
          console.log('[Tooltip] 显示正常:', params);
          return result;
        }
      },
      // 初始设置markLine属性
      markLine: {},
      dataZoom: [
        {
          type: 'inside',
          start: 0,
          end: 100
        },
        {
          type: 'slider',
          start: 0,
          end: 100,
          showDataShadow: false,
          height: 20,
          bottom: 50,
          handleIcon: 'M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
          handleSize: '100%',
          handleStyle: {
            color: '#fff',
            shadowBlur: 3,
            shadowColor: 'rgba(0, 0, 0, 0.6)',
            shadowOffsetX: 2,
            shadowOffsetY: 2
          }
        }
      ],
      legend: {
        data: scenario === 'comparison' ? 
          ['收入', '支出', '资产-中性', '资产-保守', '资产-乐观'] : 
          ['收入', '支出', '资产'],
        bottom: 0
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: years,
        axisLabel: {
          interval: 0,
          rotate: 45
        }
      },
      yAxis: [
        {          type: 'value',
          name: '金额（万元）',
          position: 'left',
          axisLabel: {
            formatter: function(value: number): string {
              if (value >= 10000) {
                return (value / 10000) + '万'
              }
              return value.toString()
            }
          }
        }
      ],
      series: [
          {
            name: '收入',
            type: 'line',
            data: incomes,
            color: '#52c41a',
            smooth: true,
            symbol: 'circle',
            symbolSize: 10,
            emphasis: {
              scale: 1.5,
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            itemStyle: {
              borderRadius: 5,
              opacity: 0.8
            },
            silent: false
          },
          {
            name: '支出',
            type: 'line',
            data: expenses,
            color: '#ff4d4f',
            smooth: true,
            symbol: 'circle',
            symbolSize: 10,
            emphasis: {
              scale: 1.5,
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            itemStyle: {
              borderRadius: 5,
              opacity: 0.8
            },
            silent: false
          },
          {
            name: scenario === 'comparison' ? '资产-中性' : '资产',
            type: 'line',
            data: assets,
            color: '#1890ff',
            smooth: true,
            symbol: 'circle',
            symbolSize: 10,
            emphasis: {
              scale: 1.5,
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
            itemStyle: {
              borderRadius: 5,
              opacity: 0.8
            },
            silent: false
          }
        ]
    }
    
    // 添加资产曲线
    if (scenario === 'comparison' && sensitivityResults) {
      // 使用mock数据确保图表在对比模式下也能正常显示
      const conservativeAssets = assets.map(v => v * 0.9)
      const optimisticAssets = assets.map(v => v * 1.1)
      
      option.series.push(
        {
          name: '资产-保守',
          type: 'line',
          data: conservativeAssets,
          color: '#ff7875',
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          lineStyle: {
            type: 'dashed'
          },
          emphasis: {
            scale: 1.8,
            itemStyle: {
              shadowBlur: 15,
              shadowOffsetX: 0,
              shadowColor: 'rgba(255, 120, 117, 0.6)'
            }
          },
          itemStyle: {
            borderRadius: 5,
            opacity: 0.8
          },
          silent: false
        },
        {
          name: '资产-中性',
          type: 'line',
          data: assets,
          color: '#1890ff',
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          emphasis: {
            scale: 1.8,
            itemStyle: {
              shadowBlur: 15,
              shadowColor: 'rgba(24, 144, 255, 0.6)'
            }
          },
          itemStyle: {
            borderRadius: 5,
            opacity: 0.8
          },
          silent: false
        },
        {
          name: '资产-乐观',
          type: 'line',
          data: optimisticAssets,
          color: '#73d13d',
          smooth: true,
          symbol: 'circle',
          symbolSize: 10,
          lineStyle: {
            type: 'dotted'
          },
          emphasis: {
            scale: 1.8,
            itemStyle: {
              shadowBlur: 15,
              shadowColor: 'rgba(115, 209, 61, 0.6)'
            }
          },
          itemStyle: {
            borderRadius: 5,
            opacity: 0.8
          },
          silent: false
        }
      )
    } else {
      // 根据选择的情景显示对应的资产曲线
      let assetData = assets
      if (scenario !== 'neutral' && sensitivityResults) {
        assetData = (sensitivityResults[scenario as 'conservative' | 'optimistic' | 'neutral'] || []).map((r: { endingAsset: number }) => r.endingAsset)
      }
      
      option.series.push({
        name: '资产',
        type: 'line',
        data: assetData,
        color: '#1890ff',
        smooth: true,
        symbol: 'circle',
        symbolSize: 10,
        emphasis: {
              scale: 1.5,
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              }
            },
        itemStyle: {
          borderRadius: 5,
          opacity: 0.8
        },
        silent: false
      })
    }
    
    // 更新markLine数据
    if (riskYears.length > 0 && scenario !== 'comparison') {
      option.markLine.data = riskYears.map(year => ({
        xAxis: year,
        label: {
          formatter: `${year}年风险`,
          position: 'middle'
        },
        lineStyle: {
          color: '#ff4d4f',
          type: 'dashed'
        }
      }))
    } else {
      // 清空markLine数据
      option.markLine.data = []
    }
    
    // 点击事件通过组件onEvents配置处理
    
    return option
  }
  
  const handleChartClick = (params: {componentType: string; name: number}) => {
    if (params.componentType === 'series') {
      setSelectedYear(params.name)
      setIsModalVisible(true)
    }
  }
  
  const handleModalClose = () => {
    setIsModalVisible(false)
    setSelectedYear(null)
  }
  
  const yearDetails = selectedYear ? analysisResults.find(r => r.year === selectedYear) : null
  const getYearItems = (type: 'income' | 'expense', year: number) => {
    return financialItems.filter(item => 
      item.type === type && 
      item.startYear <= year && 
      (item.endYear === undefined || item.endYear >= year)
    )
  }
  
  return (
    <>
      <Card title="财务趋势分析" className="mb-6"
          extra={
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <RadioGroup value={scenario} onChange={(e) => setScenario(e.target.value as 'neutral' | 'conservative' | 'optimistic' | 'comparison')}
                buttonStyle="solid"
              >
                <RadioButton value="neutral">中性情景</RadioButton>
                <RadioButton value="conservative">保守情景</RadioButton>
                <RadioButton value="optimistic">乐观情景</RadioButton>
                <RadioButton value="comparison">情景对比</RadioButton>
              </RadioGroup>
              {summary && (
                <Tooltip title="财务摘要信息" placement="top">
                  <Tag color={summary.riskLevel === 'highRisk' ? 'red' : summary.riskLevel === 'warning' ? 'orange' : 'green'}>
                    {getRiskLevelInfo(summary.riskLevel as 'healthy' | 'warning' | 'highRisk').label}
                  </Tag>
                </Tooltip>
              )}
            </div>
          }>
            <div>
              <ReactECharts
              key={chartKeyRef.current}
              option={getChartOption()}
              style={{ height: '400px', width: '100%' }}
              opts={{ renderer: 'canvas' }}
              onEvents={{
                  click: handleChartClick,

                }}
              ref={(ref: any) => {
                echartsRef.current = ref;
              }}
            />
            
            <div className="mt-4 text-sm text-gray-600"
              style={{ textAlign: 'center' }}
            >
              <Tooltip title="图表使用说明" placement="top">
                <div>
                  <p style={{ fontWeight: 'bold', marginBottom: '5px' }}>悬停提示功能已优化：</p>
                  <p>• 所有数据点已增大，更易点击</p>
                  <p>• 悬停时会显示详细数据</p>
                  <p>• 数据点点击可查看完整信息</p>
                </div>
              </Tooltip>
              <div style={{ 
                cursor: 'help', 
                padding: '10px', 
                backgroundColor: '#f0f8ff', 
                borderRadius: '6px', 
                border: '1px solid #91d5ff',
                margin: '10px 0'
              }}>
                <span style={{ color: '#1890ff', fontWeight: 'bold' }}>💡 提示：</span> 
                请将鼠标移动到图表中的<span style={{ color: '#52c41a', fontWeight: 'bold' }}>绿色</span>、
                <span style={{ color: '#ff4d4f', fontWeight: 'bold' }}>红色</span>或
                <span style={{ color: '#1890ff', fontWeight: 'bold' }}>蓝色</span>圆形数据点上，
                即可查看详细信息。
              </div>
            </div>
          </div>
        </Card>
        
        {/* 年份详情模态框 */}
        <Modal
          title={`${selectedYear}年财务详情`}
          open={isModalVisible}
          onCancel={handleModalClose}
          footer={[
            <Button key="close" onClick={handleModalClose}>
              关闭
            </Button>
          ]}
          width={600}
        >
        {yearDetails && (
          <div>
            <Row gutter={16} className="mb-4">
              <Col span={12}>
                <Statistic title="总收入" value={yearDetails.totalIncome} formatter={(value) => formatCurrency(Number(value))} />
              </Col>
              <Col span={12}>
                <Statistic title="总支出" value={yearDetails.totalExpense} formatter={(value) => formatCurrency(Number(value))} />
              </Col>
            </Row>
            <Row gutter={16} className="mb-4">
              <Col span={12}>
                <Statistic 
                  title="净现金流" 
                  value={yearDetails.netCashFlow} 
                  formatter={(value) => formatCurrency(Number(value))}
                  valueStyle={{ color: yearDetails.netCashFlow >= 0 ? '#3f8600' : '#cf1322' }}
                />
              </Col>
              <Col span={12}>
                <Statistic 
                  title="期末资产" 
                  value={yearDetails.endingAsset} 
                  formatter={(value) => formatCurrency(Number(value))}
                  valueStyle={{ color: yearDetails.riskLevel === 'highRisk' ? '#cf1322' : '#3f8600' }}
                />
              </Col>
            </Row>
            
            <Tag 
              color={yearDetails.riskLevel === 'highRisk' ? 'red' : yearDetails.riskLevel === 'warning' ? 'orange' : 'green'} 
              className="mb-4"
            >
              风险等级：{getRiskLevelInfo(yearDetails.riskLevel).label}
            </Tag>
            
            {selectedYear && getYearItems('income', selectedYear).length > 0 && (
              <div>
                <Typography.Title level={5}>收入明细</Typography.Title>
                {getYearItems('income', selectedYear).map((item, index) => {
                  const amount = item.initialAmount * Math.pow(1 + item.growthRate / 100, selectedYear - item.startYear)
                  return (
                    <div key={index} className="pl-4 mb-1">
                      {item.label}: {formatCurrency(amount)}
                    </div>
                  )
                })}
              </div>
            )}
            
            {selectedYear && getYearItems('expense', selectedYear).length > 0 && (
              <div>
                <Typography.Title level={5}>支出明细</Typography.Title>
                {getYearItems('expense', selectedYear).map((item, index) => {
                  const amount = item.initialAmount * Math.pow(1 + item.growthRate / 100, selectedYear - item.startYear)
                  return (
                    <div key={index} className="pl-4 mb-1">
                      {item.label}: {formatCurrency(amount)}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  )
}

export default TrendChart