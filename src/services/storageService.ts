import { FinancialState } from '../store/financialStore'

const STORAGE_KEY = 'finance-forecast-data'
const AUTO_SAVE_DELAY = 3000 // 3秒后自动保存

class StorageService {
  private autoSaveTimer: NodeJS.Timeout | null = null
  private isStorageAvailable: boolean = true
  private inMemoryStorage: Record<string, any> = {} // 用于降级的内存存储

  constructor() {
    this.checkStorageAvailability()
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined'
  }
  
  // 检查localStorage是否可用
  private checkStorageAvailability(): void {
    try {
      if (!this.isBrowser()) {
        console.warn('当前环境不支持localStorage，将使用内存存储')
        this.isStorageAvailable = false
        return
      }
      const testKey = 'test-localstorage-availability'
      localStorage.setItem(testKey, testKey)
      localStorage.removeItem(testKey)
      this.isStorageAvailable = true
    } catch (e) {
      console.warn('localStorage不可用，将使用内存存储')
      this.isStorageAvailable = false
    }
  }

  // 保存数据到localStorage或内存存储
  saveData(data: Partial<FinancialState>): boolean {
    try {
      console.log('[StorageService] 保存数据，类型:', this.isStorageAvailable ? 'localStorage' : '内存存储')
      console.log('[StorageService] 要保存的条目数量:', data.financialItems?.length || 0)
      
      const currentData = this.loadData() || {}
      const mergedData = { ...currentData, ...data }
      
      if (this.isStorageAvailable && this.isBrowser()) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedData))
        console.log('[StorageService] 保存到localStorage成功')
      } else {
        // 降级到内存存储
        this.inMemoryStorage[STORAGE_KEY] = mergedData
        console.log('[StorageService] 保存到内存存储成功')
      }
      return true
    } catch (e) {
      console.error('保存数据失败:', e)
      return false
    }
  }

  // 从localStorage或内存存储加载数据
  loadData(): Partial<FinancialState> | null {
    try {
      console.log('[StorageService] 加载数据，类型:', this.isStorageAvailable ? 'localStorage' : '内存存储')
      
      let parsedData = null
      if (this.isStorageAvailable && this.isBrowser()) {
        const data = localStorage.getItem(STORAGE_KEY)
        console.log('[StorageService] 从localStorage加载，数据存在:', !!data)
        parsedData = data ? JSON.parse(data) : null
      } else {
        // 从内存存储读取 - 内存存储的数据已经是对象形式，不需要序列化和解析
        parsedData = this.inMemoryStorage[STORAGE_KEY] || null
        console.log('[StorageService] 从内存存储加载，数据存在:', !!parsedData)
      }
      
      console.log('[StorageService] 加载的条目数量:', parsedData?.financialItems?.length || 0)
      return parsedData
    } catch (e) {
      console.error('加载数据失败:', e)
      return null
    }
  }

  // 清除保存的数据
  clearData(): boolean {
    try {
      if (this.isStorageAvailable && this.isBrowser()) {
        localStorage.removeItem(STORAGE_KEY)
      }
      // 同时清除内存存储
      delete this.inMemoryStorage[STORAGE_KEY]
      return true
    } catch (e) {
      console.error('清除数据失败:', e)
      return false
    }
  }

  // 导出数据为JSON文件
  exportData(data: FinancialState): void {
    try {
      const jsonString = JSON.stringify(data, null, 2)
      const blob = new Blob([jsonString], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `finance-forecast-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('导出数据失败:', e)
      throw new Error('导出数据失败')
    }
  }

  // 导出分析结果为CSV文件
  exportToCSV(data: FinancialState): void {
    try {
      // 准备CSV头部
      const headers = ['年份', '总收入', '总支出', '资产余额', ...data.financialItems.map(item => item.label)]
      
      // 创建CSV内容
      let csvContent = headers.join(',') + '\n'
      
      // 获取所有年份的范围
      const analysisResults = data.analysisResults || []
      
      // 为每一年生成一行数据
      analysisResults.forEach(result => {
        // 获取当前年份的所有财务条目值
        const itemValues: number[] = []
        data.financialItems.forEach(item => {
          // 计算该条目在当前年份的值
          let amount = 0
          if (result.year >= item.startYear && (!item.endYear || result.year <= item.endYear)) {
            const yearsSinceStart = result.year - item.startYear
            if (item.growthType === 'compound') {
              // 复合增长
              amount = item.initialAmount * Math.pow(1 + item.growthRate / 100, yearsSinceStart)
            } else {
              // 线性增长
              amount = item.initialAmount * (1 + yearsSinceStart * item.growthRate / 100)
            }
            // 根据类型决定正负号
            if (item.type === 'expense') {
              amount = -amount
            }
          }
          itemValues.push(amount)
        })
        
        // 构建行数据
        const row = [
          result.year,
          result.totalIncome,
          result.totalExpense,
          result.endingAsset,
          ...itemValues
        ].join(',')
        
        csvContent += row + '\n'
      })
      
      // 创建Blob并下载
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `finance-data-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (e) {
      console.error('导出CSV失败:', e)
      throw new Error('导出CSV失败')
    }
  }

  // 导入数据
  importData(file: File): Promise<Partial<FinancialState>> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string
          const data = JSON.parse(content)
          resolve(data)
        } catch (e) {
          reject(new Error('解析文件失败，请确保上传的是有效的JSON文件'))
        }
      }
      
      reader.onerror = () => {
        reject(new Error('读取文件失败'))
      }
      
      reader.readAsText(file)
    })
  }

  // 设置自动保存
  scheduleAutoSave(callback: () => void): void {
    // 清除之前的定时器
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer)
    }
    
    // 设置新的定时器
    this.autoSaveTimer = setTimeout(() => {
      callback()
    }, AUTO_SAVE_DELAY)
  }

  // 取消自动保存
  cancelAutoSave(): void {
    if (this.autoSaveTimer) {
      clearTimeout(this.autoSaveTimer)
      this.autoSaveTimer = null
    }
  }
}

// 导出单例实例
export default new StorageService()