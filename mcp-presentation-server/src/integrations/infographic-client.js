export async function requestInfographic(params) {
  const response = await fetch('http://mcp-infographic:8082/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.INTERNAL_API_KEY}`
    },
    body: JSON.stringify(params)
  });
  
  const result = await response.json();
  return result.imageUrl; // Returns URL to generated infographic
}
