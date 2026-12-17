import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import PlaceholderPage from './pages/PlaceholderPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tasks" element={<PlaceholderPage title="Tasks" />} />
        <Route path="/events" element={<PlaceholderPage title="Events" />} />
        <Route path="/finance" element={<PlaceholderPage title="Finance" />} />
        <Route path="/admin" element={<PlaceholderPage title="Admin" />} />
        <Route path="/profile" element={<PlaceholderPage title="Profile" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
