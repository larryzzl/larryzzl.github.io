import React, { useState } from 'react'
import { Card, Form, InputNumber, List, Button, Modal, Input, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useFinancialStore, AssetChange } from '../store/financialStore'
import { formatCurrency, calculateFinancialResults, calculateSensitivityAnalysis } from '../services/calculationEngine'

const AssetConfig: React.FC = () => {
  const {
    currentAsset,
    assetGrowthRate,
    assetChanges,
    currentYear,
    predictionYears,
    financialItems,
    setCurrentAsset,
    setAssetGrowthRate,
    addAssetChange,
    updateAssetChange,
    deleteAssetChange,
    setAnalysisResults,
    setSensitivityResults
  } = useFinancialStore()
  
  // 自动刷新分析结果的函数
  const refreshAnalysisResults = () => {
    console.log(`[AssetConfig] 开始自动刷新分析结果`)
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
      console.error(`[AssetConfig] 刷新分析结果时出错:`, error)
      message.error(`更新分析结果失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingChange, setEditingChange] = useState<AssetChange | null>(null)
  const [form] = Form.useForm()

  const showModal = (change?: AssetChange) => {
    setEditingChange(change || null)
    if (change) {
      form.setFieldsValue(change)
    } else {
      form.resetFields()
      form.setFieldsValue({
        year: currentYear + 1,
        amount: 0
      })
    }
    setIsModalVisible(true)
  }

  const handleSaveChange = async () => {
    try {
      const values = await form.validateFields()
      
      if (editingChange) {
        updateAssetChange(editingChange.id, values)
      } else {
        addAssetChange(values)
      }
      
      setIsModalVisible(false)
      message.success(editingChange ? '更新成功' : '添加成功')
      
      // 保存成功后自动刷新分析结果
      setTimeout(() => {
        refreshAnalysisResults()
      }, 100)
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleDeleteChange = (id: string) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条资产变化记录吗？',
      onOk: () => {
        deleteAssetChange(id)
        message.success('删除成功')
        
        // 删除成功后自动刷新分析结果
        setTimeout(() => {
          refreshAnalysisResults()
        }, 100)
      }
    })
  }

  const getAssetChangeIcon = (amount: number) => {
    return amount > 0 ? '📈' : amount < 0 ? '📉' : '➡️'
  }

  const getAssetChangeLabel = (amount: number) => {
    return amount > 0 ? '资产增加' : amount < 0 ? '资产减少' : '资产变动'
  }

  return (
    <>
      <Card title="当前资产配置"
        className="mb-6"
      >
        <Form layout="vertical"
          initialValues={{
            currentAsset,
            assetGrowthRate
          }}
        >
          <Form.Item
            label="当前资产（万元）"
          >
            <InputNumber
              min={0}
              max={9999999}
              style={{ width: '100%' }}
              value={currentAsset / 10000}
              onChange={(value) => {
                setCurrentAsset((value || 0) * 10000)
                // 自动刷新分析结果
                setTimeout(() => {
                  refreshAnalysisResults()
                }, 100)
              }}
              placeholder="当前总资产（万元）"
              precision={2}
            />
          </Form.Item>
          <Form.Item
            label="资产默认年变化率（%）"
          >
            <InputNumber
              min={-100}
              max={100}
              step={0.1}
              style={{ width: '100%' }}
              value={assetGrowthRate}
              onChange={(value) => {
                setAssetGrowthRate(value || 0)
                // 自动刷新分析结果
                setTimeout(() => {
                  refreshAnalysisResults()
                }, 100)
              }}
              placeholder="资产年变化率"
            />
          </Form.Item>
        </Form>
      </Card>
      
      <Card title="单次资产变化"
        className="mb-6"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => showModal()}
          >
            添加资产变化
          </Button>
          }
      >
        <List
          dataSource={assetChanges}
          renderItem={(change) => (
            <List.Item
              actions={[
                <Button
                  icon={<EditOutlined />}
                  onClick={() => showModal(change)}
                />,
                <Button
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDeleteChange(change.id)}
                />
              ]}
            >
              <Card className="w-full">
                <div className="flex justify-between items-start">
                  <div className="text-lg font-semibold">
                    {getAssetChangeIcon(change.amount)} {change.label}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`font-bold ${change.amount > 0 ? 'text-green-600' : change.amount < 0 ? 'text-red-600' : ''}`}>
                      {change.amount > 0 ? '+' : ''}{formatCurrency(change.amount)}
                    </div>
                  </div>
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  发生年份：{change.year} | 类型：{getAssetChangeLabel(change.amount)}
                </div>
              </Card>
            </List.Item>
          )}
          locale={{ emptyText: '暂无单次资产变化记录' }}
        />
      </Card>
      
      <Modal
        title={editingChange ? '编辑资产变化' : '添加资产变化'}
        open={isModalVisible}
        onOk={handleSaveChange}
        onCancel={() => setIsModalVisible(false)}
        width={500}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="label"
            label="标签"
            rules={[{ required: true, message: '请输入标签名称' }]}
          >
            <Input placeholder="如：继承、买房支出" />
          </Form.Item>
          <Form.Item
            name="year"
            label="发生年份"
            rules={[{ required: true, message: '请输入发生年份' }]}
          >
            <InputNumber
              min={currentYear}
              max={currentYear + 50}
              style={{ width: '100%' }}
              placeholder="发生年份"
            />
          </Form.Item>
          <Form.Item
            name="amount"
            label="变化金额（万元）"
            rules={[{ required: true, message: '请输入变化金额' }]}
            getValueFromEvent={(e: number) => (e || 0) * 10000}
            getValueProps={(value: number) => ({ value: value / 10000 })}
          >
            <InputNumber
              style={{ width: '100%' }}
              placeholder="正值表示入账，负值表示支出"
              precision={2}
            />
          </Form.Item>

        </Form>
      </Modal>
    </>
  )
}

export default AssetConfig