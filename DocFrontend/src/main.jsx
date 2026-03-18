// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import { BrowserRouter, Routes, Route } from 'react-router-dom'
// import App from './App.jsx'
// import Admin from './component/Admin.jsx'
// import Reader from './pages/Reader.jsx'
// import Officer from './pages/Officers.jsx'
// import CourtInfo from './component/CourtInfo.jsx'
// import DocumentDetail from './component/reader/DocumentDetail.jsx'
// import AuthCheck from './Api/Authcheck.jsx'

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <BrowserRouter>
//       <Routes>

//         <Route path='/' element={<App />} />
//         <Route path="/admin" element={<Admin />} />
//         <Route path="/Reader" element={<Reader />}/>
//         <Route path="/documents/:id" element={<DocumentDetail />} />
//         <Route path="/Officer" element={<Officer />}/>
//         <Route path="/court/:id" element={<CourtInfo />} />
//       </Routes>
//     </BrowserRouter>
//   </StrictMode>,
// )



import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import App from './App.jsx'
import Admin from './component/Admin.jsx'
import Reader from './pages/Reader.jsx'
import Officer from './pages/Officers.jsx'
import CourtInfo from './component/CourtInfo.jsx'
import DocumentDetail from './component/reader/DocumentDetail.jsx'
import AuthCheck from './Api/Authcheck.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>

        <Route path='/' element={<App/>} />

        <Route path="/admin" element={
          <AuthCheck>
            <Admin />
          </AuthCheck>
        } />

        <Route path="/Reader" element={
          <AuthCheck>
            <Reader />
          </AuthCheck>
        } />

        <Route path="/Officer" element={
          <AuthCheck>
            <Officer />
          </AuthCheck>
        } />

        <Route path="/documents/:id" element={
          <AuthCheck>
            <DocumentDetail />
          </AuthCheck>
        } />

        <Route path="/court/:id" element={
          <AuthCheck>
            <CourtInfo />
          </AuthCheck>
        } />

      </Routes>
    </BrowserRouter>
  </StrictMode>,
)