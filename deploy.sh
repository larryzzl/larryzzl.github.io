#!/bin/bash

# 财务预测分析系统部署脚本
echo "开始部署财务预测分析系统..."

# 检查Node.js版本
node -v
npm -v

# 清理node_modules和构建产物
echo "清理项目环境..."
rm -rf node_modules
export NODE_ENV=production

# 安装依赖
echo "安装项目依赖..."
npm install --production

# 构建项目
echo "构建生产版本..."
npm run build

# 检查构建结果
if [ -d "dist" ] && [ "$(ls -A dist)" ]; then
  echo "✅ 构建成功！"
  echo "📁 构建产物位于: $(pwd)/dist"
  echo ""
  echo "部署建议："
  echo "1. 将dist目录复制到您的Web服务器根目录"
  echo "2. 配置Nginx或其他Web服务器指向dist目录"
  echo "3. 确保启用HTTPS以保护用户数据"
else
  echo "❌ 构建失败！请检查错误信息。"
  exit 1
fi

echo "部署流程完成！"