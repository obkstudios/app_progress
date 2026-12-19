import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/Login'
import SignUp from './pages/SignUp'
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


function App() {
  return (
    <Routes>
      {/* Public pages */}
      <Route path='/' element={<Landing />} />
      <Route path='/login' element={<Login />} />
      <Route path='/signup' element={<SignUp />} />

      {/* Everything below needs a logged-in user */}
      <Route element={<RequireAuth />}>
        {/* /home decides where to send you after login */}
        <Route path='/home' element={<Home />} />

        <Route element={<DashLayout />}>
          {/* Student pages (contributors can use these too) */}
          <Route path='/student' element={<Student />} />
          <Route path='/courses' element={<Courses />} />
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
