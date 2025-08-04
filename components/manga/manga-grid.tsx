import Link from "next/link"
import Image from "next/image"
import { MangaItem } from "@/lib/types"

interface MangaGridProps {
  mangas: MangaItem[]
}

export function MangaGrid({ mangas }: MangaGridProps) {
  if (!mangas?.length) {
    return (
      <div className="text-gray-400 text-center py-8">
        No manga found in this list
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {mangas.map((manga) => (
        <Link
          key={manga.id}
          href={`/manga/${manga.id}`}
          className="group relative aspect-[2/3] overflow-hidden rounded-lg bg-zinc-900"
        >
          <Image
            src={manga.cover_image || "/placeholder.svg?height=400&width=300"}
            alt={manga.title}
            fill
            className="object-cover transition-transform group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="absolute bottom-0 p-4">
              <h3 className="text-sm font-medium text-white line-clamp-2">
                {manga.title}
              </h3>
              {manga.rating && (
                <p className="text-xs text-gray-300 mt-1">
                  Rating: {manga.rating.toFixed(1)}
                </p>
              )}
            </div>
          </div>
        </Link>
      ))}
    </div>
  )
} 