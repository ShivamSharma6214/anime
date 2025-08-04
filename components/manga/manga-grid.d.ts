import type { MangaItem } from "../../lib/types"
import type { ReactElement } from "react"

export interface MangaGridProps {
  mangas: MangaItem[]
}

export function MangaGrid(props: MangaGridProps): ReactElement 