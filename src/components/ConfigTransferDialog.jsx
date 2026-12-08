import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { formatStreamCount } from '../i18n'
import { createShareCode, parseShareCode } from '../lib/shareCode'
import { CloseIcon, CopyIcon } from './Icons'

const ERROR_KEYS = {
  empty: 'transfer.errorEmpty',
  invalid: 'transfer.errorInvalid',
  version: 'transfer.errorVersion',
}

export function ConfigTransferDialog({ state, language, onClose, onImport, t }) {
  const dialogRef = useRef(null)
  const exportRef = useRef(null)
  const onCloseRef = useRef(onClose)
  const [importValue, setImportValue] = useState('')
  const [errorKey, setErrorKey] = useState(null)
  const [copyState, setCopyState] = useState(null)
  const [imported, setImported] = useState(null)
  const importErrorId = useId()
  const code = useMemo(() => createShareCode(state, language), [state, language])

  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined

    if (!dialog.open) dialog.showModal()

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // Only a user-initiated close (Escape) should reach the parent. Listening
    // to `close` instead would also catch the programmatic close that
    // StrictMode's effect cleanup performs, and would unmount the dialog right
    // after it opened.
    function handleCancel() {
      onCloseRef.current()
    }

    dialog.addEventListener('cancel', handleCancel)

    return () => {
      dialog.removeEventListener('cancel', handleCancel)
      document.body.style.overflow = previousOverflow
      if (dialog.open) dialog.close()
    }
  }, [])

  useEffect(() => {
    setCopyState(null)
  }, [code])

  function handleBackdropClick(event) {
    if (event.target === dialogRef.current) onClose()
  }

  async function handleCopy() {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code)
        setCopyState('copied')
        return
      }
    } catch {
      // Insecure contexts and denied permissions fall through to the manual path.
    }

    const field = exportRef.current
    if (field) {
      field.focus()
      field.select()

      try {
        if (document.execCommand('copy')) {
          setCopyState('copied')
          return
        }
      } catch {
        // Report the failure below.
      }
    }

    setCopyState('failed')
  }

  function handleImportChange(event) {
    setImportValue(event.target.value)
    if (errorKey) setErrorKey(null)
    if (imported) setImported(null)
  }

  function handleImport(event) {
    event.preventDefault()

    const result = parseShareCode(importValue)

    if (result.error) {
      setErrorKey(ERROR_KEYS[result.error] ?? ERROR_KEYS.invalid)
      setImported(null)
      return
    }

    if (state.streams.length > 0 && !window.confirm(t('transfer.confirm'))) {
      return
    }

    onImport(result)
    setImported({
      count: result.state.streams.length,
      language: result.language ?? language,
    })
    setErrorKey(null)
    setImportValue('')
  }

  const copyMessage =
    copyState === 'copied'
      ? t('transfer.copiedHint')
      : copyState === 'failed'
        ? t('transfer.copyFailed')
        : ''

  return (
    <dialog
      ref={dialogRef}
      className="code-dialog"
      aria-labelledby="code-dialog-title"
      onClick={handleBackdropClick}
    >
      <div className="code-dialog__inner">
        <header className="code-dialog__head">
          <div>
            <h2 id="code-dialog-title">{t('transfer.title')}</h2>
            <p>{t('transfer.subtitle')}</p>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label={t('transfer.close')}
            title={t('transfer.close')}
          >
            <CloseIcon />
          </button>
        </header>

        <section className="code-block" aria-labelledby="code-export-title">
          <div className="code-block__head">
            <h3 id="code-export-title">{t('transfer.exportTitle')}</h3>

            <button
              type="button"
              className="button button--ghost button--small"
              onClick={handleCopy}
            >
              <CopyIcon className="button__icon" />
              <span className="button__label">
                {copyState === 'copied'
                  ? t('transfer.copied')
                  : t('transfer.copy')}
              </span>
            </button>
          </div>

          <p className="code-block__hint">{t('transfer.exportHint')}</p>

          <textarea
            ref={exportRef}
            className="code-field code-field--code"
            value={code}
            rows={5}
            readOnly
            spellCheck={false}
            aria-label={t('transfer.exportAria')}
            onFocus={(event) => event.target.select()}
          />

          <p
            className={`code-block__status${
              copyState === 'failed' ? ' code-block__status--error' : ''
            }`}
            role="status"
            aria-live="polite"
          >
            {copyMessage}
          </p>
        </section>

        <form className="code-block" onSubmit={handleImport}>
          <h3>{t('transfer.importTitle')}</h3>
          <p className="code-block__hint">{t('transfer.importHint')}</p>

          <textarea
            className="code-field"
            value={importValue}
            onChange={handleImportChange}
            rows={3}
            autoFocus
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            placeholder={t('transfer.importPlaceholder')}
            aria-label={t('transfer.importAria')}
            aria-invalid={Boolean(errorKey)}
            aria-describedby={errorKey ? importErrorId : undefined}
          />

          {errorKey && (
            <p
              id={importErrorId}
              className="code-block__status code-block__status--error"
              role="alert"
            >
              {t(errorKey)}
            </p>
          )}

          <div className="code-block__actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={!importValue.trim()}
            >
              {t('transfer.import')}
            </button>
          </div>

          {imported && (
            <p
              className="code-block__status code-block__status--success"
              role="status"
            >
              {t('transfer.imported', {
                count: formatStreamCount(imported.language, imported.count),
              })}
            </p>
          )}
        </form>
      </div>
    </dialog>
  )
}
