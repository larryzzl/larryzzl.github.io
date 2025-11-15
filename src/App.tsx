import { useEffect } from 'react'
import { Layout, message } from 'antd'
import HeaderBar from './components/HeaderBar'
import MainContent from './components/MainContent'
import { FinancialStoreProvider, useFinancialStore } from './store/financialStore'
import './index.css'

const { Header, Content } = Layout

// 内部应用组件，用于加载数据
const AppContent = () => {
  const loadFromStorage = useFinancialStore((state) => state.loadFromStorage)
  
  useEffect(() => {
    try {
      // 应用启动时加载存储的数据
      loadFromStorage()
      message.success('数据已加载')
    } catch (error) {
      console.error('加载数据失败:', error)
      message.error('加载数据失败，使用默认设置')
    }
  }, [loadFromStorage])
  
  return (
    <Layout className="min-h-screen">
      <Header className="fixed top-0 z-10 w-full px-6 py-0 h-16 bg-white shadow-sm">
        <HeaderBar />
      </Header>
      <Content className="pt-16 px-6 pb-6">
        <MainContent />
      </Content>
    </Layout>
  )
}

// 主应用组件
function App() {
  return (
    <FinancialStoreProvider>
      <AppContent />
    </FinancialStoreProvider>
  )
}

export default App