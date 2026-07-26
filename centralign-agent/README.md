# 🚀 CentrAlign Reasoning Agent (MVP)

**AI Agent Orchestration + Chrome Extension | Full-Stack Evaluation**

A Manifest V3 Chrome Extension that implements a **rule-based AI reasoning agent** capable of selecting the most appropriate search strategy based on user queries. The system combines **semantic search**, **keyword search**, **hybrid retrieval**, and a **Pinecone-style fallback mechanism** to deliver transparent, explainable, and efficient search results—without relying on Large Language Models (LLMs).

---

## ✨ Key Features

### 🤖 Rule-Based AI Planner

* Intelligent planner built without LLMs.
* Automatically selects the optimal search strategy:

  * Semantic Search
  * Keyword Search
  * Hybrid Search
* Decision-making is based on:

  * Query length
  * Keyword matches
  * Semantic similarity
  * Score comparison
  * Transparent rule evaluation

### 🔍 Local Semantic Search

* Lightweight Bag-of-Words vectorization
* Word-index embedding generation
* Cosine similarity scoring
* Returns the **Top-3** most relevant results
* Similarity scores normalized to the range **[0–1]**

### 🔑 Keyword Search

* Match-based keyword retrieval
* Scores calculated using keyword frequency
* Normalized ranking for fair comparison
* Returns the **Top-3** matching documents

### ☁️ Pinecone Fallback (Stub)

* Activated only when the highest local confidence score is below **0.75**
* Simulates a Pinecone vector database lookup
* Returns the best semantic match with the source labeled as **"pinecone"**

### 📊 Explainable AI Trace

Every query includes a complete reasoning trace containing:

* Planner decision
* Decision reasoning
* Semantic search scores
* Keyword search scores
* Out-of-Vocabulary (OOV) count
* Processing latency (ms)
* Fallback status

---

# 📂 Project Structure

```text
centralign-agent/
│
├── manifest.json          # Chrome Extension (Manifest V3)
├── background.js          # Service Worker & Backend Logic
├── popup.html             # Extension UI
├── popup.js               # Frontend & Message Passing
├── agent.js               # Rule-Based AI Planner & Search Engine
└── node_agent_example.js  # Node.js Test Runner
```

---

# 🧠 System Workflow

### 1. User Query

The user enters a search query through the Chrome Extension popup.

### 2. Background Processing

The extension forwards the request to the background service worker, which invokes the reasoning agent.

### 3. Intelligent Planning

The rule-based planner evaluates the query and selects the most appropriate retrieval strategy:

* Semantic Search
* Keyword Search
* Hybrid Search

### 4. Search Execution

The selected search module retrieves and ranks the most relevant documents using normalized scoring.

### 5. Fallback Decision

If the highest relevance score is below **0.75**, the agent automatically switches to the Pinecone fallback stub.

### 6. Response Generation

The agent returns a structured JSON response containing:

* Planner decision
* Best matching document
* Confidence score
* Search source
* Complete reasoning trace
* Execution latency

---

## 📦 Sample Response

```json
{
  "planner_decision": "semantic_search",
  "used_fallback_tool": false,
  "best_match": {
    "text": "Design patterns for responsive UI...",
    "score": 1.0,
    "source": "local"
  },
  "trace": {
    "reasoning": "Planner selected semantic search based on query characteristics.",
    "semantic_top_k_scores": [],
    "keyword_top_k_scores": [],
    "oov_count": 0,
    "latency_ms": 42
  }
}
```

---

# ⚙️ Running Locally

Run the included Node.js test runner:

```bash
node node_agent_example.js
```

The script executes the same planner and retrieval logic used by the Chrome Extension and outputs structured JSON responses.

---

# 🛠 Installation

1. Open **Chrome** and navigate to `chrome://extensions`
2. Enable **Developer Mode**
3. Click **Load unpacked**
4. Select the `centralign-agent` project folder
5. Open the extension from the Chrome toolbar
6. Enter a query and click **Run Agent** to test the reasoning workflow

---

## 🏷️ Tech Stack

**JavaScript • Chrome Extension (Manifest V3) • Rule-Based AI • Semantic Search • Keyword Search • Cosine Similarity • Bag-of-Words • Node.js • Explainable AI**
