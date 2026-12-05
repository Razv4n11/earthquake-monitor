import { Routes, Route } from "react-router-dom"
//import { SavedEventsProvider } from "./hooks/useSavedEvents"
import AppLayout from "./components/AppLayout"
import DashboardPage from "./pages/DashboardPage"
// import EventDetailPage from "./pages/EventDetailPage"
// import SavedPage from "./pages/SavedPage"
// import AboutPage from "./pages/AboutPage"
// import NotFoundPage from "./pages/NotFoundPage"

import './App.css'

function App() {

  return (
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          {/* 
          <Route path="event/:id" element={<EventDetailPage />} />
          <Route path="saved" element={<SavedPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="*" element={<NotFoundPage />} /> */}
        </Route>
      </Routes>
  )
}

export default App
