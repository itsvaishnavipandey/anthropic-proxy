export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).end();

  try {
    const { imageBase64, mimeType } = req.body;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: mimeType || "image/jpeg",
                  data: imageBase64
                }
              },
              {
                text: `You are a root phenotyping expert analyzing biological root imagery. Perform a detailed analysis including:
1. ROOT ARCHITECTURE: Overall structure, branching pattern, root system type
2. MORPHOLOGICAL TRAITS: Estimated root length, diameter variation, lateral root density
3. TOPOLOGY: Primary root count, branching order, root tip count (estimated)
4. SKELETONIZATION ANALYSIS: Main axis direction, tortuosity, branching angles
5. HEALTH INDICATORS: Color uniformity, signs of stress, damage or disease
6. PHENOTYPIC SUMMARY: Key traits and their agricultural/research significance

Provide precise, scientific observations.`
              }
            ]
          }]
        })
      }
    );

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "No analysis returned.";
    res.status(200).json({ result: text });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
