"use client"

import { useSearchParams } from "next/navigation"
import { MangaList } from "./manga-list"
import { MangaSearch } from "./manga-search"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface MangaListWrapperProps {
  mangaList: any[]
  hasNextPage: boolean
  currentPage: number
}

export function MangaListWrapper({ mangaList, hasNextPage, currentPage }: MangaListWrapperProps) {
  const searchParams = useSearchParams()
  const searchTerm = searchParams.get("search") || ""

  // Pagination URLs
  const prevPage = currentPage > 1 ? currentPage - 1 : 1
  const nextPage = hasNextPage ? currentPage + 1 : currentPage

  return (
    <>
      {/* Search - Client Component */}
      <MangaSearch initialSearch={searchTerm} />

      <Tabs defaultValue="all" className="mb-8">
        <TabsList className="bg-zinc-900 border-b border-zinc-800 p-0 h-auto w-full justify-start rounded-none overflow-x-auto">
          <TabsTrigger
            value="all"
            className="py-3 px-6 rounded-none data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-pink-500 data-[state=active]:shadow-none"
          >
            All Manga
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {mangaList.length === 0 ? (
            <p className="text-center">No manga found.</p>
          ) : (
            <>
              <MangaList mangaList={mangaList} />
              <div className="flex gap-4 justify-center mt-8">
                <Link
                  href={`/manga?page=${prevPage}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ''}`}
                  passHref
                >
                  <Button disabled={currentPage === 1} variant="outline">
                    Previous
                  </Button>
                </Link>
                <Link
                  href={`/manga?page=${nextPage}${searchTerm ? `&search=${encodeURIComponent(searchTerm)}` : ''}`}
                  passHref
                >
                  <Button disabled={!hasNextPage} variant="outline">
                    Next
                  </Button>
                </Link>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </>
  )
} 