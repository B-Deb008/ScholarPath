import { useEffect, useRef, useState } from 'react'

import {
  getApplications,
  saveUniversity,
  updateApplication,
  deleteApplication,
} from './api'

export function useUniversityApplications(isLoggedIn) {
  const [savedUniversities, setSavedUniversities] = useState([])
  const [applications, setApplications] = useState({})
  const [applicationsLoading, setApplicationsLoading] = useState(false)
  const [applicationsError, setApplicationsError] = useState('')
  const [applicationsReady, setApplicationsReady] = useState(false)
  const [applicationsUpdating, setApplicationsUpdating] = useState(false)
  const [reloadCount, setReloadCount] = useState(0)

  const sessionVersion = useRef(0)
  const busy = useRef(false)

  useEffect(() => {
    const version = ++sessionVersion.current
    const controller = new AbortController()

    busy.current = false

    setSavedUniversities([])
    setApplications({})
    setApplicationsError('')
    setApplicationsReady(false)
    setApplicationsUpdating(false)
    setApplicationsLoading(Boolean(isLoggedIn))

    if (!isLoggedIn) return

    async function loadApplications() {
      try {
        const result = await getApplications(controller.signal)

        if (version !== sessionVersion.current) return

        const rows = Array.isArray(result.applications)
          ? result.applications
          : []

        const ids = []
        const details = {}

        rows.forEach((row) => {
          const id = String(row.university_id)

          ids.push(id)

          details[id] = {
            status: row.application_status || 'Interested',
            notes: row.notes || '',
            created_at: row.created_at,
            updated_at: row.updated_at,
          }
        })

        setSavedUniversities([...new Set(ids)])
        setApplications(details)
        setApplicationsReady(true)
      } catch (error) {
        if (
          error.name !== 'AbortError' &&
          version === sessionVersion.current
        ) {
          setApplicationsError(
            error.message || 'Unable to load your applications.'
          )
        }
      } finally {
        if (version === sessionVersion.current) {
          setApplicationsLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      sessionVersion.current += 1
      controller.abort()
    }
  }, [isLoggedIn, reloadCount])

  const toggleSavedUniversity = async (universityOrId) => {
    if (!isLoggedIn || busy.current) return false

    if (!applicationsReady) {
      window.alert(
        'Your university shortlist is not ready. Please try again.'
      )

      return false
    }

    const rawId =
      universityOrId && typeof universityOrId === 'object'
        ? universityOrId.id
        : universityOrId

    if (rawId == null || !String(rawId).trim()) {
      return false
    }

    const universityId = String(rawId).trim()
    const version = sessionVersion.current

    busy.current = true

    setApplicationsUpdating(true)
    setApplicationsError('')

    try {
      if (savedUniversities.includes(universityId)) {
        await deleteApplication(universityId)

        if (version !== sessionVersion.current) return false

        setSavedUniversities((previous) =>
          previous.filter((id) => id !== universityId)
        )

        setApplications((previous) => {
          const updated = { ...previous }

          delete updated[universityId]

          return updated
        })
      } else {
        await saveUniversity(universityId)

        if (version !== sessionVersion.current) return false

        setSavedUniversities((previous) => [
          universityId,
          ...previous.filter((id) => id !== universityId),
        ])

        setApplications((previous) => ({
          ...previous,
          [universityId]: {
            status: 'Interested',
            notes: '',
          },
        }))
      }

      return true
    } catch (error) {
      if (version === sessionVersion.current) {
        const message =
          error.message || 'Unable to update your university shortlist.'

        setApplicationsError(message)
        window.alert(message)
      }

      return false
    } finally {
      if (version === sessionVersion.current) {
        busy.current = false
        setApplicationsUpdating(false)
      }
    }
  }

  const updateUniversityApplication = async (
    universityId,
    updates
  ) => {
    if (
      !isLoggedIn ||
      !applicationsReady ||
      busy.current
    ) {
      return false
    }

    const id = String(universityId ?? '').trim()

    if (!savedUniversities.includes(id)) {
      return false
    }

    const allowedStatuses = [
      'Interested',
      'Preparing',
      'Applied',
      'Accepted',
      'Rejected',
    ]

    const payload = {}
    const localUpdates = {}

    if (updates.status !== undefined) {
      if (!allowedStatuses.includes(updates.status)) {
        window.alert('Invalid application status.')

        return false
      }

      payload.application_status = updates.status
      localUpdates.status = updates.status
    }

    if (updates.notes !== undefined) {
      if (typeof updates.notes !== 'string') {
        return false
      }

      payload.notes = updates.notes
      localUpdates.notes = updates.notes
    }

    if (Object.keys(payload).length === 0) {
      return false
    }

    const version = sessionVersion.current

    busy.current = true

    setApplicationsUpdating(true)
    setApplicationsError('')

    try {
      await updateApplication(id, payload)

      if (version !== sessionVersion.current) return false

      setApplications((previous) => ({
        ...previous,
        [id]: {
          ...previous[id],
          ...localUpdates,
        },
      }))

      return true
    } catch (error) {
      if (version === sessionVersion.current) {
        const message =
          error.message || 'Unable to update your application.'

        setApplicationsError(message)
        window.alert(message)
      }

      return false
    } finally {
      if (version === sessionVersion.current) {
        busy.current = false
        setApplicationsUpdating(false)
      }
    }
  }

  const reloadApplications = () => {
    if (!busy.current) {
      setReloadCount((previous) => previous + 1)
    }
  }

  return {
    savedUniversities,
    applications,
    applicationsLoading,
    applicationsError,
    applicationsReady,
    applicationsUpdating,
    toggleSavedUniversity,
    updateUniversityApplication,
    reloadApplications,
  }
}