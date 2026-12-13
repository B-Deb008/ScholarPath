
import { useEffect, useRef, useState } from 'react'
import * as pdfjs from 'pdfjs-dist'
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker

function PDFViewer({ url, onViewSources }) {
  const canvasRef = useRef(null)

  const [pdf, setPdf] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [scale, setScale] = useState(1.2)
  const [loading, setLoading] = useState(true)
  const [rendering, setRendering] = useState(false)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)

  useEffect(() => {
    let cancelled = false
    let loadingTask

    setPdf(null)
    setPageNumber(1)
    setTotalPages(0)
    setLoading(true)
    setError('')

    async function loadPdf() {
      try {
        const parsedUrl = new URL(url)

        if (parsedUrl.protocol !== 'https:') {
          throw new Error('Insecure PDF source')
        }

        loadingTask = pdfjs.getDocument({
          url,
          withCredentials: false,
          isEvalSupported: false,
        })

        const document = await loadingTask.promise

        if (cancelled) return

        setPdf(document)
        setTotalPages(document.numPages)
      } catch (err) {
        if (cancelled) return

        console.error('PDF loading error:', err)

        setError(
          'This PDF could not be loaded inside ScholarPath. The academic source may restrict embedded access, require authentication, or provide an unavailable link.'
        )
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadPdf()

    return () => {
      cancelled = true

      if (loadingTask) {
        loadingTask.destroy().catch(() => {})
      }
    }
  }, [url, retryCount])

  useEffect(() => {
    if (!pdf || !canvasRef.current) return

    let cancelled = false
    let renderTask

    async function renderPage() {
      setRendering(true)

      try {
        const page = await pdf.getPage(pageNumber)

        if (cancelled) return

        const canvas = canvasRef.current
        const context = canvas.getContext('2d')

        const viewport = page.getViewport({
          scale,
        })

        const outputScale = Math.min(
          window.devicePixelRatio || 1,
          2
        )

        canvas.width = Math.floor(
          viewport.width * outputScale
        )

        canvas.height = Math.floor(
          viewport.height * outputScale
        )

        canvas.style.width =
          `${viewport.width}px`

        canvas.style.height =
          `${viewport.height}px`

        renderTask = page.render({
          canvasContext: context,
          viewport,
          transform:
            outputScale !== 1
              ? [
                  outputScale,
                  0,
                  0,
                  outputScale,
                  0,
                  0,
                ]
              : undefined,
        })

        await renderTask.promise
      } catch (err) {
        if (
          cancelled ||
          err.name === 'RenderingCancelledException'
        ) {
          return
        }

        console.error('PDF rendering error:', err)

        setError(
          'This PDF page could not be displayed. Please retry or choose another reading source.'
        )
      } finally {
        if (!cancelled) {
          setRendering(false)
        }
      }
    }

    renderPage()

    return () => {
      cancelled = true

      if (renderTask) {
        renderTask.cancel()
      }
    }
  }, [pdf, pageNumber, scale])

  const buttonStyle = {
    border: '1px solid #ded5cf',
    borderRadius: '7px',
    background: '#ffffff',
    color: '#19283D',
    padding: '8px 12px',
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
  }

  const primaryButtonStyle = {
    ...buttonStyle,
    background: '#702D40',
    borderColor: '#702D40',
    color: '#ffffff',
  }

  const disabledStyle = {
    opacity: 0.4,
    cursor: 'not-allowed',
  }

  const previousPage = () => {
    setPageNumber((previous) =>
      Math.max(1, previous - 1)
    )
  }

  const nextPage = () => {
    setPageNumber((previous) =>
      Math.min(totalPages, previous + 1)
    )
  }

  const zoomIn = () => {
    setScale((previous) =>
      Math.min(
        2.5,
        Number((previous + 0.2).toFixed(2))
      )
    )
  }

  const zoomOut = () => {
    setScale((previous) =>
      Math.max(
        0.6,
        Number((previous - 0.2).toFixed(2))
      )
    )
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        width: '100%',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
        background: '#e9e5e1',
        fontFamily: 'inherit',
      }}
    >
      {!loading && !error && pdf && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            padding: '12px 16px',
            background: '#faf8f5',
            borderBottom: '1px solid #ded5cf',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <button
              type="button"
              onClick={previousPage}
              disabled={pageNumber <= 1}
              style={{
                ...buttonStyle,
                ...(pageNumber <= 1
                  ? disabledStyle
                  : {}),
              }}
              aria-label="Previous page"
            >
              ←
            </button>

            <span
              style={{
                fontSize: '13px',
                color: '#19283D',
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              Page {pageNumber} of {totalPages}
            </span>

            <button
              type="button"
              onClick={nextPage}
              disabled={pageNumber >= totalPages}
              style={{
                ...buttonStyle,
                ...(pageNumber >= totalPages
                  ? disabledStyle
                  : {}),
              }}
              aria-label="Next page"
            >
              →
            </button>
          </div>

          <div
            style={{
              width: '1px',
              height: '26px',
              background: '#ded5cf',
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <button
              type="button"
              onClick={zoomOut}
              disabled={scale <= 0.6}
              style={{
                ...buttonStyle,
                ...(scale <= 0.6
                  ? disabledStyle
                  : {}),
              }}
              aria-label="Zoom out"
            >
              −
            </button>

            <span
              style={{
                minWidth: '48px',
                textAlign: 'center',
                fontSize: '13px',
                color: '#19283D',
                fontWeight: 600,
              }}
            >
              {Math.round(scale * 100)}%
            </span>

            <button
              type="button"
              onClick={zoomIn}
              disabled={scale >= 2.5}
              style={{
                ...buttonStyle,
                ...(scale >= 2.5
                  ? disabledStyle
                  : {}),
              }}
              aria-label="Zoom in"
            >
              +
            </button>

            <button
              type="button"
              onClick={() => setScale(1.2)}
              style={buttonStyle}
            >
              Reset zoom
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div
          role="status"
          aria-live="polite"
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '30px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#f1e5e9',
              color: '#702D40',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '16px',
              fontSize: '24px',
            }}
          >
            ◷
          </div>

          <h3 style={{ color: '#19283D' }}>
            Preparing your publication
          </h3>

          <p
            style={{
              color: '#655b58',
              fontSize: '14px',
              lineHeight: 1.7,
              maxWidth: '420px',
            }}
          >
            ScholarPath is retrieving the PDF from
            its academic source. Larger publications
            may take a little longer to load.
          </p>
        </div>
      )}

      {error && !loading && (
        <div
          role="alert"
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            overflow: 'auto',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: '480px',
              padding: '28px',
              background: '#faf8f5',
              border: '1px solid #ded5cf',
              borderRadius: '16px',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                fontSize: '32px',
                color: '#702D40',
                marginBottom: '12px',
              }}
            >
              <svg
                width="42"
                height="42"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 3h9l5 5v13H6Z" />
                <path d="M14 3v6h6" />
                <path d="M13 12v4" />
                <path d="M13 19h.01" />
              </svg>
            </div>

            <h3
              style={{
                color: '#19283D',
                margin: '0 0 12px',
              }}
            >
              Unable to display this PDF
            </h3>

            <p
              style={{
                fontSize: '14px',
                color: '#655b58',
                lineHeight: 1.7,
              }}
            >
              {error}
            </p>

            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '10px',
                marginTop: '20px',
              }}
            >
              <button
                type="button"
                style={primaryButtonStyle}
                onClick={onViewSources}
              >
                View other sources
              </button>

              <button
                type="button"
                style={buttonStyle}
                onClick={() =>
                  setRetryCount(
                    (previous) => previous + 1
                  )
                }
              >
                Retry PDF
              </button>
            </div>

            <p
              style={{
                fontSize: '12px',
                color: '#756b67',
                marginTop: '18px',
              }}
            >
              You can also visit the original
              publication from the reading options.
            </p>
          </div>
        </div>
      )}

      {!loading && !error && pdf && (
        <div
          aria-busy={rendering}
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            padding: '24px',
          }}
        >
          {rendering && (
            <div
              role="status"
              style={{
                textAlign: 'center',
                fontSize: '12px',
                color: '#655b58',
                marginBottom: '10px',
              }}
            >
              Rendering page...
            </div>
          )}

          <div
            style={{
              width: 'max-content',
              minWidth: '100%',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <canvas
              ref={canvasRef}
              aria-label={`PDF page ${pageNumber}`}
              style={{
                display: 'block',
                background: '#ffffff',
                boxShadow:
                  '0 4px 20px rgba(25, 40, 61, 0.12)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default PDFViewer
