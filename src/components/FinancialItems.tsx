import React, { useState } from 'react';
import { Card, List, Button, Modal, Form, Input, Select, InputNumber, message } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useFinancialStore, FinancialType, FinancialItem } from '../store/financialStore'
import { formatCurrency, calculateFinancialResults, calculateSensitivityAnalysis } from '../services/calculationEngine'

interface FinancialItemsProps {
  type: FinancialType
}

const { Option } = Select
const FinancialItems: React.FC<FinancialItemsProps> = ({ type }) => {
  const {
    financialItems,
    currentYear,
    predictionYears,
    currentAsset,
    assetGrowthRate,
    assetChanges,
    addFinancialItem,
    updateFinancialItem,
    deleteFinancialItem,
    setAnalysisResults,
    setSensitivityResults
  } = useFinancialStore()
  
  // 自动刷新分析结果的函数
  const refreshAnalysisResults = () => {
    console.log(`[FinancialItems] 开始自动刷新分析结果`)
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
      
      console.log(`[FinancialItems] 分析结果刷新完成，生成了 ${results.length} 年的数据`)
    } catch (error) {
      console.error(`[FinancialItems] 刷新分析结果时出错:`, error)
      message.error(`更新分析结果失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }

  const [isModalVisible, setIsModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<FinancialItem | null>(null)
  const [form] = Form.useForm()

  // 组件挂载时记录当前状态
  React.useEffect(() => {
    console.log(`[FinancialItems] 组件挂载，类型: ${type === 'income' ? '收入' : '支出'}`)
    console.log('[FinancialItems] 初始财务条目数据:', financialItems)
  }, [])
  
  // 监听财务条目变化
  React.useEffect(() => {
    console.log(`[FinancialItems] 财务条目变化，类型: ${type === 'income' ? '收入' : '支出'}`)
    console.log('[FinancialItems] 当前所有财务条目数量:', financialItems.length)
    const filteredCount = financialItems.filter(item => item.type === type).length
    console.log(`[FinancialItems] 过滤后${type === 'income' ? '收入' : '支出'}条目数量:`, filteredCount)
    // 打印所有条目的类型信息，帮助调试
    console.log('[FinancialItems] 所有条目的类型:', financialItems.map(item => ({ id: item.id, type: item.type, label: item.label })))
  }, [financialItems, type])

  const filteredItems = financialItems.filter(item => item.type === type)

  const showModal = (item?: FinancialItem) => {
    setEditingItem(item || null)
    if (item) {
      form.setFieldsValue(item)
    } else {
      form.resetFields()
      // 设置默认值，包含所有可能的属性以避免类型错误
      const defaultValue: { type: FinancialType; frequency: string; growthType: string; startYear: number; growthRate: number; endYear?: number } = {
    type,
    frequency: 'periodic',
    growthType: 'compound',
    startYear: currentYear + 1,
    growthRate: 0
  }
      // 只有周期性条目才设置endYear
      if (defaultValue.frequency === 'periodic') {
        defaultValue.endYear = currentYear + 11
      }
      form.setFieldsValue(defaultValue)
    }
    setIsModalVisible(true)
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      console.log(`[FinancialItems ${type}] 准备保存数据：`, values)
      
      // 确保类型正确设置
      const itemWithType = {
        ...values,
        type // 确保类型一致
      }
      
      if (editingItem) {
        console.log(`[FinancialItems ${type}] 更新条目 ${editingItem.id}`)
        console.log(`[FinancialItems ${type}] 更新内容:`, itemWithType)
        updateFinancialItem(editingItem.id, itemWithType)
      } else {
        console.log(`[FinancialItems ${type}] 添加新条目`, itemWithType)
        addFinancialItem(itemWithType)
      }
      
      setIsModalVisible(false)
      message.success(editingItem ? '更新成功' : '添加成功')
      
      // 保存成功后自动刷新分析结果
      setTimeout(() => {
        refreshAnalysisResults()
      }, 100) // 短暂延迟确保store已更新
    } catch (error) {
      console.error('表单验证失败:', error)
    }
  }

  const handleDelete = (id: string) => {
    console.log(`[FinancialItems ${type}] 删除条目ID:`, id)
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      onOk: () => {
        deleteFinancialItem(id)
        message.success('删除成功')
        
        // 删除成功后自动刷新分析结果
        setTimeout(() => {
          refreshAnalysisResults()
        }, 100) // 短暂延迟确保store已更新
      }
    })
  }

  const getIcon = (type: FinancialType) => {
    return type === 'income' ? '💰' : '💸'
  }

  return (
    <>
      <Button
        type="primary"
        icon={<PlusOutlined />}
        className="mb-4"
        onClick={() => showModal()}
      >
        添加{type === 'income' ? '收入' : '支出'}
      </Button>
      
      <List
        dataSource={filteredItems}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Button
                icon={<EditOutlined />}
                onClick={() => showModal(item)}
              />,
              <Button
                danger
                icon={<DeleteOutlined />}
                onClick={() => handleDelete(item.id)}
              />
            ]}
          >
            <Card className="w-full">
              <div className="flex justify-between items-start">
                <div className="text-lg font-semibold">
                  {getIcon(item.type)} {item.label}
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-600">
                类型：{item.type === 'income' ? '收入' : '支出'} | 
           周期：{item.frequency === 'oneTime' ? `${item.startYear}` : `${item.startYear}-${item.endYear}`}
              </div>
              <div className="mt-2 text-sm text-gray-600">
                初始：{formatCurrency(item.initialAmount)}/年 | 
           变化率：{item.growthRate > 0 ? '+' : ''}{item.growthRate}%
              </div>
            </Card>
          </List.Item>
        )}
      />
      
      <Modal
        title={editingItem ? '编辑条目' : '添加条目'}
        open={isModalVisible}
        onOk={handleSave}
        onCancel={() => setIsModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item
        name="label"
        label="标签名称"
        rules={[{ required: true, message: '请输入标签名称' }]}
      >
        <Input placeholder="请输入标签名称" />
      </Form.Item>

          <Form.Item
            name="frequency"
            label="性质"
            rules={[{ required: true }]}
          >
            <Select placeholder="选择性质">
              <Option value="oneTime">一次性</Option>
              <Option value="periodic">周期性</Option>
            </Select>
          </Form.Item>
          <Form.Item
            name="startYear"
            label="开始年份"
            rules={[{ required: true, message: '请输入开始年份' }]}
          >
            <InputNumber
              min={currentYear}
              max={currentYear + 50}
              style={{ width: '100%' }}
              placeholder="开始年份"
            />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.frequency !== currentValues.frequency}>
            {({ getFieldValue }) => {
              const frequency = getFieldValue('frequency');
              if (frequency === 'periodic') {
                return (
                  <Form.Item
                    name="endYear"
                    label="结束年份"
                    rules={[
                      { required: true, message: '请输入结束年份' },
                      ({ getFieldValue }) => ({
                        validator: (_, value) => {
                          if (value <= getFieldValue('startYear')) {
                            return Promise.reject(new Error('结束年份必须大于开始年份'))
                          }
                          return Promise.resolve()
                        }
                      })
                    ]}
                  >
                    <InputNumber
                      min={currentYear}
                      max={currentYear + 50}
                      style={{ width: '100%' }}
                      placeholder="结束年份"
                    />
                  </Form.Item>
                );
              }
              return null;
            }}
          </Form.Item>
          <Form.Item
            name="initialAmount"
            label="初始金额（万元）"
            rules={[{ required: true, message: '请输入初始金额' }]}
            getValueFromEvent={(e: number) => (e || 0) * 10000}
            getValueProps={(value: number) => ({ value: value / 10000 })}
          >
            <InputNumber
              min={0}
              max={9999999}
              style={{ width: '100%' }}
              placeholder="初始金额"
              precision={2}
            />
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.frequency !== currentValues.frequency}>
            {({ getFieldValue }) => {
              const frequency = getFieldValue('frequency');
              if (frequency === 'periodic') {
                return (
                  <Form.Item
                    name="growthRate"
                    label="年变化率（%）"
                    rules={[{ required: true, message: '请输入年变化率' }]}
                  >
                    <InputNumber
                      min={-50}
                      max={50}
                      step={0.1}
                      style={{ width: '100%' }}
                      placeholder="年变化率"
                    />
                  </Form.Item>
                );
              }
              return null;
            }}
          </Form.Item>
          <Form.Item noStyle shouldUpdate={(prevValues, currentValues) => prevValues.frequency !== currentValues.frequency}>
            {({ getFieldValue }) => {
              const frequency = getFieldValue('frequency');
              if (frequency === 'periodic') {
                return (
                  <Form.Item
                    name="growthType"
                    label="变化方式"
                    rules={[{ required: true }]}
                  >
                    <Select placeholder="选择变化方式">
                      <Option value="compound">复利增长</Option>
                      <Option value="linear">线性增长</Option>
                    </Select>
                  </Form.Item>
                );
              }
              return null;
            }}
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default FinancialItems