// Picks a move for a FEN. keys: earlier positions as FENs, so it knows about repetition.
// Looks up to 3 moves ahead and stops after 600 ms.
function pickMove(fen, keys) {
  const s = Chess.fromFEN(fen);
  const history = (keys || []).map((k) => Bot.hash(Chess.fromFEN(k))[0]);
  const m = Bot.choose(s, { depth: 3, time: 600 }, { history });
  // the engine counts squares from a8, the page counts from a1
  return m && { from: m.from ^ 56, to: m.to ^ 56, pc: m.promo || '' };
}
