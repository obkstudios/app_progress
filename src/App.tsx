import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import SignUp from './pages/SignUp'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Home from './pages/Home'
import Student from './pages/Student'
import Contributor from './pages/Contributor'
import Landing from './pages/Landing'
import Courses from './pages/Courses'
import NoteView from './pages/NoteView'
import RecordLecture from './pages/RecordLecture'
import ReviewNotes from './pages/ReviewNotes'
import DashLayout from './components/DashLayout'
import RequireAuth from './components/RequireAuth'
import RequireContributor from './components/RequireContributor'
import Loader from './components/Loader'

// lazy = downloaded only when a topic is opened. The maths and markdown code
// is large, and the landing and login pages shouldn't have to wait for it.
const TopicView = lazy(() => import('./pages/TopicView'))


function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path='/' element={<Landing />} />
      <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<SignUp />} />
      <Route path='/forgot-password' element={<ForgotPassword />} />
      <Route path='/reset-password' element={<ResetPassword />} />

      {/* Everything below needs a logged-in user */}
      <Route element={<RequireAuth />}>
        {/* /home decides where to send you after login */}
        <Route path='/home' element={<Home />} />

        <Route element={<DashLayout />}>
          {/* Student pages (contributors can use these too) */}
          <Route path='/student' element={<Student />} />
          <Route path='/courses' element={<Courses />} />
          <Route path='/topics/:topicId' element={<Suspense fallback={<Loader />}><TopicView /></Suspense>} />
          {/* Old lecture notes: only linked from the contributor pages until Phase D */}
          <Route path='/notes/:noteId' element={<NoteView />} />

          {/* Contributor-only pages */}
          <Route element={<RequireContributor />}>
            <Route path='/contributor' element={<Contributor />} />
            <Route path='/contributor/record' element={<RecordLecture />} />
            <Route path='/contributor/review/:recordingId' element={<ReviewNotes />} />
          </Route>
        </Route>
      </Route>

      {/* Unknown URL: back to the landing page */}
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  )
}
export default App
