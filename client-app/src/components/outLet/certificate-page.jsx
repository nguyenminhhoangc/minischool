import getCompletedCourses from '../../hook/getCompletedCourses';

const CertificatePage = () => {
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
        background: 'linear-gradient(135deg, #163b64 0%, #1f6feb 100%)',
        color: '#fff',
        boxShadow: '0 14px 30px rgba(31, 111, 235, 0.18)'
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

    const counterStyle = {
        minWidth: '120px',
        padding: '12px 14px',
        borderRadius: '14px',
        background: 'rgba(255,255,255,0.12)',
        border: '1px solid rgba(255,255,255,0.18)',
        textAlign: 'right'
    };

    const listGridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
        gap: '16px'
    };

    const courseCardStyle = {
        padding: '18px',
        borderRadius: '16px',
        border: '1px solid #e5e7eb',
        background: '#fff',
        boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)'
    };

    const courseNameStyle = {
        margin: '0 0 10px',
        fontSize: '18px',
        fontWeight: 700,
        color: '#111827'
    };

    const badgeRowStyle = {
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
        marginBottom: '12px'
    };

    const badgeStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        padding: '6px 10px',
        borderRadius: '999px',
        fontSize: '12px',
        fontWeight: 700,
        background: '#e8f1ff',
        color: '#1f6feb'
    };

    const metaTextStyle = {
        margin: 0,
        color: '#4b5563',
        lineHeight: 1.6
    };

    const emptyStateStyle = {
        padding: '22px',
        borderRadius: '16px',
        border: '1px dashed #cbd5e1',
        background: '#f8fafc',
        color: '#475569',
        textAlign: 'center'
    };

    const { data, isLoading, error } = getCompletedCourses();
    const courses = data?.courses || [];

    if (isLoading) {
        return <div>Đang tải...</div>;
    }

    return (
        <div style={pageShellStyle}>
            <div style={heroStyle}>
                <div>
                    <h2 style={titleStyle}>Chứng chỉ</h2>
                    <p style={subtitleStyle}>Danh sách khóa học đã hoàn thành của bạn.</p>
                </div>
                <div style={counterStyle}>
                    <div style={{ fontSize: '12px', opacity: 0.85 }}>Đã hoàn thành</div>
                    <div style={{ fontSize: '28px', fontWeight: 800 }}>{courses.length}</div>
                </div>
            </div>

            {error && <p>{error.message}</p>}
            {courses.length > 0 ? (
                <div style={listGridStyle}>
                    {courses.map((course) => (
                        <div key={course._id} style={courseCardStyle}>
                            <div style={badgeRowStyle}>
                                <span style={badgeStyle}>Hoàn thành</span>
                                <span style={{ ...badgeStyle, background: '#ecfdf5', color: '#047857' }}>{course.code || 'N/A'}</span>
                            </div>
                            <h3 style={courseNameStyle}>{course.name || 'N/A'}</h3>
                            <p style={metaTextStyle}>{course.title || 'Không có tiêu đề'}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={emptyStateStyle}>Chưa có khóa học nào đã hoàn thành.</div>
            )}
        </div>
    );
};

export default CertificatePage;
