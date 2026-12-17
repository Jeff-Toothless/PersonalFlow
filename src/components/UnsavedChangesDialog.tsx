export function UnsavedChangesDialog({ onKeepEditing, onDiscard }: { onKeepEditing: () => void; onDiscard: () => void }) {
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/45 p-4" role="presentation">
      <section className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" role="alertdialog" aria-modal="true" aria-labelledby="unsaved-title" aria-describedby="unsaved-message">
        <h2 id="unsaved-title" className="text-xl font-bold text-ink">Unsaved Changes</h2>
        <p id="unsaved-message" className="mt-3 leading-6 text-slate-600">You have unsaved changes.<br />Do you want to discard them?</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" className="btn-secondary" onClick={onKeepEditing} autoFocus>Keep Editing</button>
          <button type="button" className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700" onClick={onDiscard}>Discard Changes</button>
        </div>
      </section>
    </div>
  )
}
