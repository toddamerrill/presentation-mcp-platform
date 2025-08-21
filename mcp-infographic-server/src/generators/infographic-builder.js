import { createCanvas } from 'canvas';
import { uploadToStorage } from '../../../shared/storage.js';

export class InfographicBuilder {
  async generate({ type, content, style }) {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');
    
    // Set background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 800, 600);
    
    // Generate based on type
    switch (type) {
      case 'process':
        await this.drawProcessDiagram(ctx, content, style);
        break;
      case 'timeline':
        await this.drawTimeline(ctx, content, style);
        break;
      case 'comparison':
        await this.drawComparison(ctx, content, style);
        break;
      case 'statistics':
        await this.drawStatistics(ctx, content, style);
        break;
      default:
        await this.drawProcessDiagram(ctx, content, style);
    }
    
    // Convert to buffer and upload
    const buffer = canvas.toBuffer('image/png');
    const url = await uploadToStorage(buffer, 'infographic');
    
    return { url, width: 800, height: 600 };
  }
  
  async drawProcessDiagram(ctx, content, style) {
    const steps = content.slice(0, 5); // Max 5 steps
    const stepWidth = 700 / steps.length;
    const startX = 50;
    const y = 300;
    
    // Draw connecting line
    ctx.strokeStyle = this.getStyleColor(style, 'primary');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(startX + (steps.length - 1) * stepWidth, y);
    ctx.stroke();
    
    // Draw steps
    steps.forEach((step, index) => {
      const x = startX + index * stepWidth;
      
      // Draw circle
      ctx.fillStyle = this.getStyleColor(style, 'primary');
      ctx.beginPath();
      ctx.arc(x, y, 30, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw number
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(index + 1, x, y);
      
      // Draw text
      ctx.fillStyle = this.getStyleColor(style, 'text');
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      
      // Wrap text
      const words = step.split(' ');
      let line = '';
      let lineY = y + 50;
      
      words.forEach(word => {
        const testLine = line + word + ' ';
        const metrics = ctx.measureText(testLine);
        
        if (metrics.width > stepWidth - 20 && line !== '') {
          ctx.fillText(line.trim(), x, lineY);
          line = word + ' ';
          lineY += 20;
        } else {
          line = testLine;
        }
      });
      
      if (line !== '') {
        ctx.fillText(line.trim(), x, lineY);
      }
    });
  }
  
  async drawTimeline(ctx, content, style) {
    // Timeline implementation
    const events = content.slice(0, 6);
    const startY = 100;
    const endY = 500;
    const x = 400;
    
    // Draw vertical line
    ctx.strokeStyle = this.getStyleColor(style, 'primary');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
    ctx.stroke();
    
    // Draw events
    events.forEach((event, index) => {
      const y = startY + (index * (endY - startY) / (events.length - 1));
      
      // Draw marker
      ctx.fillStyle = this.getStyleColor(style, 'primary');
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw text
      ctx.fillStyle = this.getStyleColor(style, 'text');
      ctx.font = '14px Arial';
      ctx.textAlign = index % 2 === 0 ? 'right' : 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(event, x + (index % 2 === 0 ? -20 : 20), y);
    });
  }
  
  async drawComparison(ctx, content, style) {
    // Simple comparison layout
    const items = content.slice(0, 4);
    const boxWidth = 350;
    const boxHeight = 250;
    const gap = 50;
    
    items.forEach((item, index) => {
      const x = index % 2 === 0 ? 50 : 400;
      const y = index < 2 ? 50 : 300;
      
      // Draw box
      ctx.fillStyle = this.getStyleColor(style, 'background');
      ctx.fillRect(x, y, boxWidth, boxHeight);
      
      ctx.strokeStyle = this.getStyleColor(style, 'primary');
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, boxWidth, boxHeight);
      
      // Draw content
      ctx.fillStyle = this.getStyleColor(style, 'text');
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item, x + boxWidth / 2, y + boxHeight / 2);
    });
  }
  
  async drawStatistics(ctx, content, style) {
    // Statistics visualization
    const stats = content.slice(0, 4);
    const startX = 100;
    const width = 600;
    const itemWidth = width / stats.length;
    
    stats.forEach((stat, index) => {
      const x = startX + index * itemWidth;
      const value = parseInt(stat) || Math.floor(Math.random() * 100);
      
      // Draw big number
      ctx.fillStyle = this.getStyleColor(style, 'primary');
      ctx.font = 'bold 48px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${value}%`, x + itemWidth / 2, 250);
      
      // Draw label
      ctx.fillStyle = this.getStyleColor(style, 'text');
      ctx.font = '14px Arial';
      ctx.fillText(stat, x + itemWidth / 2, 320);
    });
  }
  
  getStyleColor(style, element) {
    const styles = {
      modern: {
        primary: '#4F46E5',
        text: '#1F2937',
        background: '#F3F4F6'
      },
      corporate: {
        primary: '#003366',
        text: '#333333',
        background: '#F5F5F5'
      },
      playful: {
        primary: '#EC4899',
        text: '#4B5563',
        background: '#FEF3C7'
      },
      minimal: {
        primary: '#000000',
        text: '#374151',
        background: '#FFFFFF'
      }
    };
    
    return styles[style]?.[element] || styles.modern[element];
  }
}
