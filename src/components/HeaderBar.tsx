import React, { useRef } from 'react'
import { Typography, Button, message, Modal } from 'antd'
import { BarChartOutlined, ImportOutlined, ExportOutlined, DeleteOutlined } from '@ant-design/icons'
import { useFinancialStore } from '../store/financialStore'

const { Title } = Typography

const HeaderBar: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { exportToFile, importFromFile, resetAll, exportToCSV } = useFinancialStore()
  
  // 处理导出操作
  const handleExport = () => {
    try {
      exportToFile()
      message.success('配置已导出')
    } catch (error) {
      console.error('导出失败:', error)
      message.error('导出失败')
    }
  }
  
  // 处理CSV导出操作
  const handleExportCSV = () => {
    try {
      exportToCSV()
      message.success('数据已导出')
    } catch (error) {
      console.error('CSV导出失败:', error)
      message.error('CSV导出失败')
    }
  }
  
  // 处理导入操作
  const handleImport = async () => {
    try {
      const file = fileInputRef.current?.files?.[0]
      if (!file) {
        message.warning('请选择要导入的文件')
        return
      }
      
      await importFromFile(file)
      message.success('配置已导入')
      
      // 清空文件输入，以便可以重复选择同一文件
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    } catch (error) {
      console.error('导入失败:', error)
      message.error('导入失败：文件格式不正确或内容损坏')
    }
  }
  
  // 打开文件选择对话框
  const openFileDialog = () => {
    fileInputRef.current?.click()
  }
  
  // 确认重置操作
  const confirmReset = () => {
    Modal.confirm({
      title: '确认重置',
      content: '此操作将清除所有配置和数据，是否继续？',
      okText: '确认',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        resetAll()
        message.success('已重置所有数据')
      }
    })
  }
  
  return (
    <div className="flex items-center justify-between h-full">
      <div className="flex items-center gap-2">
        <BarChartOutlined className="text-blue-600" style={{ fontSize: '24px' }} />
        <Title level={3} className="m-0 text-blue-800">财务预测与风险管理系统</Title>
      </div>
      <div className="flex-1"></div>
      <div className="flex gap-2">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleImport}
      />
      <Button icon={<ExportOutlined />} onClick={handleExportCSV}>
        导出数据
      </Button>
      <Button icon={<ImportOutlined />} onClick={openFileDialog}>
        导入配置
      </Button>
      <Button icon={<ExportOutlined />} onClick={handleExport}>
        导出配置
      </Button>
      <Button danger icon={<DeleteOutlined />} onClick={confirmReset}>
        重置
      </Button>
    </div>
    </div>
  )
}

export default HeaderBar