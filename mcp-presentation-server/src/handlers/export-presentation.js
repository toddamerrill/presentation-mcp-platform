export async function exportPresentation(presentation, format) {
  if (format === 'pptx') {
    // Generate the PPTX file
    const buffer = await presentation.write('nodebuffer');
    return buffer;
  }
  
  // Future formats can be added here
  throw new Error(`Unsupported export format: ${format}`);
}
