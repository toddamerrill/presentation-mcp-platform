export async function parseClaudeContent(content) {
  const sections = [];
  const lines = content.split('\n');
  
  let currentSection = null;
  let inDataBlock = false;
  let dataLines = [];
  
  for (const line of lines) {
    // Detect headers
    if (line.match(/^#{1,3}\s+/)) {
      if (currentSection) {
        sections.push(currentSection);
      }
      currentSection = {
        title: line.replace(/^#+\s+/, ''),
        bullets: [],
        data: null,
        hasData: false
      };
    }
    // Detect data tables
    else if (line.includes('|') && line.trim().startsWith('|')) {
      inDataBlock = true;
      dataLines.push(line);
    }
    // Detect bullet points
    else if (line.match(/^[\*\-]\s+/)) {
      if (currentSection) {
        currentSection.bullets.push(line.replace(/^[\*\-]\s+/, ''));
      }
    }
    // End of data block
    else if (inDataBlock && line.trim() === '') {
      currentSection.hasData = true;
      currentSection.data = parseTableData(dataLines);
      dataLines = [];
      inDataBlock = false;
    }
  }
  
  if (currentSection) {
    sections.push(currentSection);
  }
  
  return { sections };
}

function parseTableData(lines) {
  const data = [];
  let headers = null;
  
  for (const line of lines) {
    // Skip separator lines
    if (line.match(/^\|[\s\-\|]+\|$/)) {
      continue;
    }
    
    const cells = line
      .split('|')
      .map(cell => cell.trim())
      .filter(cell => cell !== '');
    
    if (!headers) {
      headers = cells;
    } else {
      data.push(cells);
    }
  }
  
  return { headers, rows: data };
}
