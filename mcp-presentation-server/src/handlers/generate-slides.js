import PptxGenJS from 'pptxgenjs';

export async function generateSlides({ parsed, title, template, infographics }) {
  const pptx = new PptxGenJS();
  
  // Set presentation properties
  pptx.author = 'AI Presentation Assistant';
  pptx.company = 'Generated via Claude MCP';
  pptx.title = title;
  
  // Apply template
  const templateConfig = loadTemplate(template);
  pptx.layout = templateConfig.layout;
  pptx.defineLayout(templateConfig.customLayout);
  
  // Title slide
  let slide = pptx.addSlide();
  slide.background = templateConfig.titleSlide.background;
  slide.addText(title, {
    x: 1,
    y: '40%',
    w: '80%',
    h: 1,
    fontSize: 44,
    color: templateConfig.titleSlide.titleColor,
    align: 'center'
  });
  
  // Content slides
  let infographicIndex = 0;
  for (const section of parsed.sections) {
    slide = pptx.addSlide();
    slide.background = templateConfig.contentSlide.background;
    
    // Section title
    slide.addText(section.title, {
      x: 0.5,
      y: 0.5,
      w: 9,
      h: 1,
      fontSize: 32,
      color: templateConfig.contentSlide.titleColor,
      bold: true
    });
    
    // Check if we have an infographic for this section
    if (section.hasData && infographics[infographicIndex]) {
      // Add infographic
      slide.addImage({
        path: infographics[infographicIndex],
        x: 1,
        y: 1.5,
        w: 8,
        h: 4.5
      });
      infographicIndex++;
    } else if (section.bullets.length > 0) {
      // Add bullet points
      const bullets = section.bullets.map(b => ({ text: b, options: { bullet: true } }));
      slide.addText(bullets, {
        x: 0.5,
        y: 2,
        w: 9,
        h: 4,
        fontSize: 18,
        color: templateConfig.contentSlide.textColor
      });
    }
  }
  
  return pptx;
}

function loadTemplate(templateName) {
  const templates = {
    modern: {
      layout: 'LAYOUT_16x9',
      customLayout: { name: 'CUSTOM', width: 10, height: 5.625 },
      titleSlide: {
        background: { color: '1E1E1E' },
        titleColor: 'FFFFFF'
      },
      contentSlide: {
        background: { color: 'FFFFFF' },
        titleColor: '1E1E1E',
        textColor: '333333'
      }
    },
    corporate: {
      layout: 'LAYOUT_16x9',
      customLayout: { name: 'CUSTOM', width: 10, height: 5.625 },
      titleSlide: {
        background: { color: '003366' },
        titleColor: 'FFFFFF'
      },
      contentSlide: {
        background: { color: 'F5F5F5' },
        titleColor: '003366',
        textColor: '333333'
      }
    }
  };
  
  return templates[templateName] || templates.modern;
}
