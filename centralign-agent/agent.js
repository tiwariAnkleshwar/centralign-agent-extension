function createAgent() {
  const DATA = [
    { id: 1, text: 'How to set up onboarding for new users with a step-by-step checklist.' },
    { id: 2, text: 'Troubleshooting login issues and password reset flows.' },
    { id: 3, text: 'Design patterns for responsive UI and centering elements in CSS.' },
    { id: 4, text: 'Best practices for storing semantic vectors locally using a word-index.' },
    { id: 5, text: 'Guide: integrating Pinecone for production vector stores (stubbed here).' }
  ];
  function tokenize(s) {
    if (!s) return [];
    return s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  }
  const vocab = Object.create(null);
  let nextId = 1;
  function ensureWord(w) {
    if (!(w in vocab)) vocab[w] = nextId++;
    return vocab[w];
  }
  const embeddings = DATA.map(d => {
    const v = {};
    const toks = tokenize(d.text);
    toks.forEach(t => {
      const id = ensureWord(t);
      v[id] = (v[id] || 0) + 1;
    });
    return v;
  });
  function dot(a, b) {
    let s = 0;
    for (const k in a) {
      if (k in b) s += a[k] * b[k];
    }
    return s;
  }
  function norm(a) {
    let s = 0;
    for (const k in a) s += a[k] * a[k];
    return Math.sqrt(s);
  }
  function cosine(a, b) {
    const n1 = norm(a), n2 = norm(b);
    if (n1 === 0 || n2 === 0) return 0;
    return dot(a, b) / (n1 * n2);
  }

  function embedText(s) {
    const toks = tokenize(s);
    const vec = {};
    toks.forEach(t => {
      if (t in vocab) {
        const id = vocab[t];
        vec[id] = (vec[id] || 0) + 1;
      }
    });
    return vec;
  }
  function semanticSearch(q, k) {
    const qVec = embedText(q);
    const scores = embeddings.map((vec, i) => {
      return { idx: i, score: cosine(qVec, vec) };
    });
    scores.sort((a, b) => b.score - a.score);
    const top = scores.slice(0, k).map(s => ({
      text: DATA[s.idx].text,
      score: s.score,
      source: 'local'
    }));
    return top;
  }

  function keywordSearch(q, k) {
    const qToks = tokenize(q);
    const qSet = new Set(qToks);
    const rawScores = DATA.map((d, i) => {
      const dtoks = new Set(tokenize(d.text));
      let c = 0;
      qSet.forEach(w => { if (dtoks.has(w)) c++; });
      return { idx: i, raw: c };
    });
    const maxRaw = Math.max(...rawScores.map(r => r.raw), 1); 
    const scores = rawScores.map(r => ({ idx: r.idx, score: r.raw / maxRaw }));
    scores.sort((a, b) => b.score - a.score);
    return scores.slice(0, k).map(s => ({
      text: DATA[s.idx].text,
      score: s.score,
      source: 'local'
    }));
  }
  function planner(q) {
    const toks = tokenize(q);
    const wordCount = toks.length;
    const keywordHits = DATA.some(d => {
      const low = d.text.toLowerCase();
      return toks.some(t => t.length > 0 && low.includes(t));
    });
    const semTop1 = semanticSearch(q, 1);
    const keyTop1 = keywordSearch(q, 1);
    const semScore = semTop1.length ? semTop1[0].score : 0;
    const keyScore = keyTop1.length ? keyTop1[0].score : 0;

    if (wordCount > 5 && semScore >= keyScore) {
      return { decision: 'semantic_search', reason: 'Long query (>5 words) and semantic >= keyword' };
    }
    if (keywordHits && keyScore > semScore) {
      return { decision: 'keyword_search', reason: 'Exact keyword matches present and keyword score higher' };
    }
    if (Math.abs(semScore - keyScore) < 0.15) {
      return { decision: 'hybrid', reason: 'Both tool scores are close' };
    }

    return semScore >= keyScore
      ? { decision: 'semantic_search', reason: 'Semantic score higher' }
      : { decision: 'keyword_search', reason: 'Keyword score higher' };
  }
  function pineconeStub(q, k) {
    const sem = semanticSearch(q, k);
    return sem.map(s => ({ text: s.text, score: s.score, source: 'pinecone' }));
  }

  async function run(query, opts) {
    const t0 = performance.now();

    const plan = planner(query);
    const trace = { reasoning: plan.reason, semantic_top_k_scores: [], keyword_top_k_scores: [] };

    let semTop = [], keyTop = [];
    if (plan.decision === 'semantic_search' || plan.decision === 'hybrid') {
      semTop = semanticSearch(query, 3);
    }
    if (plan.decision === 'keyword_search' || plan.decision === 'hybrid') {
      keyTop = keywordSearch(query, 3);
    }

    trace.semantic_top_k_scores = semTop.map(s => ({ text: s.text, score: Number(s.score.toFixed(6)) }));
    trace.keyword_top_k_scores = keyTop.map(s => ({ text: s.text, score: Number(s.score.toFixed(6)) }));
    const candidates = [];
    if (semTop.length) candidates.push(...semTop);
    if (keyTop.length) candidates.push(...keyTop);
    candidates.sort((a, b) => b.score - a.score);
    let best = candidates[0] || { text: '', score: 0, source: 'local' };
    let used_fallback_tool = false;
    if (best.score < 0.75) {
      const pine = pineconeStub(query, 1);
      if (pine && pine.length) {
        if (pine[0].score > best.score) {
          best = pine[0];
        }
        used_fallback_tool = true;
      }
    }
    const out = {
      planner_decision: plan.decision,
      used_fallback_tool: Boolean(used_fallback_tool),
      best_match: {
        text: best.text,
        score: Number(best.score),
        source: best.source || 'local'
      },
      trace: trace
    };

    out.trace.latency_ms = Math.round(performance.now() - t0);
    return out;
  }
  return { run };
}

