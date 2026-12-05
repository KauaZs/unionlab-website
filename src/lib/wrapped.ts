export interface WrappedData {
  year: number;
  user: { id: string; username: string; avatar: string | null };
  stats: {
    votes: number;
    voteActions: number;
    distinctBots: number;
    projectVotes: number;
    distinctProjects: number;
    unicoinsEarned: number;
    unicoinsSpent: number;
    repsGiven: number;
    repsReceived: number;
    reviews: number;
    bestStreak: number;
    racesPlayed: number;
    racesWon: number;
    codesBought: number;
    bannersBought: number;
    projectsPublished: number;
    botsOwned: number;
    botVotesReceived: number;
  };
  votePercentile: number | null;
  favoriteBot: { id: string; username: string; avatar: string | null; votes: number } | null;
  months: number[];
  bestMonth: number | null;
  persona: { id: string; title: string; description: string };
}

export const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

/**
 * Which year's recap is "in season": during December it's the current year,
 * and through January people can still see the year that just ended.
 */
export function wrappedSeason(now = new Date()) {
  const month = now.getMonth();
  if (month === 11) return { year: now.getFullYear(), open: true };
  if (month === 0) return { year: now.getFullYear() - 1, open: true };
  return { year: now.getFullYear(), open: false };
}

export const formatNumber = (n: number) => Math.round(n).toLocaleString("pt-BR");
