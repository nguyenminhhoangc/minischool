import getMe from '../../hook/getMe';
import getStatistics from '../../hook/getStatistics';

const Report = () => {
    const pageShellStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '18px'
    };

    const heroStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '16px',
        padding: '18px 20px',
        borderRadius: '16px',
        background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)',
        color: '#fff',
        boxShadow: '0 14px 30px rgba(124, 58, 237, 0.18)'
    };

    const titleStyle = {
        margin: 0,
        fontSize: '28px',
        lineHeight: 1.1
    };

    const subtitleStyle = {
        margin: '6px 0 0',
        opacity: 0.92
    };

    const statGridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px'
    };

    const statCardStyle = {
        padding: '18px',
        borderRadius: '16px',
        border: '1px solid #e5e7eb',
        background: '#fff',
        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)'
    };

    const statLabelStyle = {
        margin: '0 0 8px',
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        color: '#6b7280'
    };

    const statValueStyle = {
        margin: 0,
        fontSize: '28px',
        fontWeight: 800,
        color: '#111827'
    };

    const statHintStyle = {
        margin: '8px 0 0',
        color: '#4b5563'
    };

    const { data: currentUser } = getMe();
    const { data: stats } = getStatistics();

    // Redirect if student
    if (currentUser && currentUser.role === 'STUDENT') {
        return <div>Bạn không có quyền truy cập trang này</div>;
    }

    const isTeacher = currentUser?.role === 'TEACHER';
    const isAdmin = currentUser?.role === 'ADMIN';

    if (isTeacher) {
        return (
            <div style={pageShellStyle}>
                <div style={heroStyle}>
                    <div>
                        <h2 style={titleStyle}>Báo cáo của tôi</h2>
                        <p style={subtitleStyle}>Tổng quan nhanh về nhân viên và mức độ hoàn thành.</p>
                    </div>
                </div>
                <div style={statGridStyle}>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tổng số nhân viên của tôi</p>
                        <p style={statValueStyle}>{stats?.studentCount || 0}</p>
                        <p style={statHintStyle}>Nhân viên đang được quản lý trực tiếp.</p>
                    </div>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tỉ lệ hoàn thành</p>
                        <p style={statValueStyle}>{stats?.completionRate || 0}%</p>
                        <p style={statHintStyle}>Mức độ hoàn thành các khóa học hiện tại.</p>
                    </div>
                </div>
            </div>
        );
    }

    if (isAdmin) {
        return (
            <div style={pageShellStyle}>
                <div style={heroStyle}>
                    <div>
                        <h2 style={titleStyle}>Báo cáo hệ thống</h2>
                        <p style={subtitleStyle}>Toàn cảnh số liệu quản lý, nhân viên và khóa học.</p>
                    </div>
                </div>
                <div style={statGridStyle}>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tổng số quản lý</p>
                        <p style={statValueStyle}>{stats?.totalTeachers || 0}</p>
                    </div>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tổng số nhân viên</p>
                        <p style={statValueStyle}>{stats?.totalStudents || 0}</p>
                    </div>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tổng số khóa học</p>
                        <p style={statValueStyle}>{stats?.totalCourses || 0}</p>
                    </div>
                    <div style={statCardStyle}>
                        <p style={statLabelStyle}>Tỉ lệ hoàn thành khóa học</p>
                        <p style={statValueStyle}>{stats?.overallCompletionRate || 0}%</p>
                    </div>
                </div>
            </div>
        );
    }

    return <div>Đang tải...</div>;
};

export default Report;