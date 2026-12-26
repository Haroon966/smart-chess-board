// Runs the computer player off the page's main thread.
importScripts('engine.js', 'bot.js', 'pick.js');
onmessage = (e) => {
  try { postMessage({ id: e.data.id, move: pickMove(e.data.fen, e.data.keys) }); }
  catch (err) { postMessage({ id: e.data.id, error: String(err) }); }
};
