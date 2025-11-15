import React from 'react'
import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import storageService from '../services/storageService'

// 定义财务条目的类型
export type FinancialType = 'income' | 'expense'
export type FrequencyType = 'oneTime' | 'periodic'
export type GrowthType = 'compound' | 'linear'
export type RiskLevel = 'healthy' | 'warning' | 'highRisk'

export interface FinancialItem {
  id: string
  type: FinancialType
  frequency: FrequencyType
  label: string
  startYear: number
  endYear?: number
  initialAmount: number
  growthRate: number
  growthType: GrowthType
}

export interface AssetChange {
  id: string
  year: number
  amount: number
  label: string
}

export interface AnalysisResult {
  year: number
  totalIncome: number
  totalExpense: number
  netCashFlow: number
  beginningAsset: number
  endingAsset: number
  riskLevel: 'healthy' | 'warning' | 'highRisk'
}

export interface SensitivityResults {
  conservative: AnalysisResult[]
  neutral: AnalysisResult[]
  optimistic: AnalysisResult[]
}

export interface FinancialState {
  // 分析参数
  currentYear: number
  predictionYears: number
  
  // 财务条目
  financialItems: FinancialItem[]
  
  // 资产配置
  currentAsset: number
  assetGrowthRate: number
  assetChanges: AssetChange[]
  
  // 分析结果
  analysisResults: AnalysisResult[]
  sensitivityResults?: SensitivityResults
  
  // 情景分析
  scenario: 'conservative' | 'neutral' | 'optimistic'
  
  // Actions
  setCurrentYear: (year: number) => void
  setPredictionYears: (years: number) => void
  addFinancialItem: (item: Omit<FinancialItem, 'id'>) => void
  updateFinancialItem: (id: string, item: Partial<FinancialItem>) => void
  deleteFinancialItem: (id: string) => void
  setCurrentAsset: (asset: number) => void
  setAssetGrowthRate: (rate: number) => void
  addAssetChange: (change: Omit<AssetChange, 'id'>) => void
  updateAssetChange: (id: string, change: Partial<AssetChange>) => void
  deleteAssetChange: (id: string) => void
  setAnalysisResults: (results: AnalysisResult[]) => void
  setScenario: (scenario: 'conservative' | 'neutral' | 'optimistic') => void
  setSensitivityResults: (results: SensitivityResults) => void
  resetAll: () => void
  loadFromStorage: () => void
  exportToFile: () => void
  exportToCSV: () => void
  importFromFile: (file: File) => Promise<void>
}

// 创建store时，先尝试从localStorage加载数据
const loadInitialState = () => {
  const savedState = storageService.loadData()
  return {
    // 默认初始状态
    currentYear: new Date().getFullYear(),
    predictionYears: 25,
    financialItems: [],
    currentAsset: 5000000, // 默认500万
    assetGrowthRate: 2, // 默认2%
    assetChanges: [],
    analysisResults: [],
    scenario: 'neutral' as 'conservative' | 'neutral' | 'optimistic',
    sensitivityResults: undefined,
    
    // 如果有保存的数据，则覆盖默认值
    ...savedState
  }
}

export const useFinancialStore = create<FinancialState>()(
    devtools((set, get) => {
      // 自动保存函数
      const scheduleAutoSave = () => {
        const state = get()
        console.log('[FinancialStore] 准备保存数据，当前条目数量:', state.financialItems.length)
        // 准备要保存的数据（不包括分析结果）
        const dataToSave = {
          currentYear: state.currentYear,
          predictionYears: state.predictionYears,
          financialItems: state.financialItems,
          currentAsset: state.currentAsset,
          assetGrowthRate: state.assetGrowthRate,
          assetChanges: state.assetChanges,
          scenario: state.scenario
        }
        
        // 立即保存数据，不延迟
        const saveResult = storageService.saveData(dataToSave)
        console.log('[FinancialStore] 数据保存结果:', saveResult)
      }
      
      return {
        // 初始状态
        ...loadInitialState(),
        
        // Actions
        setCurrentYear: (year) => {
          set({ currentYear: year })
          scheduleAutoSave()
        },
        
        setPredictionYears: (years) => {
          set({ predictionYears: years })
          scheduleAutoSave()
        },
        
        addFinancialItem: (item) => {
          console.log('[FinancialStore] 添加新条目:', item)
          set((state) => ({
            financialItems: [...state.financialItems, { ...item, id: uuidv4() }]
          }))
          scheduleAutoSave()
        },
        
        updateFinancialItem: (id, updates) => {
          set((state) => ({
            financialItems: state.financialItems.map(item => 
              item.id === id ? { ...item, ...updates } : item
            )
          }))
          scheduleAutoSave()
        },
        
        deleteFinancialItem: (id) => {
          set((state) => ({
            financialItems: state.financialItems.filter(item => item.id !== id)
          }))
          scheduleAutoSave()
        },
        
        setCurrentAsset: (asset) => {
          set({ currentAsset: asset })
          scheduleAutoSave()
        },
        
        setAssetGrowthRate: (rate) => {
          set({ assetGrowthRate: rate })
          scheduleAutoSave()
        },
        
        addAssetChange: (change) => {
          set((state) => ({
            assetChanges: [...state.assetChanges, { ...change, id: uuidv4() }]
          }))
          scheduleAutoSave()
        },
        
        updateAssetChange: (id, updates) => {
          set((state) => ({
            assetChanges: state.assetChanges.map(change => 
              change.id === id ? { ...change, ...updates } : change
            )
          }))
          scheduleAutoSave()
        },
        
        deleteAssetChange: (id) => {
          set((state) => ({
            assetChanges: state.assetChanges.filter(change => change.id !== id)
          }))
          scheduleAutoSave()
        },
        
        setAnalysisResults: (results) => set({ analysisResults: results }),
        
        setScenario: (scenario) => {
          set({ scenario })
          scheduleAutoSave()
        },
        
        setSensitivityResults: (results) => set({ sensitivityResults: results }),
        
        resetAll: () => {
          set({
            financialItems: [],
            currentAsset: 5000000, // 默认500万
            assetGrowthRate: 2,
            assetChanges: [],
            analysisResults: [],
            sensitivityResults: undefined
          })
          // 重置后清除存储
          storageService.clearData()
        },
        
        loadFromStorage: () => {
          const savedState = storageService.loadData()
          if (savedState) {
            set(savedState)
          }
        },
        
        exportToFile: () => {
          const state = get()
          storageService.exportData(state)
        },
        
        // 导出数据为CSV
        exportToCSV: () => {
          const state = get()
          storageService.exportToCSV(state)
        },
        
        importFromFile: async (file: File) => {
          const importedData = await storageService.importData(file)
          set(importedData)
          // 导入后保存到localStorage
          storageService.saveData(importedData)
        }
      };
    })
);

// 创建Provider组件以便在需要时使用Context API
export const FinancialStoreProvider = ({ children }: { children: React.ReactNode }) => {
  return React.createElement('div', null, children);
};