import { User } from "@/lib/types"
import { getUserMangaInteractions } from "./manga-interactions"

// Get user profile
export async function getUserProfile(userId: string): Promise<User | null> {
  try {
    console.log('Fetching user profile for ID:', userId)
    const token = localStorage.getItem('authToken')
    if (!token) {
      console.error('No auth token found')
      throw new Error('No authentication token found')
    }

    // Using the correct API endpoint that works in Postman
    const response = await fetch(`https://server.animatrixx.in/users/user/`, {
      headers: {
        'Authorization': `Token ${token}`
      }
    })

    if (!response.ok) {
      console.error('Failed to fetch user profile:', response.status, response.statusText)
      throw new Error('Failed to fetch user profile')
    }

    const data = await response.json()
    console.log('User profile data:', data)
    return data
  } catch (error) {
    console.error('Error fetching user profile:', error)
    return null
  }
}

// Update user profile
export async function updateUserProfile(userId: string, profileData: Partial<User>): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/${userId}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify(profileData)
    })

    return response.ok
  } catch (error) {
    console.error('Error updating user profile:', error)
    return false
  }
}

// Update user avatar
export async function updateUserAvatar(userId: string, avatarFile: File): Promise<boolean> {
  try {
    const formData = new FormData()
    formData.append('avatar', avatarFile)

    const response = await fetch(`https://server.animatrixx.in/api/users/${userId}/avatar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: formData
    })

    return response.ok
  } catch (error) {
    console.error('Error updating user avatar:', error)
    return false
  }
}

// Get user settings
export async function getUserSettings(userId: string): Promise<any> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/${userId}/settings`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      }
    })

    if (!response.ok) {
      throw new Error('Failed to fetch user settings')
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching user settings:', error)
    return null
  }
}

// Update user settings
export async function updateUserSettings(userId: string, settings: any): Promise<boolean> {
  try {
    const response = await fetch(`https://server.animatrixx.in/api/users/${userId}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('authToken')}`
      },
      body: JSON.stringify(settings)
    })

    return response.ok
  } catch (error) {
    console.error('Error updating user settings:', error)
    return false
  }
}

// Fetch and store all user data
export async function fetchAndStoreUserData(): Promise<{
  profile: User | null;
  mangaData: {
    bookmarks: any[];
    favorites: any[];
    reading: any[];
    history: any[];
  };
}> {
  try {
    console.log('Starting to fetch and store user data...')
    const token = localStorage.getItem('authToken')
    if (!token) {
      console.error('No auth token found')
      throw new Error('No authentication token found')
    }

    // Get user profile first
    const profileResponse = await fetch(`https://server.animatrixx.in/users/user/`, {
      headers: {
        'Authorization': `Token ${token}`
      }
    })

    if (!profileResponse.ok) {
      throw new Error('Failed to fetch user profile')
    }

    const profile = await profileResponse.json()
    console.log('Fetched profile:', profile)

    // Get manga interactions
    const mangaResponse = await fetch(`https://server.animatrixx.in/api/users/manga-interactions`, {
      headers: {
        'Authorization': `Token ${token}`
      }
    })

    if (!mangaResponse.ok) {
      throw new Error('Failed to fetch manga interactions')
    }

    const mangaData = await mangaResponse.json()
    console.log('Fetched manga data:', mangaData)

    // Store the data
    const dataToStore = {
      profile,
      mangaData,
      lastUpdated: new Date().toISOString()
    }
    console.log('Storing data:', dataToStore)
    localStorage.setItem('userData', JSON.stringify(dataToStore))

    return { profile, mangaData }
  } catch (error) {
    console.error('Error fetching user data:', error)
    return {
      profile: null,
      mangaData: {
        bookmarks: [],
        favorites: [],
        reading: [],
        history: []
      }
    }
  }
}

// Get stored user data
export function getStoredUserData() {
  const storedData = localStorage.getItem('userData')
  if (!storedData) return null
  
  try {
    return JSON.parse(storedData)
  } catch (error) {
    console.error('Error parsing stored user data:', error)
    return null
  }
}

// Clear stored user data
export function clearStoredUserData() {
  localStorage.removeItem('userData')
} 