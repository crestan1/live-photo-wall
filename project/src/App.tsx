import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HostDashboard from './components/HostDashboard';
import UploadPage from './components/UploadPage';
import GalleryWall from './components/GalleryWall';
import ModerationPage from './components/ModerationPage';
import SocialsPage from './components/AdminDashboard'; // Import your new socials page

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Your main domain now shows your socials and portfolio */}
        <Route path="/" element={<SocialsPage />} />
        
        {/* Your event control hub moves here */}
        <Route path="/admin" element={<HostDashboard />} />
        
        {/* Event routes stay exactly the same */}
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/gallery" element={<GalleryWall />} />
        <Route path="/moderation" element={<ModerationPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;