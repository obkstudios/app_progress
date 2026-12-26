// A centred spinner used while data is loading.
// It waits a moment before appearing (the fade-in delay), so fast loads
// never flash a spinner at all.
function Loader({ label = "Loading…" }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-3 py-24 text-primary/55 [animation:fade-in_0.3s_ease_0.25s_both]">
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-primary/10 border-t-accent" aria-hidden="true"></span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  )
}

export default Loader
