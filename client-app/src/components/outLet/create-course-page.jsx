import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import createCourse from '../../hook/createCourse';
import getTeachers from '../../hook/getTeachers';
import getMe from '../../hook/getMe';

const CreateCoursePage = () => {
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

    const badgeStyle = {
        minWidth: '132px',
        padding: '12px 14px',
        borderRadius: '14px',
        background: 'rgba(255,255,255,0.12)',
        border: '1px solid rgba(255,255,255,0.18)',
        textAlign: 'right'
    };

    const popupOverlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    };

    const popupPanelStyle = {
        background: '#fff',
        border: '1px solid #e5e7eb',
        borderRadius: '16px',
        padding: '24px',
        maxWidth: '720px',
        width: '92%',
        maxHeight: '85vh',
        overflowY: 'auto',
        position: 'relative',
        boxShadow: '0 14px 30px rgba(15, 23, 42, 0.12)'
    };

    const closeButtonStyle = {
        position: 'absolute',
        top: '12px',
        right: '12px',
        width: '32px',
        height: '32px',
        border: 'none',
        borderRadius: '50%',
        background: '#f3f3f3',
        cursor: 'pointer',
        fontSize: '18px',
        lineHeight: '32px'
    };

    const actionButtonRowStyle = {
        marginTop: '18px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
    };

    const formGridStyle = {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '14px 16px',
        marginTop: '14px'
    };

    const fieldBlockStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    };

    const fullWidthFieldStyle = {
        gridColumn: '1 / -1'
    };

    const fieldInputStyle = {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #d0d7de',
        outline: 'none',
        boxSizing: 'border-box'
    };

    const formCardStyle = {
        padding: '18px',
        borderRadius: '16px',
        border: '1px solid #e5e7eb',
        background: '#fafafa'
    };

    const primaryButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#1f6feb',
        color: '#fff'
    };

    const navigate = useNavigate();
    const { data: currentUser } = getMe();
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        title: '',
        content: '',
        teacherId: ''
    });
    const [message, setMessage] = useState('');
    const { mutateAsync: addCourse } = createCourse();
    const { data: teachersData } = getTeachers();
    const teachers = teachersData?.teachers || [];

    useEffect(() => {
        if (currentUser?.role === 'TEACHER') {
            setFormData(prev => ({
                ...prev,
                teacherId: currentUser?.teacherId || ''
            }));
        }
    }, [currentUser]);


    if (currentUser && currentUser.role === 'STUDENT') {
        return <div>Bạn không có quyền truy cập trang này</div>;
    }

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!formData.name || !formData.code || !formData.title || !formData.content || !formData.teacherId) {
            setMessage('Vui lòng điền đầy đủ thông tin');
            return;
        }

        try {
            await addCourse(formData);
            setMessage('Tạo khóa học thành công');
            setFormData({
                name: '',
                code: '',
                title: '',
                content: '',
                teacherId: currentUser?.role === 'TEACHER' ? currentUser._id : ''
            });
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    const isTeacher = currentUser?.role === 'TEACHER';
    const isAdmin = currentUser?.role === 'ADMIN';

    return (
        <div style={pageShellStyle}>
            <div style={heroStyle}>
                <div>
                    <h2 style={titleStyle}>Tạo khóa học</h2>
                    <p style={subtitleStyle}>Nhập thông tin và tạo khóa học mới theo đúng cấu trúc chuẩn.</p>
                </div>
                <div style={badgeStyle}>
                    <div style={{ fontSize: '12px', opacity: 0.85 }}>Trạng thái</div>
                    <div style={{ fontSize: '18px', fontWeight: 800 }}>Mở form</div>
                </div>
            </div>

            {message && <div>{message}</div>}
            <div style={popupOverlayStyle}>
                <div style={{ ...popupPanelStyle, maxWidth: '760px' }}>
                    <button type="button" onClick={() => navigate('/home/courses')} style={closeButtonStyle}>×</button>
                    <form onSubmit={handleSubmit}>
                        <div style={formCardStyle}>
                            <div style={formGridStyle}>
                                <div style={fieldBlockStyle}>
                                    <label>Tên khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="name" type="text" placeholder="Nhập tên khóa học" value={formData.name} onChange={handleChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Mã khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="code" type="text" placeholder="Nhập mã khóa học" value={formData.code} onChange={handleChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Tiêu đề <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="title" type="text" placeholder="Nhập tiêu đề" value={formData.title} onChange={handleChange} required />
                                </div>
                                {isAdmin && (
                                    <div style={fieldBlockStyle}>
                                        <label>Quản lý <span style={{ color: 'red' }}>*</span></label>
                                        <select style={fieldInputStyle} name="teacherId" value={formData.teacherId} onChange={handleChange} required>
                                            <option value="">Chọn Quản lý</option>
                                            {teachers.map((teacher) => (
                                                <option key={teacher._id} value={teacher._id}>
                                                    {teacher.userID?.name || 'N/A'}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                )}
                                {isTeacher && (
                                    <div style={fieldBlockStyle}>
                                        <label>Quản lý <span style={{ color: 'red' }}>*</span></label>
                                        <input style={fieldInputStyle} type="text" value={currentUser?.name || ''} disabled placeholder="Khóa học của bạn" />
                                    </div>
                                )}
                                <div style={{ ...fieldBlockStyle, ...fullWidthFieldStyle }}>
                                    <label>Nội dung <span style={{ color: 'red' }}>*</span></label>
                                    <textarea
                                        style={{ ...fieldInputStyle, minHeight: '140px', resize: 'vertical' }}
                                        name="content"
                                        placeholder="Nhập nội dung"
                                        value={formData.content}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                        <div style={actionButtonRowStyle}>
                            <button style={primaryButtonStyle} type="submit">Tạo khóa học</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateCoursePage;
