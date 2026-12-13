import { useEffect, useRef, useState } from 'react'

import {
  getSavedScholarships,
  saveScholarship,
  updateSavedScholarship,
  deleteSavedScholarship,
} from './api'

const allowedStatuses = [
  'Interested',
  'Preparing',
  'Applied',
  'Accepted',
  'Rejected',
]

function normalizeScholarship(record) {
  if (!record || !record.scholarship_id) {
    return null
  }

  const scholarshipData =
    record.scholarship_data &&
    typeof record.scholarship_data === 'object'
      ? record.scholarship_data
      : {}

  return {
    ...scholarshipData,

    id: String(record.scholarship_id),

    title:
      record.title ||
      scholarshipData.title ||
      'Untitled scholarship',

    applicationStatus: allowedStatuses.includes(
      record.application_status
    )
      ? record.application_status
      : 'Interested',

    notes:
      typeof record.notes === 'string'
        ? record.notes
        : '',

    createdAt: record.created_at || null,

    updatedAt: record.updated_at || null,
  }
}

export default function useSavedScholarships(userId) {
  const [savedScholarships, setSavedScholarships] =
    useState([])

  const [scholarshipsLoading, setScholarshipsLoading] =
    useState(false)

  const [scholarshipsError, setScholarshipsError] =
    useState('')

  const [scholarshipsReady, setScholarshipsReady] =
    useState(false)

  const [scholarshipsUpdating, setScholarshipsUpdating] =
    useState(false)

  const [reloadCount, setReloadCount] = useState(0)

  const [loadedUserId, setLoadedUserId] = useState(null)

  const sessionVersionRef = useRef(0)

  const busyRef = useRef(false)

  const activeUserId =
    userId == null ? null : String(userId)

  useEffect(() => {
    const sessionVersion =
      ++sessionVersionRef.current

    const controller = new AbortController()

    busyRef.current = false

    setSavedScholarships([])
    setScholarshipsError('')
    setScholarshipsReady(false)
    setScholarshipsUpdating(false)
    setLoadedUserId(null)

    if (!activeUserId) {
      setScholarshipsLoading(false)

      return () => {
        controller.abort()
        sessionVersionRef.current++
      }
    }

    setScholarshipsLoading(true)

    async function loadScholarships() {
      try {
        const response = await getSavedScholarships(
          controller.signal
        )

        if (
          controller.signal.aborted ||
          sessionVersion !== sessionVersionRef.current
        ) {
          return
        }

        const records = Array.isArray(
          response.scholarships
        )
          ? response.scholarships
          : []

        const normalizedScholarships = records
          .map(normalizeScholarship)
          .filter(Boolean)

        setSavedScholarships(normalizedScholarships)

        setLoadedUserId(activeUserId)

        setScholarshipsReady(true)

      } catch (error) {
        if (
          error.name === 'AbortError' ||
          controller.signal.aborted ||
          sessionVersion !== sessionVersionRef.current
        ) {
          return
        }

        setScholarshipsError(
          error.message ||
            'Unable to load saved scholarships.'
        )

        setScholarshipsReady(false)

      } finally {
        if (
          !controller.signal.aborted &&
          sessionVersion === sessionVersionRef.current
        ) {
          setScholarshipsLoading(false)
        }
      }
    }

    loadScholarships()

    return () => {
      controller.abort()

      sessionVersionRef.current++
    }
  }, [activeUserId, reloadCount])

  const accountReady =
    activeUserId !== null &&
    loadedUserId === activeUserId &&
    scholarshipsReady

  function isScholarshipSaved(scholarshipId) {
    if (!accountReady) return false

    const id = String(scholarshipId ?? '')

    return savedScholarships.some(
      (scholarship) => scholarship.id === id
    )
  }

  async function toggleSavedScholarship(scholarship) {
    if (
      !accountReady ||
      scholarshipsLoading ||
      busyRef.current
    ) {
      return false
    }

    if (
      !scholarship ||
      typeof scholarship !== 'object' ||
      !scholarship.id
    ) {
      setScholarshipsError(
        'Invalid scholarship information.'
      )

      return false
    }

    const scholarshipId = String(scholarship.id)

    const alreadySaved = isScholarshipSaved(
      scholarshipId
    )

    const sessionVersion =
      sessionVersionRef.current

    busyRef.current = true

    setScholarshipsUpdating(true)

    setScholarshipsError('')

    try {
      if (alreadySaved) {
        await deleteSavedScholarship(scholarshipId)

        if (
          sessionVersion !== sessionVersionRef.current
        ) {
          return false
        }

        setSavedScholarships((previous) =>
          previous.filter(
            (item) => item.id !== scholarshipId
          )
        )

      } else {
        const response = await saveScholarship(
          scholarship
        )

        if (
          sessionVersion !== sessionVersionRef.current
        ) {
          return false
        }

        const savedScholarship = normalizeScholarship(
          response.scholarship
        )

        if (!savedScholarship) {
          throw new Error(
            'Invalid saved scholarship response.'
          )
        }

        setSavedScholarships((previous) => [
          savedScholarship,
          ...previous.filter(
            (item) => item.id !== scholarshipId
          ),
        ])
      }

      return true

    } catch (error) {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        setScholarshipsError(
          error.message ||
            'Unable to update saved scholarships.'
        )
      }

      return false

    } finally {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        busyRef.current = false

        setScholarshipsUpdating(false)
      }
    }
  }

  async function updateScholarshipApplication(
    scholarshipId,
    updates
  ) {
    if (
      !accountReady ||
      scholarshipsLoading ||
      busyRef.current
    ) {
      return false
    }

    const id = String(scholarshipId ?? '').trim()

    if (!isScholarshipSaved(id)) {
      setScholarshipsError(
        'Saved scholarship not found.'
      )

      return false
    }

    if (!updates || typeof updates !== 'object') {
      return false
    }

    const validUpdates = {}

    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        'status'
      )
    ) {
      if (!allowedStatuses.includes(updates.status)) {
        setScholarshipsError(
          'Invalid application status.'
        )

        return false
      }

      validUpdates.status = updates.status
    }

    if (
      Object.prototype.hasOwnProperty.call(
        updates,
        'notes'
      )
    ) {
      if (
        typeof updates.notes !== 'string' ||
        updates.notes.length > 10000
      ) {
        setScholarshipsError(
          'Please enter valid scholarship notes.'
        )

        return false
      }

      validUpdates.notes = updates.notes
    }

    if (Object.keys(validUpdates).length === 0) {
      return false
    }

    const sessionVersion =
      sessionVersionRef.current

    busyRef.current = true

    setScholarshipsUpdating(true)

    setScholarshipsError('')

    try {
      const response = await updateSavedScholarship(
        id,
        validUpdates
      )

      if (
        sessionVersion !== sessionVersionRef.current
      ) {
        return false
      }

      const updatedScholarship = normalizeScholarship(
        response.scholarship
      )

      if (!updatedScholarship) {
        throw new Error(
          'Invalid scholarship update response.'
        )
      }

      setSavedScholarships((previous) =>
        previous.map((scholarship) =>
          scholarship.id === id
            ? updatedScholarship
            : scholarship
        )
      )

      return true

    } catch (error) {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        setScholarshipsError(
          error.message ||
            'Unable to update scholarship application.'
        )
      }

      return false

    } finally {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        busyRef.current = false

        setScholarshipsUpdating(false)
      }
    }
  }

  async function removeSavedScholarship(
    scholarshipId
  ) {
    if (
      !accountReady ||
      scholarshipsLoading ||
      busyRef.current
    ) {
      return false
    }

    const id = String(scholarshipId ?? '').trim()

    if (!isScholarshipSaved(id)) {
      setScholarshipsError(
        'Saved scholarship not found.'
      )

      return false
    }

    const sessionVersion =
      sessionVersionRef.current

    busyRef.current = true

    setScholarshipsUpdating(true)

    setScholarshipsError('')

    try {
      await deleteSavedScholarship(id)

      if (
        sessionVersion !== sessionVersionRef.current
      ) {
        return false
      }

      setSavedScholarships((previous) =>
        previous.filter(
          (scholarship) => scholarship.id !== id
        )
      )

      return true

    } catch (error) {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        setScholarshipsError(
          error.message ||
            'Unable to remove saved scholarship.'
        )
      }

      return false

    } finally {
      if (
        sessionVersion === sessionVersionRef.current
      ) {
        busyRef.current = false

        setScholarshipsUpdating(false)
      }
    }
  }

  function reloadSavedScholarships() {
    if (
      busyRef.current ||
      scholarshipsLoading ||
      !activeUserId
    ) {
      return
    }

    setScholarshipsReady(false)

    setReloadCount((previous) => previous + 1)
  }

  function clearScholarshipsError() {
    setScholarshipsError('')
  }

  const visibleScholarships = accountReady
    ? savedScholarships
    : []

  const savedScholarshipIds = visibleScholarships.map(
    (scholarship) => scholarship.id
  )

  return {
    savedScholarships: visibleScholarships,

    savedScholarshipIds,

    scholarshipsLoading:
      scholarshipsLoading ||
      (
        activeUserId !== null &&
        loadedUserId !== activeUserId &&
        !scholarshipsError
      ),

    scholarshipsError:
      activeUserId !== null
        ? scholarshipsError
        : '',

    scholarshipsReady: accountReady,

    scholarshipsUpdating:
      accountReady && scholarshipsUpdating,

    isScholarshipSaved,

    toggleSavedScholarship,

    updateScholarshipApplication,

    removeSavedScholarship,

    reloadSavedScholarships,

    clearScholarshipsError,
  }
}