import { MangaItem } from "@/lib/types"
import { fetchMangaListSSR } from "@/lib/data"
import { MainNav } from "@/components/main-nav"
import { Footer } from "@/components/footer"
import { MangaListWrapper } from "@/components/manga/manga-list-wrapper"

export default async function MangaListPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  // Get the page and search parameters
  const page = searchParams?.page
  const search = searchParams?.search

  // Parse the page number, defaulting to 1 if invalid
  const currentPage = page && !Array.isArray(page) ? parseInt(page) : 1
  
  // Get the search term, defaulting to empty string if not present
  const searchTerm = search && !Array.isArray(search) ? search : ""
  
  let data
  try {
    // Pass both page and search term to the API
    data = await fetchMangaListSSR(currentPage, searchTerm)
  } catch (error) {
    console.error("Error fetching manga:", error)
    data = { results: [], next: null }
  }
  
  const filteredMangaList = data.results
  const hasNextPage = !!data.next

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <header className="fixed top-0 z-50 w-full bg-gradient-to-b from-black/80 to-transparent backdrop-blur-sm">
        <MainNav />
      </header>

      <main className="flex-1 pt-16">
        <div className="container px-4 py-8 mx-auto">
          <h1 className="text-3xl font-bold mb-6">Manga Library</h1>
          
          <MangaListWrapper 
            mangaList={filteredMangaList}
            hasNextPage={hasNextPage}
            currentPage={currentPage}
          />
        </div>
      </main>

      <Footer />
    </div>
  )
}
