import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import Safe from './Safe.tsx'
createRoot(document.getElementById('root')!).render(
  <StrictMode><Safe><App /></Safe></StrictMode>,
)