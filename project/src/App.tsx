import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HostDashboard from './components/HostDashboard';
import UploadPage from './components/UploadPage';
import GalleryWall from './components/GalleryWall';
import ModerationPage from './components/ModerationPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HostDashboard />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/gallery" element={<GalleryWall />} />
        <Route path="/moderation" element={<ModerationPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
