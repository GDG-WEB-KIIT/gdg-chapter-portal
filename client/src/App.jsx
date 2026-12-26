import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import HomePage from './pages/HomePage.jsx'
import NotFoundPage from './pages/NotFoundPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'

function Placeholder({ title }) {
  return (
    <section className="space-y-2">
      <h1 className="text-page-heading font-bold text-neutral-text">{title}</h1>
      <p className="text-body text-neutral-muted">
        {title} page will be implemented in a later issue.
      </p>
    </section>
  )
}

// Pages that should show the navbar and sidebar go inside the <Layout /> route.
// Full-screen pages (like login or 404) go outside it.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/tasks" element={<Placeholder title="Tasks" />} />
        <Route path="/events" element={<Placeholder title="Events" />} />
        <Route path="/finance" element={<Placeholder title="Finance" />} />
        <Route path="/admin" element={<Placeholder title="Admin" />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
