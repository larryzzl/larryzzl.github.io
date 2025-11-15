# 财务预测分析系统

一个基于React和TypeScript开发的财务预测分析系统，用于帮助用户进行财务规划、风险分析和趋势预测。

## 功能特性

- **财务配置**：支持设置分析参数、收入条目、支出条目和资产配置
- **财务健康度分析**：实时计算并展示财务健康评分
- **趋势分析**：直观展示多年财务趋势图表
- **风险预警**：识别潜在的财务风险年份
- **数据明细**：提供详细的年度财务数据表格
- **敏感性分析**：支持不同情景下（保守、中性、乐观）的财务预测

## 技术栈

- **前端框架**：React 18 + TypeScript
- **UI组件库**：Ant Design
- **状态管理**：自定义Store
- **图表库**：ECharts、Ant Design Charts
- **样式方案**：Tailwind CSS
- **构建工具**：Vite

## 安装部署

### 前置要求

- Node.js 16.x 或更高版本
- npm 8.x 或更高版本

### 安装步骤

1. 克隆项目代码
```bash
git clone [repository-url]
cd FinanceForecast
```

2. 安装依赖
```bash
npm install
```

3. 开发环境运行
```bash
npm run dev
```
访问 http://localhost:5173 查看应用

4. 构建生产版本
```bash
npm run build
```
构建产物将生成在 `dist` 目录中

5. 预览生产构建
```bash
npm run preview
```

## 项目结构

```
src/
├── components/     # React组件
├── services/       # 业务逻辑服务
├── store/          # 状态管理
├── types/          # TypeScript类型定义
├── App.tsx         # 应用入口组件
└── main.tsx        # 应用入口文件
```

## 配置文件说明

- **postcss.config.js**：PostCSS配置
- **tailwind.config.js**：Tailwind CSS配置
- **tsconfig.json**：TypeScript配置
- **vite.config.ts**：Vite构建配置

## 部署注意事项

1. 生产环境部署时，请确保:
   - 设置正确的环境变量
   - 配置适当的服务器缓存策略
   - 启用HTTPS以保护用户数据

2. 性能优化:
   - 生产构建已自动启用代码分割
   - 可以考虑使用CDN加速静态资源
   - 大型应用可配置懒加载路由

## 开发指南

### 添加新组件

1. 在 `src/components/` 目录下创建新组件文件
2. 遵循现有的组件命名和结构规范
3. 在需要使用的地方导入并使用

### 添加新功能

1. 先在 `src/types/` 中定义相关类型
2. 在 `src/services/` 中实现业务逻辑
3. 在组件中调用服务并渲染UI

## 贡献指南

欢迎提交Issue和Pull Request来改进这个项目。

## 许可证

MIT License