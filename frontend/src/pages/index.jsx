import Layout from "./Layout.jsx";

import Home from "./Home";

import Apply from "./Apply";

import ApplicationSuccess from "./ApplicationSuccess";

import AdminDashboard from "./AdminDashboard";

import ManageStudents from "./ManageStudents";

import AttendanceManagement from "./AttendanceManagement";

import StudentDashboard from "./StudentDashboard";

import CheckInOut from "./CheckInOut";

import Examinations from "./Examinations";

import AdminSettings from "./AdminSettings";

import AdminExams from "./AdminExams";

import AdminLibrary from "./AdminLibrary";

import ApplicationStatus from "./ApplicationStatus";

import Administrators from "./Administrators";

import StudentDetails from "./StudentDetails";

import CourseMates from "./CourseMates";

import Announcements from "./Announcements";

import Inbox from "./Inbox";

import AdminAnnouncements from "./AdminAnnouncements";

import AdminMessages from "./AdminMessages";

import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';

const PAGES = {
    
    Home: Home,
    
    Apply: Apply,
    
    ApplicationSuccess: ApplicationSuccess,
    
    AdminDashboard: AdminDashboard,
    
    ManageStudents: ManageStudents,
    
    AttendanceManagement: AttendanceManagement,
    
    StudentDashboard: StudentDashboard,
    
    CheckInOut: CheckInOut,
    
    Examinations: Examinations,
    
    AdminSettings: AdminSettings,
    
    AdminExams: AdminExams,
    
    AdminLibrary: AdminLibrary,
    
    ApplicationStatus: ApplicationStatus,
    
    Administrators: Administrators,
    
    StudentDetails: StudentDetails,
    
    CourseMates: CourseMates,
    
    Announcements: Announcements,
    
    Inbox: Inbox,
    
    AdminAnnouncements: AdminAnnouncements,
    
    AdminMessages: AdminMessages,
    
}

function _getCurrentPage(url) {
    if (url.endsWith('/')) {
        url = url.slice(0, -1);
    }
    let urlLastPart = url.split('/').pop();
    if (urlLastPart.includes('?')) {
        urlLastPart = urlLastPart.split('?')[0];
    }

    const pageName = Object.keys(PAGES).find(page => page.toLowerCase() === urlLastPart.toLowerCase());
    return pageName || Object.keys(PAGES)[0];
}

// Create a wrapper component that uses useLocation inside the Router context
function PagesContent() {
    const location = useLocation();
    const currentPage = _getCurrentPage(location.pathname);
    
    return (
        <Layout currentPageName={currentPage}>
            <Routes>            
                
                    <Route path="/" element={<Home />} />
                
                
                <Route path="/Home" element={<Home />} />
                
                <Route path="/Apply" element={<Apply />} />
                
                <Route path="/ApplicationSuccess" element={<ApplicationSuccess />} />
                
                <Route path="/AdminDashboard" element={<AdminDashboard />} />
                
                <Route path="/ManageStudents" element={<ManageStudents />} />
                
                <Route path="/AttendanceManagement" element={<AttendanceManagement />} />
                
                <Route path="/StudentDashboard" element={<StudentDashboard />} />
                
                <Route path="/CheckInOut" element={<CheckInOut />} />
                
                <Route path="/Examinations" element={<Examinations />} />
                
                <Route path="/AdminSettings" element={<AdminSettings />} />
                
                <Route path="/AdminExams" element={<AdminExams />} />
                
                <Route path="/AdminLibrary" element={<AdminLibrary />} />
                
                <Route path="/ApplicationStatus" element={<ApplicationStatus />} />
                
                <Route path="/Administrators" element={<Administrators />} />
                
                <Route path="/StudentDetails" element={<StudentDetails />} />
                
                <Route path="/CourseMates" element={<CourseMates />} />
                
                <Route path="/Announcements" element={<Announcements />} />
                
                <Route path="/Inbox" element={<Inbox />} />
                
                <Route path="/AdminAnnouncements" element={<AdminAnnouncements />} />
                
                <Route path="/AdminMessages" element={<AdminMessages />} />
                
            </Routes>
        </Layout>
    );
}

export default function Pages() {
    return (
        <Router>
            <PagesContent />
        </Router>
    );
}