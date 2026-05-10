import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Login from './components/login-page/login';
import Home from './components/home-page/home';
import Report from './components/outLet/report';
import CoursePage from './components/outLet/course-page';
import CertificatePage from './components/outLet/certificate-page';
import LearningPage from './components/outLet/learning-page';
import CreateCoursePage from './components/outLet/create-course-page';
import TeacherPage from './components/outLet/teacher-page';
import StudentPage from './components/outLet/student-page';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />}>
          <Route
            index
            element={
              <div style={{ padding: '20px', textAlign: 'center' }}>
                <h2 style={{ margin: '0 0 20px 0' }}>Trang chủ</h2>
                <img src="https://cdn.tgdd.vn/2021/12/CookDish/bo-dung-cu-pha-tra-sua-giup-ban-pha-che-tra-sua-de-dang-hon-avt-1200x676-1.jpg" alt="Trang chủ" style={{ width: '80%', borderRadius: '8px' }} />
              </div>
            }
          />
          <Route path="courses" element={<CoursePage />} />
          <Route path="certificates" element={<CertificatePage />} />
          <Route path="learning" element={<LearningPage />} />
          <Route path="create-course" element={<CreateCoursePage />} />
          <Route path="report" element={<Report />} />
          <Route path="teachers" element={<TeacherPage />} />
          <Route path="students" element={<StudentPage />} />
        </Route>
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
