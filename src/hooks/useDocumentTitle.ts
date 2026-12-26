import { useEffect } from "react"
import { appName } from "../config"

// Sets the browser tab's text, e.g. "Courses · Lectify", so open tabs and
// the phone's history list say which page each one is.
// Without a title it shows just "Lectify".
export function useDocumentTitle(title?: string | null) {
  useEffect(() => {
    document.title = title ? `${title} · ${appName}` : appName
  }, [title])
}
