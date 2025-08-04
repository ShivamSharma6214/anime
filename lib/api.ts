import { cookies } from 'next/headers'

const BASE_URL = 'https://server.animatrixx.in'

// Client-side API utilities
export async function fetchWithAuthClient(endpoint: string, options: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null

  if (!token) {
    throw new Error('No authentication token found')
  }

  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Token ${token}`,
    ...options.headers,
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    // Token is invalid or expired
    throw new Error('Authentication failed')
  }

  if (!response.ok) {
    throw new Error(`API request failed: ${response.statusText}`)
  }

  return response
}

export async function isAuthenticatedClient() {
  if (typeof window === 'undefined') return false
  return !!localStorage.getItem('authToken')
}

export async function getUserProfile() {
  try {
    const response = await fetchWithAuthClient('/users/user/')
    if (!response.ok) {
      throw new Error('Failed to fetch user profile')
    }
    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching user profile:', error)
    throw error
  }
}

export async function updateUserProfile(data: FormData) {
  const response = await fetchWithAuthClient('/users/user/', {
    method: 'PUT',
    body: data,
  })
  return response.json()
}

// API endpoints
export async function getAnimeList(page = 1, limit = 20) {
  const response = await fetchWithAuthClient(`/anime/?page=${page}&limit=${limit}`)
  return response.json()
}

export async function getMangaList(page = 1, limit = 20) {
  const response = await fetchWithAuthClient(`/manga/?page=${page}&limit=${limit}`)
  return response.json()
}

export async function getAnimeDetails(id: string) {
  const response = await fetchWithAuthClient(`/anime/${id}/`)
  return response.json()
}

export async function getMangaDetails(id: string) {
  const response = await fetchWithAuthClient(`/manga/${id}/`)
  return response.json()
}

export async function getWatchlist(type: 'anime' | 'manga') {
  const response = await fetchWithAuthClient(`/users/watchlist/?type=${type}`)
  return response.json()
}

export async function addToWatchlist(contentId: string, type: 'anime' | 'manga') {
  const response = await fetchWithAuthClient('/users/watchlist/', {
    method: 'POST',
    body: JSON.stringify({ contentId, type }),
  })
  return response.json()
}

export async function removeFromWatchlist(contentId: string) {
  const response = await fetchWithAuthClient(`/users/watchlist/${contentId}/`, {
    method: 'DELETE',
  })
  return response.json()
}

// User-specific data fetching functions
export async function getUserContinueWatching() {
  return fetchWithAuthClient('/api/user/continue-watching')
}

export async function getUserHistory() {
  return fetchWithAuthClient('/api/user/history')
}

export async function getUserRecommendations() {
  return fetchWithAuthClient('/api/user/recommendations')
}

export async function getTrendingContent() {
  return fetchWithAuthClient('/api/trending')
}

export async function updateProgress(contentId: string, progress: number) {
  const response = await fetchWithAuthClient(`/users/progress/${contentId}/`, {
    method: 'PUT',
    body: JSON.stringify({ progress }),
  })
  return response.json()
} 