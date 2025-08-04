"use client"

import Link from "next/link"
import Image from "next/image"
import { ChevronRight, Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ContentCarousel } from "@/components/content-carousel"
import { MainNav } from "@/components/main-nav"
import { Footer } from "@/components/footer"
import { useEffect, useState } from "react"
import type { ContentItem } from "@/lib/types"

// Validation function for ContentItem
function isValidContentItem(item: any): item is ContentItem {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'number' &&
    typeof item.title === 'string' &&
    (item.type === 'anime' || item.type === 'manga')
  );
}

// Validation function for content arrays
function validateContentItems(items: any[]): ContentItem[] {
  return items.filter(item => isValidContentItem(item));
}

export default function Home() {
  const [homeData, setHomeData] = useState<{
    featuredAnime: {
      title: string;
      description: string;
      image: string;
    } | null;
    continueWatching: ContentItem[];
    popularManga: ContentItem[];
    trending: ContentItem[];
  }>({
    featuredAnime: null,
    continueWatching: [],
    popularManga: [],
    trending: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchHomeData() {
      setLoading(true);
      try {
        const token = localStorage.getItem("authToken"); // Adjust this key if you use a different one

        const res = await fetch("https://server.animatrixx.in/api/home/", {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Failed to fetch home data: ${res.status} ${res.statusText}`);
        }

        const data = await res.json();
        console.log("Raw home data:", data);

        const validatedData = {
          featuredAnime: data.featuredAnime || null,
          continueWatching: validateContentItems(data.continueWatching || []),
          popularManga: validateContentItems(data.popularManga || []),
          trending: validateContentItems(data.trending || [])
        };

        console.log("Validated home data:", validatedData);
        setHomeData(validatedData);
      } catch (error) {
        console.error("Error fetching home data:", error);
        setError(error instanceof Error ? error.message : "Failed to load content. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchHomeData();
  }, []);

  const featuredContent = homeData.featuredAnime || {
    title: "My Neighbour Totoro",
    description: "",
    image: "/placeholder.svg",
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500">{error}</div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-black text-white">
      <header className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        <MainNav />
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative h-[80vh] w-full">
          <Image
            src={featuredContent.image || "/placeholder.svg"}
            alt={featuredContent.title}
            fill
            className="object-cover brightness-50"
            priority
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
          <div className="absolute bottom-0 left-0 p-8 md:p-16 space-y-4 max-w-3xl">
            <div className="flex items-center gap-2 mb-2">
              <Image
                src="/placeholder.svg?height=60&width=60"
                alt="Cat logo"
                width={40}
                height={40}
                className="rounded-full"
              />
              <span className="text-pink-400 font-bold">Animatrixx ORIGINALS</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold">{featuredContent.title}</h1>
            <p className="text-lg md:text-xl text-gray-200 max-w-2xl">{featuredContent.description}</p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Button size="lg" className="bg-pink-600 hover:bg-pink-700">
                <Play className="mr-2 h-5 w-5" /> Play
              </Button>
              <Button size="lg" variant="outline" className="border-white/20 bg-white/10 hover:bg-white/20">
                More Info
              </Button>
            </div>
          </div>
        </section>

        {/* Content Sections */}
        <section className="container px-4 py-8 space-y-8 mx-auto">
          <ContentCarousel title="Continue Watching" items={homeData.continueWatching} />
          <ContentCarousel title="Popular Manga" items={homeData.popularManga} />
          <ContentCarousel title="Trending Now" items={homeData.trending} />
        </section>
      </main>

      <Footer />
    </div>
  )
}
