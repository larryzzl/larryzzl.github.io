import React, { useState } from 'react'
import { Card, Tabs } from 'antd'
import { useFinancialStore } from '../store/financialStore';
import TrendChart from './TrendChart'
import DataTable from './DataTable'
import RiskTimeline from './RiskTimeline'
import RiskAnalysis from './RiskAnalysis'

// 使用RiskAnalysis组件作为财务健康度展示
const FinancialDashboard: React.FC = () => {
  return <RiskAnalysis />;
};

const ResultPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState('1')
  const {} = useFinancialStore()

  const items = [
    {
      key: '1',
      label: '财务健康度',
      children: <FinancialDashboard />,
    },
    {
      key: '2',
      label: '趋势分析',
      children: <TrendChart />,
    },
    {
        key: '3',
        label: '风险预警',
        children: <RiskTimeline />,
      },
    {
      key: '4',
      label: '数据明细',
      children: <DataTable />,
    },

  ]

  return (
    <Card title="财务分析结果" className="h-full">
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} className="min-h-[600px]" />
    </Card>
  )
}

export default ResultPanel