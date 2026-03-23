export async function fetchISS() {
  try {
    
    const [issRes] = await Promise.all([
      fetch('https://api.wheretheiss.at/v1/satellites/25544'),
      
    ])
    
    let iss = null
    try { iss = await issRes.json() } catch(e){}

    return { 
      stats: iss,
      
      crew: [
        { name: "Oleg Kononenko" }, { name: "Nikolai Chub" }, { name: "Tracy Dyson" }, 
        { name: "Matthew Dominick" }, { name: "Michael Barratt" }, { name: "Jeanette Epps" }, 
        { name: "Alexander Grebenkin" }, { name: "Barry Wilmore" }, { name: "Sunita Williams" }
      ] 
    }
  } catch (err) {
    console.error("WhereTheISSAts failed", err)
    return { stats: null, crew: [] }
  }
}
