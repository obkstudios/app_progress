// The topic page's columns on wide screens (Tailwind classes):
//   lg  (1024px+)  contents | notes
//   xl  (1280px+)  contents | notes | study column
//   min-[88rem] (1408px+) and 2xl (1536px+): the same, with wider side columns
// The step bar (StepBar.tsx) and the page (TopicView.tsx) both use it, so
// the bar's dividers line up exactly with the columns underneath.
export const SHEET_COLUMNS = "lg:grid-cols-[17rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_18.5rem] min-[88rem]:grid-cols-[18.5rem_minmax(0,1fr)_20rem] 2xl:grid-cols-[20rem_minmax(0,1fr)_23rem]"
