🚀 CentrAlign Reasoning Agent (MVP)
AI Agent Orchestration + Chrome Extension — Full-Stack Evaluation

This project implements a Manifest V3 Chrome Extension containing a rule-based AI reasoning agent with local semantic search, keyword search, hybrid mode, and a Pinecone-style fallback stub.
It was built as part of the “AI Agent Orchestration + Chrome Extension — Full-Stack Evaluation” assignment.

✨ Features Overview
🔹 Rule-Based AI Planner (No LLMs)

1.Decides between:
2.semantic_search
3.keyword_search
4.hybrid
5.Uses transparent rules based on query length, keyword matches, score differences, etc.

🔹 Local Semantic Search

1.Bag-of-words vectorizer
2.Word-index embedding
3.Cosine similarity scoring
4.Always returns top-k = 3 results
5.Scores normalized to [0,1]

🔹 Local Keyword Search

1.Scores by counting matching words
2.Normalized using score / max_score
3.Returns top-3 results

🔹 Fallback Pinecone Stub (Bonus)

1.Triggered only when best score < 0.75
2.Returns top semantic match, marked with source: "pinecone"

🔹 Trace Panel
The agent returns a full reasoning trace including:
1.Planner reasoning
2.Semantic scores
3.Keyword scores
4.OOV (Out-Of-Vocabulary) count
5.Latency (ms)
6.Selected planner decision

📁 Project Structure
centralign-agent/
│
├── manifest.json        # Manifest V3 configuration
├── background.js        # Service worker - core backend
├── popup.html           # UI
├── popup.js             # Frontend logic + message passing
├── agent.js             # AI agent: planner + tools + fallback
└── node_agent_example.js  # Bonus: local Node.js test runner

🧠 How the Agent Works

1️⃣ Popup → Background

User enters a query → sent via:
chrome.runtime.sendMessage({ query, mode: "auto" })

2️⃣ Background → Agent

The service worker loads agent.js, runs:
agent.run(query)

3️⃣ Planner Chooses Mode

1.Rule-based decision using:
2.Query length
3.Presence of keyword hits
4.Semantic vs keyword score difference

4️⃣ Tools Execute

1.Semantic + Keyword (or both for hybrid)
2.Scores sorted & normalized

5️⃣ Fallback

If best.score < 0.75 → call Pinecone stub.

6️⃣ Response Shape

Returned exactly as required:
{
  "planner_decision": "semantic_search",
  "used_fallback_tool": false,
  "best_match": {
    "text": "Design patterns for responsive UI...",
    "score": 1.0,
    "source": "local"
  },
  "trace": {
    "reasoning": "planner steps...",
    "semantic_top_k_scores": [],
    "keyword_top_k_scores": [],
    "oov_count": 0,
    "latency_ms": 42
  }
}

Running the Agent Locally

A Node.js test runner is included: node node_agent_example.js
Prints example JSON results using the same planner & tool logic as in Chrome.

🛠 How to Install the Extension (Dev Mode)

STEP 1: Go to chrome://extensions

STEP 2: Enable Developer mode

STEP 3: Click Load unpacked

STEP 4:Select the centralign-agent folder

STEP 5: Open the extension popup

STEP 6: Enter a query → Run Agent