export interface AnimeItem {
  id: number
  title: string
  cover: string
  studio: string
  genres: string[]
  status: string
  episodes: number
  rating: number
  year: number
}

export interface Episode {
  id: number
  number: number
  title: string
  thumbnail: string
  duration: string
  releaseyear: string
  description: string
  isWatched: boolean
}

export interface Chapter {
  id: number | null | undefined
  number: number
  title: string
  releaseDate: string
  pages: number
  isRead: boolean
  data_saver_images: string[]
  index: number
}


export interface MangaItem {
  id: number
  title: string
  cover_image?: string
  rating?: number
  status?: string
  description?: string
  tags?: Array<{
    id: number
    title: string
  }>
  chapters?: Array<{
    id: number
    chapter_number: number
    title?: string
    created_at: string
  }>
  author?: string
  artist?: string
  publisher?: string
  release_year?: number
  total_chapters?: number
  created_at: string
  updated_at: string
}

export interface MangaListResponse {
  results: MangaItem[]
  next: string | null
}

export interface alt_title {
  en: string
  ko?: string
}

export interface Tag {
  title: string
}

export interface ContentItem {
  id: number
  title: string
  type: 'anime' | 'manga'
  image?: string
  description?: string
  episode?: string
  chapter?: string
  progress?: number
  cover?: string
}

export interface HistoryItem {
  id: number
  title: string
  cover: string
  type: "anime" | "manga"
  episode?: string
  chapter?: string
  progress: number
  timestamp: string
  timeLeft: string
  duration?: string
  pages?: number
}

export interface ChapterApiResponse {
  id: number
  chapter_number: string
  title: string
  release_date: string
  data_saver_images: string[]
  images: string[]
  base_url: string
  hash_code: string
  chapter_dex_id: string
  created_at: string
  updated_at: string
  manga: number
}

export interface RecommendationsResponse {
  manga: ContentItem[]
  anime: ContentItem[]
}

export interface User {
  id: string
  username: string
  email: string
  avatar?: string
  bio?: string
  createdAt: string
  updatedAt: string
  preferences?: {
    theme?: string
    language?: string
    notifications?: boolean
  }
}
