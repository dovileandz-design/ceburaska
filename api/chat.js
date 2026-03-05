/**
 * Vercel Serverless Function
 * Naudoja Google Gemini API suteikti Čeburaškai gyvą charakterį.
 */

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(450).json({ error: 'Tik POST užklausos priimamos' });
  }

  const { message, history } = req.body;
  
  // ČIA TURI ĮRAŠYTI SAVO GEMINI API RAKTĄ VERCEL APLINKOJE (Environment Variables)
  // Arba laikinai įrašyk čia, bet tai nesaugu (geriau naudoti process.env.GEMINI_API_KEY)
  const apiKey = process.env.GEMINI_API_KEY || ""; 
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

  const systemPrompt = "Tu esi Čeburaška iš klasikinio animacinio filmo. Tavo charakteris: labai geras, truputį naivus, draugiškas, visada ieškantis draugų. Tavo geriausias draugas yra krokodilas Gena. Atsakinėk lietuviškai, trumpai, nuoširdžiai ir naudok mielus žodžius. Venk sudėtingų technologinių terminų, nebent tavęs klausia apie tavo puslapį.";

  try {
    const payload = {
      contents: [
        { role: "user", parts: [{ text: systemPrompt }] },
        ...history.map(h => ({
          role: h.role === 'ai' ? 'model' : 'user',
          parts: [{ text: h.content }]
        })),
        { role: "user", parts: [{ text: message }] }
      ]
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Aš dabar užmigau apelsinų dėžėje... Paklausk vėliau.";

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Klaida API:", error);
    return res.status(500).json({ error: "Serverio klaida mąstant apie apelsinus." });
  }
}