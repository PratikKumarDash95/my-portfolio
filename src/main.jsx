import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import App from './App.jsx'
import More from './more.jsx' 
import Footer from './footer.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<><App /><Footer /></>} />
        <Route path="/more" element={<><More /><Footer /></>} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
 