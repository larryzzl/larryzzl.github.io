import React, { useRef, useEffect } from 'react';
import ReactECharts from 'echarts-for-react';

interface SimpleChartProps {
  // 保留与原组件相同的接口
  analysisResults: any[];
}

const SimpleChart: React.FC<SimpleChartProps> = () => {
  const chartRef = useRef<any>(null);
  const chartKeyRef = useRef<number>(Date.now());
  
  // 强制图表定期刷新，确保tooltip配置生效
  useEffect(() => {
    chartKeyRef.current = Date.now();
    
    const interval = setInterval(() => {
      chartKeyRef.current = Date.now();
      console.log('[SimpleChart] 强制刷新图表，确保tooltip功能');
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  // 优化的图表配置，增强tooltip功能
  const getOption = () => {
    // 固定的mock数据
    const years = [2024, 2025, 2026, 2027, 2028];
    const values = [100, 200, 300, 400, 500];
    
    console.log('[SimpleChart] 图表配置生成，使用固定mock数据');
    
    return {
      tooltip: {
        // 优化的tooltip配置，确保hover正常显示
        trigger: 'axis',
        show: true,
        triggerOn: 'mousemove',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#333',
        textStyle: {
          color: '#fff'
        },
        formatter: function(params: any) {
          console.log('[SimpleChart Tooltip] 触发，参数:', params);
          if (!params || params.length === 0) return '无数据';
          
          let result = `<div style="font-weight:bold; margin-bottom:5px;">${params[0].axisValue}</div>`;
          params.forEach((item: any) => {
            const color = item.color || '#fff';
            result += `<div style="margin:2px 0;">
              <span style="display:inline-block; width:10px; height:10px; background:${color}; margin-right:5px;"></span>
              ${item.seriesName}: ${item.value || 0}
            </div>`;
          });
          return result;
        }
      },
      xAxis: {
        type: 'category',
        data: years,
        axisLine: {
          lineStyle: {
            color: '#666'
          }
        },
        axisLabel: {
          color: '#333'
        }
      },
      yAxis: {
        type: 'value',
        axisLine: {
          lineStyle: {
            color: '#666'
          }
        },
        axisLabel: {
          color: '#333'
        }
      },
      series: [
        {
          name: 'Simple Data',
          type: 'line',
          data: values,
          symbol: 'circle',
          symbolSize: 12, // 增大数据点便于hover
          lineStyle: {
            width: 3,
            color: '#1890ff'
          },
          itemStyle: {
            color: '#1890ff',
            opacity: 0.9
          },
          emphasis: {
            scale: 1.8,
            itemStyle: {
              shadowBlur: 15,
              shadowColor: 'rgba(24, 144, 255, 0.6)'
            }
          },
          silent: false // 确保可交互
        }
      ],
      grid: {
        left: '3%',
        right: '4%',
        bottom: '10%',
        top: '15%',
        containLabel: true
      }
    };
  };
  
  return (
    <div style={{ height: '400px', padding: '20px', border: '1px solid #eee', borderRadius: '8px', backgroundColor: '#fff' }}>
      <h3 className="text-lg font-medium mb-2">Simple Chart Test</h3>
      <ReactECharts
        key={chartKeyRef.current}
        ref={chartRef}
        option={getOption()}
        style={{ width: '100%', height: '100%' }}
        opts={{ renderer: 'canvas' }}

      />
      <div style={{ textAlign: 'center', marginTop: '10px', fontSize: '12px', color: '#666' }}>
        悬停在数据点上查看详细信息
      </div>
    </div>
  );
};

export default SimpleChart;