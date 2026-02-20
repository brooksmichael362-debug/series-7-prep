import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { GameProvider } from './context/GameContext'
import TopBar from './components/TopBar'
import BottomNav from './components/BottomNav'
import Home from './pages/Home'
import TopicMap from './pages/TopicMap'
import Lesson from './pages/Lesson'
import Exam from './pages/Exam'
import Flashcards from './pages/Flashcards'
import Profile from './pages/Profile'

function AppLayout() {
  return (
    <div className="min-h-screen bg-[#131F24] flex flex-col">
      <TopBar />
      <main className="flex-1 pt-14 pb-20 overflow-y-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/learn" element={<TopicMap />} />
          <Route path="/lesson/:chapterId" element={<Lesson />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="/flashcards" element={<Flashcards />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}

function App() {
  return (
    <GameProvider>
      <Router>
        <AppLayout />
      </Router>
    </GameProvider>
  )
}

export default App
