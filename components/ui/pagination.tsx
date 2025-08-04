"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface PaginationProps {
  currentPage: number
  totalPages: number
  baseUrl: string
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
  const maxVisiblePages = 5
  const startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
  const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

  return (
    <div className="flex items-center justify-center gap-2">
      <Link
        href={`${baseUrl}page=${currentPage - 1}`}
        passHref
      >
        <Button
          variant="outline"
          size="icon"
          disabled={currentPage === 1}
          className="bg-zinc-900 border-zinc-800"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
      </Link>

      {startPage > 1 && (
        <>
          <Link href={`${baseUrl}page=1`} passHref>
            <Button
              variant="outline"
              className="bg-zinc-900 border-zinc-800"
            >
              1
            </Button>
          </Link>
          {startPage > 2 && <span className="px-2">...</span>}
        </>
      )}

      {pages.slice(startPage - 1, endPage).map((page) => (
        <Link
          key={page}
          href={`${baseUrl}page=${page}`}
          passHref
        >
          <Button
            variant={currentPage === page ? "default" : "outline"}
            className={currentPage === page ? "bg-pink-600" : "bg-zinc-900 border-zinc-800"}
          >
            {page}
          </Button>
        </Link>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="px-2">...</span>}
          <Link href={`${baseUrl}page=${totalPages}`} passHref>
            <Button
              variant="outline"
              className="bg-zinc-900 border-zinc-800"
            >
              {totalPages}
            </Button>
          </Link>
        </>
      )}

      <Link
        href={`${baseUrl}page=${currentPage + 1}`}
        passHref
      >
        <Button
          variant="outline"
          size="icon"
          disabled={currentPage === totalPages}
          className="bg-zinc-900 border-zinc-800"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  )
}
