import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthPage } from './pages/auth-page'
import { DashboardPage } from './pages/dashboard-page'
import { HomePage } from './pages/home-page'
import { PlaceholderPage } from './pages/placeholder-page'

function App() { return <BrowserRouter><Routes><Route path="/" element={<HomePage />} /><Route path="/login" element={<AuthPage mode="login" />} /><Route path="/signup" element={<AuthPage mode="signup" />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/dashboard/events" element={<PlaceholderPage title="Events" />} /><Route path="/dashboard/participants" element={<PlaceholderPage title="Participants" />} /><Route path="/dashboard/insights" element={<PlaceholderPage title="Insights" />} /><Route path="/dashboard/settings" element={<PlaceholderPage title="Settings" />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes></BrowserRouter> }

export default App
