import Link from "next/link"
import Image from "next/image"
import { Badge } from "@/components/ui/badge"
import type { MangaItem } from "@/lib/types"

interface MangaListProps {
  mangaList: MangaItem[]
}

export function MangaList({ mangaList }: MangaListProps) {
  if (!mangaList || mangaList.length === 0) {
    return <div>No manga available.</div>
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
      {mangaList
        .filter((manga) => manga.cover_image)
        .map((manga) => (
          <Link key={manga.id} href={`/manga/${manga.id}`} className="group">
            <div className="relative aspect-[2/3] overflow-hidden rounded-lg mb-2 bg-zinc-800">
              <Image
                src={manga.cover_image || "/placeholder.svg?height=400&width=300"}
                alt={manga.title}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, (max-width: 1280px) 20vw, 16vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                <div className="w-full">
                  <div className="flex justify-between items-center mb-1">
                    <Badge variant="outline" className="bg-pink-600/80 text-white border-0 text-xs">
                      {manga.status || "Unknown"}
                    </Badge>
                    <div className="text-xs font-medium">{manga.total_chapters || 0} Ch</div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(manga.tags?.slice(0, 2) || []).map((tag) => (
                      <Badge key={tag.id} variant="secondary" className="bg-black/50 text-xs">
                        {tag.title}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <h3 className="font-medium line-clamp-1">{manga.title}</h3>
          </Link>
        ))}
    </div>
  )
}
