import { RiskLevel } from '../store/financialStore';

export interface AnalysisResult {
  year: number;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  beginningAsset: number;
  endingAsset: number;
  riskLevel: RiskLevel;
}

export type { RiskLevel } from '../store/financialStore';