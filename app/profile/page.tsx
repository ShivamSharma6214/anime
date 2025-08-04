'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import {
  ArrowLeft, Calendar, Clock, Edit, Film, Settings, RefreshCw,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MainNav } from '@/components/main-nav'
import { ContentCarousel } from '@/components/content-carousel'

interface UserProfile {
  id: number
  username: string
  email: string
  avatar?: string
  bio?: string
  date_joined?: string
}

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const loadProfile = async () => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : null

    if (!token) {
      const currentPath = window.location.pathname
      router.replace(`/auth/login?callbackUrl=${encodeURIComponent(currentPath)}&message=login_required`)
      return
    }

    try {
      const res = await fetch('https://server.animatrixx.in/users/user/', {
        method: 'GET',
        headers: {
          Authorization: `Token ${token}`,
        },
      })

      if (!res.ok) throw new Error('Failed to load profile')

      const data = await res.json()
      setProfile(data)
    } catch (err) {
      console.error(err)
      setError('Failed to load profile.')
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    if (mounted) {
      loadProfile()
    }
  }, [mounted])

  const handleRefresh = () => {
    setIsRefreshing(true)
    loadProfile()
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Unknown'
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    })
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <header className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
          <MainNav />
        </header>
        <div className="container py-8">
          <div>Loading...</div>
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-black text-white">
        <header className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
          <MainNav />
        </header>
        <div className="container py-8">
          <div className="text-destructive">{error}</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        <MainNav />
      </header>

      <main className="pt-16">
        <div className="relative">
          <div className="h-48 w-full bg-gradient-to-r from-pink-600 to-purple-600">
            <Image
              src="/placeholder.svg?height=400&width=1200"
              alt="Profile banner"
              fill
              className="object-cover mix-blend-overlay opacity-30"
            />
          </div>

          <div className="container relative -mt-20 px-4">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="relative">
                <Image
                  src="/placeholder.svg?height=160&width=160"
                  alt="Profile picture"
                  width={160}
                  height={160}
                  className="rounded-full border-4 border-black"
                />
                <Button size="icon" className="absolute bottom-2 right-2 rounded-full bg-pink-600 hover:bg-pink-700">
                  <Edit className="h-4 w-4" />
                </Button>
              </div>

              <div className="flex-1 pt-4 md:pt-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-3xl font-bold">{profile.username}</h1>
                    <p className="text-gray-400">@{profile.username}</p>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="border-zinc-700 hover:bg-zinc-800"
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                    >
                      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                      Refresh
                    </Button>
                    <Button variant="outline" className="border-zinc-700 hover:bg-zinc-800">
                      <Link href="/settings" className="flex items-center gap-2">
                        <Settings className="h-4 w-4" /> Settings
                      </Link>
                    </Button>
                    <Button className="bg-pink-600 hover:bg-pink-700">
                      <Link href="/" className="flex items-center gap-2">
                        <ArrowLeft className="h-4 w-4" /> Back to Home
                      </Link>
                    </Button>
                  </div>
                </div>

                <div className="flex gap-6 mt-6 text-sm text-gray-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Joined {formatDate(profile.date_joined)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>0 manga in reading list</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Film className="h-4 w-4" />
                    <span>0 favorites</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs stay for future usage */}
        <div className="container py-8">
          <Tabs defaultValue="reading" className="space-y-6">
            <TabsList>
              <TabsTrigger value="reading">Currently Reading</TabsTrigger>
              <TabsTrigger value="favorites">Favorites</TabsTrigger>
              <TabsTrigger value="bookmarks">Bookmarks</TabsTrigger>
            </TabsList>

            <TabsContent value="reading" className="space-y-8">
              <div className="text-center py-8 text-gray-400">
                No manga in your reading list yet
              </div>
            </TabsContent>

            <TabsContent value="favorites" className="space-y-8">
              <div className="text-center py-8 text-gray-400">
                No favorites yet
              </div>
            </TabsContent>

            <TabsContent value="bookmarks" className="space-y-8">
              <div className="text-center py-8 text-gray-400">
                No bookmarks yet
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
