import { useEffect, useRef, useState } from 'react'

import {
  getSavedPapers,
  savePaper,
  deleteSavedPaper,
  updateSavedPaper,
} from './api'

import { researchPapers } from '../features/Research/papers'

function normalizePaperId(id) {
  const curatedPaper = researchPapers.find(
    (paper) => String(paper.id) === String(id)
  )

  return curatedPaper ? curatedPaper.id : String(id)
}

export function useResearchLibrary(isLoggedIn) {
  const [savedPapers, setSavedPapers] = useState([])
  const [savedPaperDetails, setSavedPaperDetails] = useState({})
  const [libraryDetails, setLibraryDetails] = useState({})
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [libraryError, setLibraryError] = useState('')
  const [libraryReady, setLibraryReady] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  const sessionVersion = useRef(0)
  const busy = useRef(false)

  useEffect(() => {
    const version = ++sessionVersion.current
    const controller = new AbortController()

    busy.current = false

    setSavedPapers([])
    setSavedPaperDetails({})
    setLibraryDetails({})
    setLibraryError('')
    setLibraryReady(false)
    setLibraryLoading(isLoggedIn)

    if (!isLoggedIn) {
      return
    }

    async function loadLibrary() {
      try {
        const result = await getSavedPapers(controller.signal)

        if (version !== sessionVersion.current) return

        const rows = Array.isArray(result.papers)
          ? result.papers
          : []

        const ids = []
        const papers = {}
        const details = {}

        rows.forEach((row) => {
          const id = normalizePaperId(row.paper_id)

          ids.push(id)

          papers[id] = {
            ...row.paper_data,
            id,
            title: row.title,
          }

          details[id] = {
            reading_status: row.reading_status || 'To Read',
            notes: row.notes || '',
            collection_name: row.collection_name || '',
          }
        })

        setSavedPapers([...new Set(ids)])
        setSavedPaperDetails(papers)
        setLibraryDetails(details)
        setLibraryReady(true)
      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          version === sessionVersion.current
        ) {
          setLibraryError(
            error.message || 'Unable to load your library.'
          )
        }
      } finally {
        if (version === sessionVersion.current) {
          setLibraryLoading(false)
        }
      }
    }

    loadLibrary()

    return () => {
      sessionVersion.current += 1
      controller.abort()
    }
  }, [isLoggedIn, reloadCount])

  const toggleSavedPaper = async (paperOrId) => {
    if (!isLoggedIn || busy.current) return false

    if (!libraryReady) {
      window.alert(
        'Your library is not ready. Please reload your library.'
      )
      return false
    }

    const suppliedPaper =
      paperOrId && typeof paperOrId === 'object'
        ? paperOrId
        : null

    const rawId = suppliedPaper
      ? suppliedPaper.id
      : paperOrId

    if (rawId === undefined || rawId === null) {
      return false
    }

    const paperId = normalizePaperId(rawId)
    const version = sessionVersion.current

    busy.current = true
    setLibraryError('')

    try {
      if (savedPapers.includes(paperId)) {
        await deleteSavedPaper(paperId)

        if (version !== sessionVersion.current) return false

        setSavedPapers((previous) =>
          previous.filter((id) => id !== paperId)
        )

        setSavedPaperDetails((previous) => {
          const updated = { ...previous }
          delete updated[paperId]
          return updated
        })

        setLibraryDetails((previous) => {
          const updated = { ...previous }
          delete updated[paperId]
          return updated
        })
      } else {
        const paper =
          suppliedPaper ||
          researchPapers.find(
            (item) => String(item.id) === String(paperId)
          ) ||
          savedPaperDetails[paperId]

        if (!paper || !paper.title) {
          throw new Error(
            'Research paper information could not be found.'
          )
        }

        const normalizedPaper = {
          ...paper,
          id: paperId,
        }

        await savePaper(normalizedPaper)

        if (version !== sessionVersion.current) return false

        setSavedPapers((previous) => [
          ...new Set([...previous, paperId]),
        ])

        setSavedPaperDetails((previous) => ({
          ...previous,
          [paperId]: normalizedPaper,
        }))

        setLibraryDetails((previous) => ({
          ...previous,
          [paperId]: {
            reading_status: 'To Read',
            notes: '',
            collection_name: '',
          },
        }))
      }

      return true
    } catch (error) {
      if (version === sessionVersion.current) {
        const message =
          error.message || 'Unable to update your library.'

        setLibraryError(message)
        window.alert(message)
      }

      return false
    } finally {
      if (version === sessionVersion.current) {
        busy.current = false
      }
    }
  }

  const updateLibraryPaper = async (paperId, updates) => {
    if (
      !isLoggedIn ||
      !libraryReady ||
      busy.current
    ) {
      return false
    }

    const id = normalizePaperId(paperId)
    const version = sessionVersion.current

    if (!savedPapers.includes(id)) return false

    busy.current = true
    setLibraryError('')

    try {
      await updateSavedPaper(id, updates)

      if (version !== sessionVersion.current) return false

      setLibraryDetails((previous) => ({
        ...previous,
        [id]: {
          ...previous[id],
          ...updates,
        },
      }))

      return true
    } catch (error) {
      if (version === sessionVersion.current) {
        const message =
          error.message || 'Unable to update paper details.'

        setLibraryError(message)
        window.alert(message)
      }

      return false
    } finally {
      if (version === sessionVersion.current) {
        busy.current = false
      }
    }
  }

  const reloadLibrary = () => {
    if (!busy.current) {
      setReloadCount((previous) => previous + 1)
    }
  }

  return {
    savedPapers,
    savedPaperDetails,
    libraryDetails,
    libraryLoading,
    libraryError,
    libraryReady,
    toggleSavedPaper,
    updateLibraryPaper,
    reloadLibrary,
  }
}