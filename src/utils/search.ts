import type { Movie } from '../types/movie'

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

export function normalizeForSearch(value: string): string {
  return normalizeText(value).replace(/[^a-z0-9]/g, '')
}

export function matchesQuery(text: string, query: string): boolean {
  if (!query.trim()) return true
  return normalizeForSearch(text).includes(normalizeForSearch(query))
}

function getMatchPriority(name: string, searchText: string): number {
  if (name.startsWith(searchText)) return 0
  if (name.includes(` ${searchText}`)) return 1
  return 2
}

export function sortByRelevance(movies: Movie[], searchText: string): Movie[] {
  return movies.sort((firstMovie, secondMovie) => {
    const firstPriority = getMatchPriority(normalizeText(firstMovie.name), searchText)
    const secondPriority = getMatchPriority(normalizeText(secondMovie.name), searchText)

    if (firstPriority !== secondPriority) return firstPriority - secondPriority
    return firstMovie.name.localeCompare(secondMovie.name, 'es')
  })
}
