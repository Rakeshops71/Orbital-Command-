export async function fetchLatestEarthTexture(apiKey = import.meta.env.VITE_NASA_API_KEY || 'DEMO_KEY') {
  try {
    const res = await fetch(`https://api.nasa.gov/EPIC/api/natural?api_key=${apiKey}`)
    
    if (!res.ok) {
        console.warn(`NASA EPIC API returned status ${res.status}`);
        return null;
    }

    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
        const text = await res.text();
        console.warn(`NASA EPIC API returned non-JSON response: ${text.substring(0, 100)}...`);
        return null;
    }

    const data = await res.json()
    if (!Array.isArray(data) || !data.length) return null

    const latest = data[0]
    const [year, month, day] = latest.date.split(' ')[0].split('-')
    
    
    const imgUrl = `https://api.nasa.gov/EPIC/archive/natural/${year}/${month}/${day}/jpg/${latest.image}.jpg?api_key=${apiKey}`

    return { url: imgUrl, date: latest.date, caption: latest.caption }
  } catch (error) {
    console.error("NASA EPIC Fetch Error:", error);
    return null
  }
}
