import React, { useState, useEffect, useCallback, useRef } from "react";

// ─────────────────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────────────────
const FEED_CATEGORIES = [
  { label: "Tout", emoji: "✦" },
  { label: "Actualités", emoji: "📰" },
  { label: "Histoire", emoji: "🏛️" },
  { label: "Science", emoji: "🔬" },
  { label: "Géographie", emoji: "🌍" },
  { label: "Art", emoji: "🎨" },
  { label: "Philosophie", emoji: "💭" },
  { label: "Tech", emoji: "⚡" },
  { label: "Curiosités", emoji: "🔮" },
];

const QUIZ_CATEGORIES = [
  { label: "Tout", emoji: "✦" },
  { label: "Calcul mental", emoji: "🧮" },
  { label: "Logique", emoji: "🧩" },
  { label: "Culture générale", emoji: "📚" },
  { label: "Histoire", emoji: "🏛️" },
  { label: "Science", emoji: "🔬" },
  { label: "Géographie", emoji: "🌍" },
  { label: "Nature", emoji: "🌿" },
  { label: "Tech", emoji: "⚡" },
];

const DIFFICULTIES = [
  { label: "Facile", value: "facile", emoji: "🟢" },
  { label: "Moyen", value: "moyen", emoji: "🟡" },
  { label: "Difficile", value: "difficile", emoji: "🔴" },
];

const CARDS_PER_LOAD = 5;
const QUIZ_PER_LOAD = 5;

// ─────────────────────────────────────────────────────────
// HELPERS — localStorage
// ─────────────────────────────────────────────────────────
function loadFromStorage(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function saveToStorage(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (e) { console.warn("localStorage indisponible:", e); }
}

// ─────────────────────────────────────────────────────────
// HELPERS — Streak
// ─────────────────────────────────────────────────────────
function getToday() { return new Date().toISOString().split("T")[0]; }
function getYesterday() {
  const d = new Date(); d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

function updateStreak() {
  const streakData = loadFromStorage("culturafeed_streak", { count: 0, lastDate: null });
  const today = getToday();
  if (streakData.lastDate === today) return streakData.count;
  if (streakData.lastDate === getYesterday()) { streakData.count += 1; }
  else { streakData.count = 1; }
  streakData.lastDate = today;
  saveToStorage("culturafeed_streak", streakData);
  return streakData.count;
}

// ─────────────────────────────────────────────────────────
// COMPOSANT — Carte de culture générale
// ─────────────────────────────────────────────────────────
function CultureCard({ card, isFavorite, onToggleFav, index }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <article style={{ ...styles.card, animationDelay: `${index * 0.08}s` }}>
      <div style={styles.cardHeader}>
        <div style={styles.cardHeaderLeft}>
          <span style={styles.cardEmoji}>{card.emoji}</span>
          <span style={styles.categoryBadge}>{card.category}</span>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onToggleFav(card); }}
          style={styles.favButton}
          aria-label={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}>
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>
      <h2 style={styles.cardTitle}>{card.title}</h2>
      <p style={styles.cardBody}>{card.body}</p>
      <button onClick={() => setRevealed(!revealed)}
        style={{ ...styles.anecdoteButton, ...(revealed ? styles.anecdoteButtonActive : {}) }}>
        {revealed ? (
          <span style={styles.anecdoteContent}>
            <span style={styles.anecdoteIcon}>💡</span>{card.anecdote}
          </span>
        ) : (
          <span style={styles.anecdoteTeaser}>Tap pour révéler l'anecdote ✦</span>
        )}
      </button>
    </article>
  );
}

// ─────────────────────────────────────────────────────────
// COMPOSANT — Carte Quiz (3 choix de réponse)
// ─────────────────────────────────────────────────────────
function QuizCard({ question, index, onAnswer }) {
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);

  const handleSelect = (choiceIndex) => {
    if (answered) return;
    setSelected(choiceIndex);
    setAnswered(true);
    onAnswer(choiceIndex === question.correctIndex);
  };

  const getChoiceStyle = (i) => {
    if (!answered) return styles.quizChoice;
    if (i === question.correctIndex) return { ...styles.quizChoice, ...styles.quizChoiceCorrect };
    if (i === selected) return { ...styles.quizChoice, ...styles.quizChoiceWrong };
    return { ...styles.quizChoice, ...styles.quizChoiceDimmed };
  };

  const getIndicator = (i) => {
    if (!answered) return null;
    if (i === question.correctIndex) return "✓";
    if (i === selected && i !== question.correctIndex) return "✗";
    return null;
  };

  return (
    <article style={{ ...styles.card, animationDelay: `${index * 0.08}s` }}>
      {/* En-tête */}
      <div style={styles.cardHeader}>
        <div style={styles.cardHeaderLeft}>
          <span style={styles.cardEmoji}>{question.emoji}</span>
          <span style={styles.quizTypeBadge}>{question.type}</span>
        </div>
        <span style={styles.quizNumber}>Q{index + 1}</span>
      </div>

      {/* Question */}
      <h2 style={styles.cardTitle}>{question.question}</h2>

      {/* 3 choix */}
      <div style={styles.quizChoices}>
        {question.choices.map((choice, i) => (
          <button key={i} onClick={() => handleSelect(i)} style={getChoiceStyle(i)} disabled={answered}>
            <span style={styles.quizChoiceLetter}>{["A", "B", "C"][i]}</span>
            <span style={styles.quizChoiceText}>{choice}</span>
            {getIndicator(i) && (
              <span style={{ ...styles.quizIndicator, color: getIndicator(i) === "✓" ? "#4ADE80" : "#F87171" }}>
                {getIndicator(i)}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Explication après réponse */}
      {answered && (
        <div style={{
          ...styles.quizExplanation,
          borderColor: selected === question.correctIndex ? "rgba(74,222,128,0.3)" : "rgba(248,113,113,0.3)",
          background: selected === question.correctIndex ? "rgba(74,222,128,0.06)" : "rgba(248,113,113,0.06)",
        }}>
          <span style={styles.quizExplanationIcon}>{selected === question.correctIndex ? "🎉" : "💡"}</span>
          <span style={styles.quizExplanationText}>{question.explanation}</span>
        </div>
      )}
    </article>
  );
}

// ─────────────────────────────────────────────────────────
// COMPOSANT — Barre de score du quiz
// ─────────────────────────────────────────────────────────
function QuizScoreBar({ score, total, answered }) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  return (
    <div style={styles.scoreBar}>
      <div style={styles.scoreStats}>
        <div style={styles.scoreStat}>
          <span style={styles.scoreNumber}>{score}</span>
          <span style={styles.scoreLabel}>Correct{score > 1 ? "s" : ""}</span>
        </div>
        <div style={styles.scoreDivider} />
        <div style={styles.scoreStat}>
          <span style={styles.scoreNumber}>{answered}</span>
          <span style={styles.scoreLabel}>Répondu{answered > 1 ? "s" : ""}</span>
        </div>
        <div style={styles.scoreDivider} />
        <div style={styles.scoreStat}>
          <span style={{ ...styles.scoreNumber, color: pct >= 70 ? "#4ADE80" : pct >= 40 ? "#C8A05A" : "#F87171" }}>
            {pct}%
          </span>
          <span style={styles.scoreLabel}>Taux</span>
        </div>
      </div>
      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${total > 0 ? (answered / total) * 100 : 0}%` }} />
        <div style={{ ...styles.progressCorrect, width: `${total > 0 ? (score / total) * 100 : 0}%` }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// COMPOSANT — Squelette
// ─────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div style={styles.skeleton}>
      <div style={{ ...styles.skeletonLine, width: "40%" }} />
      <div style={{ ...styles.skeletonLine, width: "80%", height: 24 }} />
      <div style={{ ...styles.skeletonLine, width: "100%" }} />
      <div style={{ ...styles.skeletonLine, width: "90%" }} />
      <div style={{ ...styles.skeletonLine, width: "60%", marginTop: 12 }} />
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// APP PRINCIPALE
// ─────────────────────────────────────────────────────────
export default function App() {
  // ── State général ──
  const [activeTab, setActiveTab] = useState("feed");
  const [streak, setStreak] = useState(0);
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  // ── State feed ──
  const [cards, setCards] = useState([]);
  const [favorites, setFavorites] = useState(() => loadFromStorage("culturafeed_favorites", []));
  const [feedCategory, setFeedCategory] = useState("Tout");
  const [feedLoading, setFeedLoading] = useState(false);
  const [feedInitialLoad, setFeedInitialLoad] = useState(true);
  const filtersRef = useRef(null);

  // ── State quiz ──
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizCategory, setQuizCategory] = useState("Tout");
  const [quizDifficulty, setQuizDifficulty] = useState("moyen");
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizInitialLoad, setQuizInitialLoad] = useState(true);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(0);
  const [quizStats, setQuizStats] = useState(() => loadFromStorage("culturafeed_quiz_stats", {
    totalAnswered: 0, totalCorrect: 0, bestStreak: 0, currentStreak: 0,
  }));
  const [quizNeedsLoad, setQuizNeedsLoad] = useState(true);
  const quizFiltersRef = useRef(null);

  // ── Streak ──
  useEffect(() => { setStreak(updateStreak()); }, []);

  // ── PWA ──
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault(); setInstallPrompt(e);
      if (!window.matchMedia("(display-mode: standalone)").matches) setShowInstallBanner(true);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  // ── Sauvegardes localStorage ──
  useEffect(() => { saveToStorage("culturafeed_favorites", favorites); }, [favorites]);
  useEffect(() => { saveToStorage("culturafeed_quiz_stats", quizStats); }, [quizStats]);

  // ── Fetch feed ──
  const fetchCards = useCallback(async (replace = false) => {
    setFeedLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: feedCategory, count: CARDS_PER_LOAD }),
      });
      if (!res.ok) throw new Error("Erreur API");
      const data = await res.json();
      if (data.cards && Array.isArray(data.cards)) {
        const newCards = data.cards.map((c, i) => ({ ...c, id: c.id || `card_${Date.now()}_${i}` }));
        setCards(prev => replace ? newCards : [...prev, ...newCards]);
      }
    } catch (err) { console.error("Erreur feed:", err); }
    finally { setFeedLoading(false); setFeedInitialLoad(false); }
  }, [feedCategory]);

  // ── Fetch quiz ──
  const fetchQuiz = useCallback(async (replace = false) => {
    setQuizLoading(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category: quizCategory, count: QUIZ_PER_LOAD, difficulty: quizDifficulty }),
      });
      if (!res.ok) throw new Error("Erreur API quiz");
      const data = await res.json();
      if (data.questions && Array.isArray(data.questions)) {
        const newQ = data.questions.map((q, i) => ({ ...q, id: q.id || `quiz_${Date.now()}_${i}` }));
        if (replace) { setQuizQuestions(newQ); setQuizScore(0); setQuizAnswered(0); }
        else { setQuizQuestions(prev => [...prev, ...newQ]); }
      }
    } catch (err) { console.error("Erreur quiz:", err); }
    finally { setQuizLoading(false); setQuizInitialLoad(false); setQuizNeedsLoad(false); }
  }, [quizCategory, quizDifficulty]);

  // ── Auto-load feed quand catégorie change ──
  useEffect(() => {
    if (activeTab === "feed") { setCards([]); setFeedInitialLoad(true); fetchCards(true); }
  }, [feedCategory, fetchCards, activeTab]);

  // ── Quand catégorie/difficulté quiz changent → flag reload ──
  useEffect(() => { setQuizNeedsLoad(true); }, [quizCategory, quizDifficulty]);

  // ── Auto-load quiz quand on arrive sur l'onglet ou quand il faut recharger ──
  useEffect(() => {
    if (activeTab === "quiz" && quizNeedsLoad) {
      setQuizQuestions([]); setQuizInitialLoad(true); setQuizScore(0); setQuizAnswered(0);
      fetchQuiz(true);
    }
  }, [activeTab, quizNeedsLoad, fetchQuiz]);

  // ── Réponse quiz ──
  const handleQuizAnswer = (isCorrect) => {
    setQuizAnswered(prev => prev + 1);
    if (isCorrect) setQuizScore(prev => prev + 1);
    setQuizStats(prev => {
      const newStreak = isCorrect ? prev.currentStreak + 1 : 0;
      return {
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        bestStreak: Math.max(prev.bestStreak, newStreak),
        currentStreak: newStreak,
      };
    });
  };

  // ── Favoris ──
  const toggleFavorite = (card) => {
    setFavorites(prev => {
      const exists = prev.some(f => f.id === card.id);
      return exists ? prev.filter(f => f.id !== card.id) : [card, ...prev];
    });
  };
  const isFavorite = (id) => favorites.some(f => f.id === id);

  // ── PWA install ──
  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === "accepted") { setShowInstallBanner(false); setInstallPrompt(null); }
  };

  const displayedFavorites = feedCategory === "Tout" ? favorites : favorites.filter(f => f.category === feedCategory);
  const currentCategories = activeTab === "quiz" ? QUIZ_CATEGORIES : FEED_CATEGORIES;
  const currentCategory = activeTab === "quiz" ? quizCategory : feedCategory;
  const setCurrentCategory = activeTab === "quiz" ? setQuizCategory : setFeedCategory;

  // ─── RENDU ───
  return (
    <div style={styles.app}>
      {/* Bannière PWA */}
      {showInstallBanner && (
        <div style={styles.installBanner}>
          <div style={styles.installBannerContent}>
            <span style={styles.installBannerText}>📲 Installer CulturaFeed sur votre écran d'accueil</span>
            <div style={styles.installBannerActions}>
              <button onClick={handleInstall} style={styles.installButton}>Installer</button>
              <button onClick={() => setShowInstallBanner(false)} style={styles.installDismiss}>Plus tard</button>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <h1 style={styles.logo}>CulturaFeed</h1>
            <p style={styles.subtitle}>Ta dose quotidienne de savoir</p>
          </div>
          {streak > 0 && (
            <div style={styles.streakBadge}>
              <span style={styles.streakFire}>🔥</span>
              <span style={styles.streakCount}>{streak}</span>
              <span style={styles.streakLabel}>{streak === 1 ? "jour" : "jours"}</span>
            </div>
          )}
        </div>

        {/* Onglets */}
        <div style={styles.tabs}>
          {[
            { key: "feed", label: "Découvrir" },
            { key: "quiz", label: "Quiz 🧠" },
            { key: "favoris", label: "Favoris", badge: favorites.length > 0 ? favorites.length : null },
          ].map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key)}
              style={{ ...styles.tab, ...(activeTab === t.key ? styles.tabActive : {}) }}>
              {t.label}
              {t.badge && <span style={styles.favCount}>{t.badge}</span>}
            </button>
          ))}
        </div>

        {/* Filtres catégories */}
        {activeTab !== "favoris" && (
          <div style={styles.filtersWrapper}>
            <div ref={activeTab === "quiz" ? quizFiltersRef : filtersRef} style={styles.filters}>
              {currentCategories.map(cat => (
                <button key={cat.label} onClick={() => setCurrentCategory(cat.label)}
                  style={{ ...styles.filterChip, ...(currentCategory === cat.label ? styles.filterChipActive : {}) }}>
                  <span>{cat.emoji}</span> {cat.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sélecteur difficulté quiz */}
        {activeTab === "quiz" && (
          <div style={styles.difficultyRow}>
            {DIFFICULTIES.map(d => (
              <button key={d.value} onClick={() => setQuizDifficulty(d.value)}
                style={{ ...styles.difficultyChip, ...(quizDifficulty === d.value ? styles.difficultyChipActive : {}) }}>
                {d.emoji} {d.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* CONTENU */}
      <main style={styles.main}>

        {/* ═══ FEED ═══ */}
        {activeTab === "feed" && (<>
          {feedInitialLoad && <div style={styles.feed}>{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>}
          {!feedInitialLoad && cards.length > 0 && (
            <div style={styles.feed}>
              {cards.map((card, i) => (
                <CultureCard key={card.id} card={card} index={i} isFavorite={isFavorite(card.id)} onToggleFav={toggleFavorite} />
              ))}
            </div>
          )}
          {!feedInitialLoad && (
            <div style={styles.loadMoreWrapper}>
              <button onClick={() => fetchCards(false)} disabled={feedLoading}
                style={{ ...styles.loadMoreButton, ...(feedLoading ? styles.loadMoreButtonDisabled : {}) }}>
                {feedLoading ? "Génération en cours..." : "Charger plus ✦"}
              </button>
            </div>
          )}
        </>)}

        {/* ═══ QUIZ ═══ */}
        {activeTab === "quiz" && (<>
          {quizQuestions.length > 0 && !quizInitialLoad && (
            <QuizScoreBar score={quizScore} total={quizQuestions.length} answered={quizAnswered} />
          )}
          {quizStats.totalAnswered > 0 && (
            <div style={styles.quizGlobalStats}>
              <div style={styles.quizGlobalStat}>
                <span style={styles.quizGlobalNumber}>{quizStats.totalAnswered}</span>
                <span style={styles.quizGlobalLabel}>Total</span>
              </div>
              <div style={styles.quizGlobalStat}>
                <span style={styles.quizGlobalNumber}>
                  {Math.round((quizStats.totalCorrect / quizStats.totalAnswered) * 100)}%
                </span>
                <span style={styles.quizGlobalLabel}>Réussite</span>
              </div>
              <div style={styles.quizGlobalStat}>
                <span style={styles.quizGlobalNumber}>🔥 {quizStats.bestStreak}</span>
                <span style={styles.quizGlobalLabel}>Meilleure série</span>
              </div>
            </div>
          )}
          {quizInitialLoad && <div style={styles.feed}>{[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}</div>}
          {!quizInitialLoad && quizQuestions.length > 0 && (
            <div style={styles.feed}>
              {quizQuestions.map((q, i) => (
                <QuizCard key={q.id} question={q} index={i} onAnswer={handleQuizAnswer} />
              ))}
            </div>
          )}
          {!quizInitialLoad && (
            <div style={styles.quizActions}>
              <button onClick={() => fetchQuiz(false)} disabled={quizLoading}
                style={{ ...styles.loadMoreButton, ...(quizLoading ? styles.loadMoreButtonDisabled : {}) }}>
                {quizLoading ? "Génération..." : "5 questions de plus ✦"}
              </button>
              <button onClick={() => fetchQuiz(true)} disabled={quizLoading} style={styles.newQuizButton}>
                Nouveau quiz ↺
              </button>
            </div>
          )}
        </>)}

        {/* ═══ FAVORIS ═══ */}
        {activeTab === "favoris" && (<>
          <div style={{ ...styles.filters, marginBottom: 16 }}>
            {FEED_CATEGORIES.map(cat => (
              <button key={cat.label} onClick={() => setFeedCategory(cat.label)}
                style={{ ...styles.filterChip, ...(feedCategory === cat.label ? styles.filterChipActive : {}) }}>
                <span>{cat.emoji}</span> {cat.label}
              </button>
            ))}
          </div>
          {displayedFavorites.length === 0 ? (
            <div style={styles.emptyState}>
              <span style={styles.emptyIcon}>🤍</span>
              <p style={styles.emptyText}>
                {feedCategory === "Tout" ? "Aucun favori pour l'instant. Tap sur 🤍 pour sauvegarder une carte !" : `Aucun favori en ${feedCategory}.`}
              </p>
            </div>
          ) : (
            <div style={styles.feed}>
              {displayedFavorites.map((card, i) => (
                <CultureCard key={card.id} card={card} index={i} isFavorite={true} onToggleFav={toggleFavorite} />
              ))}
            </div>
          )}
        </>)}
      </main>

      {/* FAB */}
      {(activeTab === "feed" || activeTab === "quiz") && (
        <button onClick={() => activeTab === "feed" ? fetchCards(true) : fetchQuiz(true)}
          style={styles.fab} aria-label="Rafraîchir">↺</button>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────
const styles = {
  app: { maxWidth: 480, margin: "0 auto", minHeight: "100dvh", position: "relative" },

  // PWA Banner
  installBanner: { position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100, background: "linear-gradient(135deg, #1a1a1a 0%, #0D0D0D 100%)", borderTop: "1px solid rgba(200,160,90,0.3)", padding: "16px 20px", paddingBottom: "calc(16px + env(safe-area-inset-bottom))" },
  installBannerContent: { maxWidth: 480, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  installBannerText: { fontSize: 14, color: "#E8E4DD", flex: 1 },
  installBannerActions: { display: "flex", gap: 8 },
  installButton: { background: "rgba(200,160,90,0.9)", color: "#0D0D0D", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" },
  installDismiss: { background: "transparent", color: "#8A8578", border: "1px solid rgba(138,133,120,0.3)", borderRadius: 8, padding: "8px 12px", fontSize: 13, cursor: "pointer", fontFamily: "inherit" },

  // Header
  header: { position: "sticky", top: 0, zIndex: 50, background: "rgba(13,13,13,0.92)", backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", borderBottom: "1px solid rgba(200,160,90,0.1)", padding: "16px 20px 0" },
  headerTop: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 },
  logo: { fontFamily: '"Playfair Display", Georgia, serif', fontSize: 28, fontWeight: 700, color: "#E8E4DD", letterSpacing: "-0.02em", lineHeight: 1.1 },
  subtitle: { fontSize: 13, color: "#8A8578", marginTop: 2, letterSpacing: "0.02em" },

  // Streak
  streakBadge: { display: "flex", alignItems: "center", gap: 4, background: "rgba(200,160,90,0.12)", border: "1px solid rgba(200,160,90,0.2)", borderRadius: 12, padding: "6px 12px" },
  streakFire: { fontSize: 16 },
  streakCount: { fontSize: 18, fontWeight: 700, color: "#C8A05A", fontFamily: '"Playfair Display", Georgia, serif' },
  streakLabel: { fontSize: 11, color: "#8A8578", textTransform: "uppercase", letterSpacing: "0.05em" },

  // Tabs
  tabs: { display: "flex", gap: 0, marginBottom: 12, borderBottom: "1px solid rgba(200,160,90,0.1)" },
  tab: { flex: 1, background: "none", border: "none", padding: "10px 0", fontSize: 14, fontWeight: 500, color: "#8A8578", cursor: "pointer", fontFamily: "inherit", borderBottom: "2px solid transparent", transition: "color 0.2s, border-color 0.2s" },
  tabActive: { color: "#E8E4DD", borderBottomColor: "#C8A05A" },
  favCount: { display: "inline-flex", alignItems: "center", justifyContent: "center", background: "rgba(200,160,90,0.2)", color: "#C8A05A", fontSize: 11, fontWeight: 600, borderRadius: 10, padding: "1px 7px", marginLeft: 6 },

  // Filters
  filtersWrapper: { position: "relative", margin: "0 -20px", padding: "0 20px" },
  filters: { display: "flex", gap: 8, overflowX: "auto", paddingBottom: 12, scrollbarWidth: "none", msOverflowStyle: "none", WebkitOverflowScrolling: "touch" },
  filterChip: { display: "flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 20, padding: "7px 14px", fontSize: 13, color: "#8A8578", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s", fontFamily: "inherit", flexShrink: 0 },
  filterChipActive: { background: "rgba(200,160,90,0.15)", borderColor: "rgba(200,160,90,0.4)", color: "#C8A05A" },

  // Difficulty selector
  difficultyRow: { display: "flex", gap: 8, paddingBottom: 12 },
  difficultyChip: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 10, padding: "8px 10px", fontSize: 12, color: "#8A8578", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" },
  difficultyChipActive: { background: "rgba(200,160,90,0.12)", borderColor: "rgba(200,160,90,0.35)", color: "#C8A05A" },

  // Main / Feed
  main: { padding: "16px 20px 100px" },
  feed: { display: "flex", flexDirection: "column", gap: 16 },

  // Culture Card
  card: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, animation: "fadeInUp 0.5s ease both", transition: "border-color 0.3s" },
  cardHeader: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  cardHeaderLeft: { display: "flex", alignItems: "center", gap: 8 },
  cardEmoji: { fontSize: 20 },
  categoryBadge: { fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#C8A05A", background: "rgba(200,160,90,0.12)", padding: "3px 10px", borderRadius: 6 },
  favButton: { background: "none", border: "none", fontSize: 20, cursor: "pointer", padding: 4, transition: "transform 0.2s" },
  cardTitle: { fontFamily: '"Playfair Display", Georgia, serif', fontSize: 20, fontWeight: 700, color: "#E8E4DD", lineHeight: 1.3, marginBottom: 8 },
  cardBody: { fontSize: 14, lineHeight: 1.7, color: "#B0AAA0", marginBottom: 14 },

  // Anecdote
  anecdoteButton: { display: "block", width: "100%", background: "rgba(200,160,90,0.06)", border: "1px dashed rgba(200,160,90,0.2)", borderRadius: 10, padding: "12px 14px", cursor: "pointer", textAlign: "left", transition: "all 0.3s", fontFamily: "inherit" },
  anecdoteButtonActive: { background: "rgba(200,160,90,0.1)", borderStyle: "solid", borderColor: "rgba(200,160,90,0.25)" },
  anecdoteTeaser: { fontSize: 13, color: "#8A8578", fontStyle: "italic" },
  anecdoteContent: { display: "flex", gap: 8, fontSize: 13, color: "#C8A05A", lineHeight: 1.6 },
  anecdoteIcon: { flexShrink: 0 },

  // Quiz type badge
  quizTypeBadge: { fontSize: 11, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7DD3FC", background: "rgba(125,211,252,0.12)", padding: "3px 10px", borderRadius: 6 },
  quizNumber: { fontSize: 13, fontWeight: 600, color: "#8A8578" },

  // Quiz choices
  quizChoices: { display: "flex", flexDirection: "column", gap: 10 },
  quizChoice: { display: "flex", alignItems: "center", gap: 12, width: "100%", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", cursor: "pointer", textAlign: "left", fontFamily: "inherit", transition: "all 0.25s" },
  quizChoiceCorrect: { background: "rgba(74,222,128,0.1)", borderColor: "rgba(74,222,128,0.4)" },
  quizChoiceWrong: { background: "rgba(248,113,113,0.1)", borderColor: "rgba(248,113,113,0.4)" },
  quizChoiceDimmed: { opacity: 0.4 },
  quizChoiceLetter: { display: "flex", alignItems: "center", justifyContent: "center", width: 28, height: 28, borderRadius: 8, background: "rgba(200,160,90,0.1)", color: "#C8A05A", fontSize: 13, fontWeight: 600, flexShrink: 0 },
  quizChoiceText: { flex: 1, fontSize: 14, lineHeight: 1.5, color: "#E8E4DD" },
  quizIndicator: { fontSize: 18, fontWeight: 700, flexShrink: 0 },

  // Quiz explanation
  quizExplanation: { display: "flex", gap: 10, marginTop: 14, padding: "12px 14px", borderRadius: 10, border: "1px solid", animation: "fadeInUp 0.3s ease both" },
  quizExplanationIcon: { fontSize: 16, flexShrink: 0, marginTop: 1 },
  quizExplanationText: { fontSize: 13, lineHeight: 1.6, color: "#B0AAA0" },

  // Score bar
  scoreBar: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 14, padding: "14px 16px", marginBottom: 16 },
  scoreStats: { display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 },
  scoreStat: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center" },
  scoreNumber: { fontSize: 20, fontWeight: 700, color: "#C8A05A", fontFamily: '"Playfair Display", Georgia, serif' },
  scoreLabel: { fontSize: 11, color: "#8A8578", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 },
  scoreDivider: { width: 1, height: 30, background: "rgba(255,255,255,0.08)" },
  progressTrack: { position: "relative", height: 4, borderRadius: 2, background: "rgba(255,255,255,0.06)", overflow: "hidden" },
  progressFill: { position: "absolute", top: 0, left: 0, height: "100%", borderRadius: 2, background: "rgba(200,160,90,0.3)", transition: "width 0.4s ease" },
  progressCorrect: { position: "absolute", top: 0, left: 0, height: "100%", borderRadius: 2, background: "#4ADE80", transition: "width 0.4s ease" },

  // Global quiz stats
  quizGlobalStats: { display: "flex", gap: 8, marginBottom: 16 },
  quizGlobalStat: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 10, padding: "10px 8px" },
  quizGlobalNumber: { fontSize: 15, fontWeight: 600, color: "#E8E4DD" },
  quizGlobalLabel: { fontSize: 10, color: "#8A8578", textTransform: "uppercase", letterSpacing: "0.05em", marginTop: 2 },

  // Quiz actions
  quizActions: { display: "flex", flexDirection: "column", alignItems: "center", gap: 10, marginTop: 24 },
  newQuizButton: { background: "transparent", border: "1px solid rgba(138,133,120,0.25)", borderRadius: 12, padding: "10px 24px", fontSize: 13, color: "#8A8578", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" },

  // Load more
  loadMoreWrapper: { display: "flex", justifyContent: "center", marginTop: 24 },
  loadMoreButton: { background: "rgba(200,160,90,0.12)", border: "1px solid rgba(200,160,90,0.25)", borderRadius: 12, padding: "12px 28px", fontSize: 14, fontWeight: 500, color: "#C8A05A", cursor: "pointer", fontFamily: "inherit", transition: "all 0.2s" },
  loadMoreButtonDisabled: { opacity: 0.5, cursor: "not-allowed" },

  // Skeleton
  skeleton: { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: 20, display: "flex", flexDirection: "column", gap: 10 },
  skeletonLine: { height: 14, borderRadius: 6, background: "linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" },

  // Empty state
  emptyState: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", textAlign: "center" },
  emptyIcon: { fontSize: 40, marginBottom: 16, opacity: 0.5 },
  emptyText: { fontSize: 14, color: "#8A8578", lineHeight: 1.6 },

  // FAB
  fab: { position: "fixed", bottom: 24, right: 24, width: 52, height: 52, borderRadius: "50%", background: "rgba(200,160,90,0.9)", color: "#0D0D0D", border: "none", fontSize: 22, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 20px rgba(200,160,90,0.3)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 40, transition: "transform 0.2s" },
};
