import { lazy, Suspense } from 'react'
import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { PublicFrame } from './components/PublicFrame'
import { Shell } from './components/Shell'
import { Adapt } from './pages/Adapt'
import { Claims } from './pages/Claims'
import { Design } from './pages/Design'
import { Envision } from './pages/Envision'
import { Explore } from './pages/Explore'
import { Frame } from './pages/Frame'
import { Home } from './pages/Home'
import { Landing } from './pages/Landing'
import { NewProject } from './pages/NewProject'
import { Report } from './pages/Report'
import { Scan } from './pages/Scan'

const MapPage = lazy(() => import('./pages/MapPage').then((module) => ({ default: module.MapPage })))
import { Settings } from './pages/Settings'
import { useApp } from './state/app-context'

function RequireSession() {
  const { state, project } = useApp()
  if (!state.session || !project) return <Navigate to="/" replace />
  return <Outlet />
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route
        path="/claims"
        element={
          <PublicFrame>
            <Claims canRecord={false} />
          </PublicFrame>
        }
      />
      <Route element={<RequireSession />}>
        <Route element={<Shell />}>
          <Route path="/project" element={<Home />} />
          <Route path="/project/new" element={<NewProject />} />
          <Route path="/project/frame" element={<Frame />} />
          <Route path="/project/scan" element={<Scan />} />
          <Route
            path="/project/map"
            element={
              <Suspense fallback={<p className="lede">Opening the systems map…</p>}>
                <MapPage />
              </Suspense>
            }
          />
          <Route path="/project/explore" element={<Explore />} />
          <Route path="/project/envision" element={<Envision />} />
          <Route path="/project/design" element={<Design />} />
          <Route path="/project/adapt" element={<Adapt />} />
          <Route path="/project/claims" element={<Claims canRecord />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/report" element={<Report />} />
        </Route>
      </Route>
      <Route
        path="*"
        element={
          <PublicFrame>
            <h1 className="serif text-4xl">This page is not in the pilot.</h1>
            <p className="mt-3">
              <Link className="text-link" to="/">
                Return to the entrance
              </Link>
            </p>
          </PublicFrame>
        }
      />
    </Routes>
  )
}
