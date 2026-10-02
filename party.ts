/** Which party player fills word `index` (0-based), taking turns of `wordsPerTurn` words. */
export function playerForWord(index: number, players: number, wordsPerTurn: number) {
	return Math.floor(index / wordsPerTurn) % Math.max(players, 1);
}
