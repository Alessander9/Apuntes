export default async function handler(req, res) {
  try {
    const { path = 'gifs/trending', ...restQuery } = req.query
    const apiKey = process.env.GIPHY_API_KEY || process.env.VITE_GIPHY_API_KEY

    if (!apiKey) {
      return res.status(500).json({ error: 'GIPHY_API_KEY no está configurada en el servidor' })
    }

    const searchParams = new URLSearchParams()
    Object.entries(restQuery).forEach(([k, v]) => {
      if (v !== undefined) {
        searchParams.set(k, Array.isArray(v) ? v[0] : String(v))
      }
    })
    searchParams.set('api_key', apiKey)

    const targetUrl = `https://api.giphy.com/v1/${path}?${searchParams.toString()}`
    const response = await fetch(targetUrl)
    const data = await response.json()

    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate')
    return res.status(response.status).json(data)
  } catch (error) {
    return res.status(500).json({ error: error.message || 'Error de proxy en servidor' })
  }
}
