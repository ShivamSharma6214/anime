import { MangaItem } from "@/lib/types"

interface MangaInteraction {
  mangaId: number
  userId: string
  type: 'bookmark' | 'like' | 'read'
  progress?: number
  lastReadChapter?: number
  timestamp: string
}

// Get user's manga interactions
export async function getUserMangaInteractions(): Promise<{
  bookmarks: MangaItem[]
  favorites: MangaItem[]
  reading: MangaItem[]
  history: MangaItem[]
}> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/manga-interactions`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch manga interactions')
    }

    const data = await response.json()
    return data
  } catch (error) {
    console.error('Error fetching manga interactions:', error)
    return {
      bookmarks: [],
      favorites: [],
      reading: [],
      history: []
    }
  }
}

// Bookmark a manga
export async function bookmarkManga(mangaId: number): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/bookmarks/${mangaId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
    })
    return response.ok
  } catch (error) {
    console.error('Error bookmarking manga:', error)
    return false
  }
}

// Like a manga
export async function likeManga(mangaId: number): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/favorites/${mangaId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
    })
    return response.ok
  } catch (error) {
    console.error('Error liking manga:', error)
    return false
  }
}

// Update reading progress
export async function updateReadingProgress(
  mangaId: number,
  chapterNumber: number,
  progress: number
): Promise<boolean> {
  try {
    // First update the reading progress
    const progressResponse = await fetch(`https://server.animatrixx.in/api/users/reading-progress`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify({
        mangaId,
        chapterNumber,
        progress
      })
    })

    if (!progressResponse.ok) {
      console.error('Failed to update reading progress:', await progressResponse.text())
      return false
    }

    // Then update the reading list
    const readingListResponse = await fetch(`https://server.animatrixx.in/api/users/reading-list`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify({
        mangaId,
        chapterNumber,
        progress
      })
    })

    if (!readingListResponse.ok) {
      console.error('Failed to update reading list:', await readingListResponse.text())
      return false
    }

    return true
  } catch (error) {
    console.error('Error updating reading progress:', error)
    return false
  }
}

// Check if manga is bookmarked
export async function isMangaBookmarked(mangaId: number): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/bookmarks/${mangaId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })
    const data = await response.json()
    return data.isBookmarked
  } catch (error) {
    console.error('Error checking bookmark status:', error)
    return false
  }
}

// Check if manga is liked
export async function isMangaLiked(mangaId: number): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/favorites/${mangaId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })
    const data = await response.json()
    return data.isLiked
  } catch (error) {
    console.error('Error checking like status:', error)
    return false
  }
}

// Get reading progress
export async function getReadingProgress(mangaId: number): Promise<{
  chapterNumber: number
  progress: number
} | null> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/reading-progress/${mangaId}`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      return null
    }

    return await response.json()
  } catch (error) {
    console.error('Error getting reading progress:', error)
    return null
  }
}

export async function getUserBookmarks(): Promise<MangaItem[]> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/manga-interactions`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch bookmarks')
    }

    const data = await response.json()
    return data.bookmarks || []
  } catch (error) {
    console.error('Error fetching bookmarks:', error)
    return []
  }
}

export async function getUserFavorites(): Promise<MangaItem[]> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/manga-interactions`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch favorites')
    }

    const data = await response.json()
    return data.favorites || []
  } catch (error) {
    console.error('Error fetching favorites:', error)
    return []
  }
}

export async function getUserReadingList(): Promise<MangaItem[]> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/manga-interactions`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch reading list')
    }

    const data = await response.json()
    return data.reading || []
  } catch (error) {
    console.error('Error fetching reading list:', error)
    return []
  }
}

export async function getUserHistory(): Promise<MangaItem[]> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/history`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })
    const data = await response.json()
    return data.results || []
  } catch (error) {
    console.error('Error fetching history:', error)
    return []
  }
} 