import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import { uploadToStorage } from '../../../shared/storage.js';

export class ChartGenerator {
  constructor() {
    this.chartJSNodeCanvas = new ChartJSNodeCanvas({ 
      width: 800, 
      height: 600,
      backgroundColour: 'white'
    });
  }
  
  async generate({ type, data, style }) {
    const configuration = {
      type: type,
      data: this.formatData(data, type),
      options: this.getStyleOptions(style)
    };
    
    const imageBuffer = await this.chartJSNodeCanvas.renderToBuffer(configuration);
    const url = await uploadToStorage(imageBuffer, 'chart');
    
    return { url, width: 800, height: 600 };
  }
  
  formatData(rawData, type) {
    // Convert raw data to Chart.js format
    if (rawData.headers && rawData.rows) {
      // Table data
      return {
        labels: rawData.headers.slice(1),
        datasets: rawData.rows.map((row, index) => ({
          label: row[0],
          data: row.slice(1).map(v => parseFloat(v) || 0),
          backgroundColor: this.getColor(index),
          borderColor: this.getColor(index),
          borderWidth: 2
        }))
      };
    }
    
    // Handle array of values for simple charts
    if (Array.isArray(rawData)) {
      return {
        labels: rawData.map((_, i) => `Item ${i + 1}`),
        datasets: [{
          data: rawData.map(item => 
            typeof item === 'object' ? item.value : item
          ),
          backgroundColor: rawData.map((_, i) => this.getColor(i))
        }]
      };
    }
    
    return { labels: [], datasets: [] };
  }
  
  getColor(index) {
    const colors = [
      '#4F46E5', // Indigo
      '#10B981', // Emerald
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#8B5CF6', // Violet
      '#3B82F6', // Blue
      '#EC4899', // Pink
      '#14B8A6'  // Teal
    ];
    return colors[index % colors.length];
  }
  
  getStyleOptions(style) {
    const styles = {
      modern: {
        responsive: false,
        plugins: {
          legend: { 
            position: 'bottom',
            labels: {
              padding: 20,
              font: {
                size: 14
              }
            }
          },
          title: { 
            display: true, 
            font: { 
              size: 18,
              weight: 'bold'
            },
            padding: {
              top: 10,
              bottom: 30
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      },
      corporate: {
        responsive: false,
        plugins: {
          legend: { 
            position: 'right',
            labels: {
              padding: 15,
              font: {
                size: 12,
                family: 'Arial'
              }
            }
          },
          title: { 
            display: true, 
            font: { 
              size: 16, 
              family: 'Arial',
              weight: 'bold'
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              display: true,
              color: '#e0e0e0'
            }
          }
        }
      }
    };
    return styles[style] || styles.modern;
  }
}
