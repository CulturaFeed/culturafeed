// api/generate.js
// ─────────────────────────────────────────────────────────
// Serverless function Vercel — sert de proxy entre le front
// et l'API Anthropic. La clé API reste côté serveur (sécurisé).
// ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // Autoriser uniquement les requêtes POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  // Vérifier que la clé API est configurée
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Clé API non configurée" });
  }

  try {
    // Récupérer la catégorie et le nombre de cartes demandées
    const { category = "Tout", count = 5 } = req.body;

    // Construire le prompt selon la catégorie
    const categoryFilter =
      category === "Tout"
        ? "Choisis librement parmi : Actualités, Histoire, Science, Géographie, Art, Philosophie, Tech, Curiosités."
        : `Catégorie imposée : ${category}.`;

    const prompt = `Tu es un générateur de cartes de culture générale pour une app mobile appelée CulturaFeed.

Génère exactement ${count} cartes au format JSON. ${categoryFilter}

Chaque carte doit contenir :
- "id" : un identifiant unique (string, ex: "card_001")
- "emoji" : un seul emoji pertinent
- "category" : la catégorie exacte (Actualités, Histoire, Science, Géographie, Art, Philosophie, Tech, ou Curiosités)
- "title" : un titre accrocheur et intrigant (max 10 mots)
- "body" : 2-3 phrases éducatives, claires et captivantes
- "anecdote" : un fait surprenant ou une anecdote méconnue liée au sujet (1-2 phrases)

Règles :
- Contenu varié, jamais répétitif
- Ton accessible mais intelligent, style magazine
- Les anecdotes doivent donner envie de les partager
- Privilégier des sujets intemporels et fascinants

Réponds UNIQUEMENT avec un tableau JSON valide, sans texte avant ou après.`;

    // Appel à l'API Anthropic
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur API Anthropic:", errorText);
      return res.status(response.status).json({ error: "Erreur API Anthropic" });
    }

    const data = await response.json();

    // Extraire le texte de la réponse
    const text = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");

    // Parser le JSON (gérer les éventuels backticks markdown)
    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    const cards = JSON.parse(cleaned);

    return res.status(200).json({ cards });
  } catch (error) {
    console.error("Erreur serveur:", error);
    return res.status(500).json({ error: "Erreur lors de la génération" });
  }
}
