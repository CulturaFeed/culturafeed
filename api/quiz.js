// api/quiz.js
// ─────────────────────────────────────────────────────────
// Serverless function Vercel — génère des questions de quiz
// via l'API Claude. Supporte différents types : culture gé,
// calcul mental, géo, sciences, etc.
// ─────────────────────────────────────────────────────────

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Clé API non configurée" });
  }

  try {
    const { category = "Tout", count = 5, difficulty = "moyen" } = req.body;

    // Catégories spécifiques au quiz (incluant le calcul mental)
    const categoryInstruction =
      category === "Tout"
        ? `Mélange les types de questions : calcul mental, culture générale, histoire, science, géographie, vocabulaire, logique, art, musique, tech, nature.
Assure-toi d'inclure au moins 1 question de calcul mental et 1 de logique dans chaque lot.`
        : category === "Calcul mental"
        ? `Uniquement des questions de calcul mental : additions, soustractions, multiplications, divisions, pourcentages, fractions, puissances, racines. Varie les opérations et les niveaux.`
        : category === "Logique"
        ? `Uniquement des questions de logique et raisonnement : suites de nombres, analogies, devinettes logiques, probabilités simples, puzzles.`
        : `Catégorie imposée : ${category}. Fais des questions variées dans ce domaine.`;

    const difficultyInstruction =
      difficulty === "facile"
        ? "Niveau facile : questions accessibles, calculs simples (additions, petites multiplications)."
        : difficulty === "difficile"
        ? "Niveau difficile : questions challengeantes, calculs complexes (pourcentages, puissances), culture pointue."
        : "Niveau moyen : un bon équilibre entre accessibilité et challenge.";

    const prompt = `Tu es un générateur de quiz pour l'app CulturaFeed.

Génère exactement ${count} questions de quiz au format JSON.

${categoryInstruction}

${difficultyInstruction}

Chaque question doit contenir :
- "id" : identifiant unique (string, ex: "quiz_001")
- "emoji" : un seul emoji pertinent pour le sujet
- "type" : le type de question parmi "Calcul mental", "Culture générale", "Histoire", "Science", "Géographie", "Vocabulaire", "Logique", "Art", "Tech", "Nature"
- "question" : la question, formulée de façon claire et engageante
- "choices" : un tableau de EXACTEMENT 3 réponses possibles (strings). UNE SEULE est correcte.
- "correctIndex" : l'index (0, 1 ou 2) de la bonne réponse dans le tableau "choices"
- "explanation" : explication courte (1-2 phrases) qui apporte un fait intéressant en plus de la réponse

Règles STRICTES :
- Les 3 choix doivent être plausibles (pas de réponse absurde)
- Pour le calcul mental : la question doit pouvoir se résoudre de tête (pas de calculatrice)
- La position de la bonne réponse (correctIndex) doit varier aléatoirement entre 0, 1 et 2
- Jamais deux questions identiques
- Ton ludique et motivant

Réponds UNIQUEMENT avec un tableau JSON valide, sans texte avant ou après.`;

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

    const text = data.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("");

    const cleaned = text.replace(/```json\n?|```\n?/g, "").trim();
    const questions = JSON.parse(cleaned);

    return res.status(200).json({ questions });
  } catch (error) {
    console.error("Erreur serveur quiz:", error);
    return res.status(500).json({ error: "Erreur lors de la génération du quiz" });
  }
}
