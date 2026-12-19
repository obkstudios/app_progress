// A centred spinner used while data is loading.
function Loader({ label = "Loading…" }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-primary/60">
      <span className="h-8 w-8 animate-spin rounded-full border-4 border-primary/15 border-t-accent"></span>
      <p className="text-sm">{label}</p>
    </div>
  )
}

export default Loader
