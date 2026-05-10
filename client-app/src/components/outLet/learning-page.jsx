import getStudentCourses from '../../hook/getStudentCourses';

const LearningPage = () => {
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
        background: 'linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%)',
        color: '#fff',
        boxShadow: '0 14px 30px rgba(45, 106, 79, 0.18)'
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
        background: '#e9f5ee',
        color: '#2d6a4f'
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

    const { data, isLoading, error } = getStudentCourses();
    const courses = data?.courses || [];

    if (isLoading) {
        return <div>Đang tải...</div>;
    }

    return (
        <div style={pageShellStyle}>
            <div style={heroStyle}>
                <div>
                    <h2 style={titleStyle}>Các khóa đang học</h2>
                    <p style={subtitleStyle}>Theo dõi nhanh những khóa học bạn đang tham gia.</p>
                </div>
                <div style={counterStyle}>
                    <div style={{ fontSize: '12px', opacity: 0.85 }}>Đang học</div>
                    <div style={{ fontSize: '28px', fontWeight: 800 }}>{courses.length}</div>
                </div>
            </div>

            {error && <p>{error.message}</p>}
            {courses.length > 0 ? (
                <div style={listGridStyle}>
                    {courses.map((course) => (
                        <div key={course._id} style={courseCardStyle}>
                            <div style={badgeRowStyle}>
                                <span style={badgeStyle}>Đang học</span>
                                <span style={{ ...badgeStyle, background: '#eef2ff', color: '#4338ca' }}>{course.code || 'N/A'}</span>
                            </div>
                            <h3 style={courseNameStyle}>{course.name || 'N/A'}</h3>
                            <p style={metaTextStyle}>{course.title || 'Không có tiêu đề'}</p>
                        </div>
                    ))}
                </div>
            ) : (
                <div style={emptyStateStyle}>Bạn chưa tham gia khóa học nào.</div>
            )}
        </div>
    );
};

export default LearningPage;
