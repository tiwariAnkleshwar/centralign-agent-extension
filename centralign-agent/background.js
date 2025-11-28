try {
  importScripts('agent.js');
} catch (err) {
  console.error('Failed to import agent.js', err);
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    const start = performance.now();
    try {
      if (typeof createAgent !== 'function') {
        throw new Error('createAgent() not found — ensure agent.js defines createAgent on global scope.');
      }
      const agentModule = createAgent(); 
      const out = await agentModule.run(msg.query, { mode: msg.mode || 'auto' });

      if (!out.trace) out.trace = {};
      out.trace.latency_ms = Math.round(performance.now() - start);

      sendResponse(out);
    } catch (err) {
      console.error('Agent error', err);
      sendResponse({ error: String(err) });
    }
  })();
  return true;
});
