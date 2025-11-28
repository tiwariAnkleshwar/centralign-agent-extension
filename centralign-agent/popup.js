document.getElementById('run').addEventListener('click', () => {
  const query = document.getElementById('query').value.trim();
  if (!query) {
    document.getElementById('result').textContent = 'Please enter a query.';
    return;
  }

  document.getElementById('result').textContent = 'Thinking...';

  chrome.runtime.sendMessage({ query, mode: 'auto' }, (response) => {
    if (!response) {
      document.getElementById('result').textContent = 'No response (background might be inactive).';
      return;
    }

    if (response.error) {
      document.getElementById('result').textContent = 'Error: ' + response.error;
      return;
    }
    const bm = response.best_match || { text: '', score: 0, source: 'local' };
    const scoreRounded = Number(bm.score).toFixed(2);
    const txt = `Best match:\n${bm.text}\n\nScore: ${scoreRounded}\nSource: ${bm.source}\nPlanner: ${response.planner_decision}\nFallback used: ${response.used_fallback_tool}`;
    document.getElementById('result').textContent = txt;

    // Trace panel
    const show = document.getElementById('showTrace').checked;
    document.getElementById('tracePanel').style.display = show ? 'block' : 'none';
    if (show) {
      try {
        document.getElementById('trace').textContent = JSON.stringify(response.trace, null, 2);
      } catch (e) {
        document.getElementById('trace').textContent = String(response.trace);
      }
    }
  });
});
