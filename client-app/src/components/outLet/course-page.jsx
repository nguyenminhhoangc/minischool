import { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import getCourse from '../../hook/getCourse';
import getTeachers from '../../hook/getTeachers';
import deleteCourse from '../../hook/deleteCourse';
import updateCourse from '../../hook/updateCourse';
import createCourse from '../../hook/createCourse';
import getMe from '../../hook/getMe';
import getStudentCourses from '../../hook/getStudentCourses';
import getTeacherCourses from '../../hook/getTeacherCourses';
import markCourseComplete from '../../hook/markCourseComplete';

const CoursePage = () => {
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
        border: '1px solid #ccc',
        borderRadius: '8px',
        padding: '20px',
        maxWidth: '560px',
        width: '92%',
        maxHeight: '85vh',
        overflowY: 'auto',
        position: 'relative',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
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
        marginTop: '16px',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        alignItems: 'center'
    };

    const primaryButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#1f6feb',
        color: '#fff'
    };

    const successButtonStyle = {
        ...primaryButtonStyle,
        background: '#2e9b4b'
    };

    const dangerButtonStyle = {
        ...primaryButtonStyle,
        background: '#e24b4b'
    };

    const neutralButtonStyle = {
        ...primaryButtonStyle,
        background: '#6c757d'
    };

    const formGridStyle = {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '14px 16px',
        marginTop: '14px'
    };

    const fullWidthFieldStyle = {
        gridColumn: '1 / -1'
    };

    const fieldBlockStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    };

    const fieldInputStyle = {
        padding: '10px 12px',
        borderRadius: '6px',
        border: '1px solid #d0d7de',
        outline: 'none'
    };

    const detailActionRowStyle = {
        display: 'flex',
        gap: '10px',
        justifyContent: 'flex-end',
        marginTop: '18px',
        flexWrap: 'wrap'
    };

    const detailLayoutStyle = {
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1.2fr) minmax(220px, 0.8fr)',
        gap: '16px',
        marginTop: '12px'
    };

    const detailCardStyle = {
        border: '1px solid #e5e7eb',
        borderRadius: '12px',
        padding: '16px',
        background: '#fafafa'
    };

    const detailLabelStyle = {
        fontSize: '12px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        color: '#6b7280',
        marginBottom: '6px'
    };

    const detailValueStyle = {
        fontSize: '14px',
        lineHeight: 1.6,
        color: '#111827'
    };

    const detailMetaListStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    };

    const detailMetaItemStyle = {
        padding: '12px 14px',
        borderRadius: '10px',
        background: '#fff',
        border: '1px solid #e5e7eb'
    };

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const { courseSearch } = useOutletContext() || {};
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [editingCourse, setEditingCourse] = useState(null);
    const [showCreateCourse, setShowCreateCourse] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        title: '',
        content: '',
        teacherId: ''
    });
    const [createFormData, setCreateFormData] = useState({
        name: '',
        code: '',
        title: '',
        content: '',
        teacherId: ''
    });
    const [message, setMessage] = useState('');

    const { data: currentUser } = getMe();
    const { mutateAsync: addCourse } = createCourse();
    const { mutateAsync: removeCourse } = deleteCourse();
    const { mutateAsync: updateCourseData } = updateCourse();
    const { mutateAsync: completeCourse } = markCourseComplete();

    const isAdmin = currentUser?.role === 'ADMIN';
    const isTeacher = currentUser?.role === 'TEACHER';
    const isStudent = currentUser?.role === 'STUDENT';
    const canTeacherEdit = Boolean(currentUser?.editer);

    const { data, isLoading, error, refetch } = getCourse(page, limit, courseSearch || '', { enabled: !isStudent });
    const { data: studentCoursesData, isLoading: studentLoading, refetch: studentRefetch } = getStudentCourses(courseSearch || '', { enabled: isStudent });
    const { data: teacherCoursesData, isLoading: teacherLoading, refetch: teacherRefetch } = getTeacherCourses(courseSearch || '', { enabled: isTeacher });
    const { data: teachersData } = getTeachers({ enabled: isAdmin });


    const courses = isStudent
        ? (studentCoursesData?.courses || [])
        : isTeacher
            ? (teacherCoursesData?.courses || [])
            : (data?.courses || []);
    const pagination = isStudent || isTeacher ? {} : (data?.pagination || {});
    const coursesLoading = isStudent ? studentLoading : isTeacher ? teacherLoading : isLoading;
    const coursesRefetch = isStudent ? studentRefetch : isTeacher ? teacherRefetch : refetch;
    const teachers = teachersData?.teachers || [];

    useEffect(() => {
        setPage(1);
    }, [courseSearch]);

    const canEditDelete = (course) => {
        if (isAdmin) return true;
        if (isTeacher && canTeacherEdit && String(course.teacherId?._id) === String(currentUser?.teacherId)) return true;
        return false;
    };

    const handleCompleteClick = async (courseCode) => {
        try {
            await completeCourse(courseCode);
            setMessage('Completed');
            setSelectedCourse(null);
            coursesRefetch();
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    const handlePreviousPage = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    const handleNextPage = () => {
        setPage(page + 1);
    };

    const handleRefresh = () => {
        coursesRefetch();
    };

    const handleOpenCreateCourse = () => {
        setCreateFormData({
            name: '',
            code: '',
            title: '',
            content: '',
            teacherId: isTeacher ? currentUser?.teacherId || '' : ''
        });
        setMessage('');
        setShowCreateCourse(true);
    };

    const handleCreateInputChange = (event) => {
        const { name, value } = event.target;
        setCreateFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCreateSave = async (event) => {
        event.preventDefault();

        try {
            await addCourse(createFormData);
            setMessage('Tạo khóa học thành công');
            setShowCreateCourse(false);
            await coursesRefetch();
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    const handleEditClick = (course) => {
        setSelectedCourse(null);
        setEditingCourse(course);
        setFormData({
            name: course.name || '',
            code: course.code || '',
            title: course.title || '',
            content: course.content || '',
            teacherId: course.teacherId?._id || ''
        });
        setMessage('');
    };

    const handleDeleteClick = async (courseCode) => {
        try {
            await removeCourse(courseCode);
            setMessage('Xóa khóa học thành công');
            setSelectedCourse(null);
            setEditingCourse(null);
            coursesRefetch();
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    const handleEditFromDetail = () => {
        if (!selectedCourse) {
            return;
        }

        const courseToEdit = selectedCourse;
        setSelectedCourse(null);
        handleEditClick(courseToEdit);
    };

    const handleDeleteFromDetail = async () => {
        if (!selectedCourse) {
            return;
        }

        const courseCode = selectedCourse.code;
        setSelectedCourse(null);
        await handleDeleteClick(courseCode);
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async (event) => {
        event.preventDefault();

        try {
            await updateCourseData({
                code: editingCourse.code,
                name: formData.name,
                newCode: formData.code,
                title: formData.title,
                content: formData.content,
                teacherId: formData.teacherId
            });

            setMessage('Cập nhật khóa học thành công');
            setEditingCourse(null);
            setSelectedCourse(null);
            coursesRefetch();
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    if (coursesLoading) {
        return <div>Đang tải...</div>;
    }

    return (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>{isStudent ? 'Các khóa học của tôi' : 'Các khóa học'}</h2>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '10px', marginRight: '0' }}>
                    {(isAdmin || isTeacher) && (
                        <button style={successButtonStyle} onClick={handleOpenCreateCourse} type="button">
                            Tạo mới
                        </button>
                    )}
                    <button style={primaryButtonStyle} onClick={handleRefresh} type="button">
                        Làm mới
                    </button>
                </div>
            </div>

            {error && !isStudent && (
                <div>
                    Lỗi: {error.message}
                </div>
            )}

            <table
                style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    marginTop: '20px'
                }}
            >
                <thead>
                    <tr
                        style={{
                            background: '#f3f4f6'
                        }}
                    >
                        <th
                            style={{
                                border: '1px solid #ddd',
                                padding: '12px',
                                width: '80px'
                            }}
                        >
                            STT
                        </th>

                        <th
                            style={{
                                border: '1px solid #ddd',
                                padding: '12px'
                            }}
                        >
                            Tên khóa học
                        </th>

                        <th
                            style={{
                                border: '1px solid #ddd',
                                padding: '12px'
                            }}
                        >
                            Tiêu đề
                        </th>

                        <th
                            style={{
                                border: '1px solid #ddd',
                                padding: '12px'
                            }}
                        >
                            Quản lý
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {courses.length > 0 ? (
                        courses.map((course, index) => (
                            <tr key={course._id}>
                                <td
                                    style={{
                                        border: '1px solid #ddd',
                                        padding: '12px',
                                        textAlign: 'center'
                                    }}
                                >
                                    {(page - 1) * limit + index + 1}
                                </td>

                                <td
                                    style={{
                                        border: '1px solid #ddd',
                                        padding: '12px'
                                    }}
                                >
                                    <a  
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            setSelectedCourse(course);
                                        }}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            cursor: 'pointer',
                                            color:"inherit",
                                            padding: 0,
                                            fontSize: '15px',
                                            textDecoration: 'none',
                                    
                                        }}
                                        onmouseover="this.style.textDecoration='underline';"
                                    >
                                        {course.name}
                                    </a>
                                </td>

                                <td
                                    style={{
                                        border: '1px solid #ddd',
                                        padding: '12px'
                                    }}
                                >
                                    {course.title}
                                </td>

                                <td
                                    style={{
                                        border: '1px solid #ddd',
                                        padding: '12px'
                                    }}
                                >
                                    {course.teacherId?.userID?.name || 'N/A'}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan="4"
                                style={{
                                    border: '1px solid #ddd',
                                    padding: '20px',
                                    textAlign: 'center'
                                }}
                            >
                                Không có khóa học nào
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className='next-trang' style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', gap: '15px' }}>
                {!isStudent && (
                    <>
                        <button
                            style={{ borderRadius: '5px', width: '80px', height: '25px' }}
                            onClick={handlePreviousPage}
                            disabled={page === 1}
                            type="button"
                        >
                            Trang trước
                        </button>
                        <div>
                            Trang {page}
                        </div>
                        <button
                            style={neutralButtonStyle}
                            onClick={handleNextPage}
                            disabled={courses.length < limit}
                            type="button"
                        >
                            Trang sau
                        </button>
                    </>
                )}
            </div>

            {message && (
                <div>
                    {message}
                </div>
            )}

            {showCreateCourse && (
                <div style={popupOverlayStyle}>
                    <div style={{ ...popupPanelStyle, maxWidth: '640px' }}>
                        <button type="button" onClick={() => setShowCreateCourse(false)} style={closeButtonStyle}>×</button>
                        <h3>Tạo khóa học mới</h3>
                        <form onSubmit={handleCreateSave}>
                            <div style={formGridStyle}>
                                <div style={fieldBlockStyle}>
                                    <label>Tên khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="name" value={createFormData.name} onChange={handleCreateInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Mã khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="code" value={createFormData.code} onChange={handleCreateInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Tiêu đề <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="title" value={createFormData.title} onChange={handleCreateInputChange} required />
                                </div>
                                <div style={{ ...fieldBlockStyle, ...fullWidthFieldStyle }}>
                                    <label>Nội dung <span style={{ color: 'red' }}>*</span></label>
                                    <textarea style={{ ...fieldInputStyle, minHeight: '110px', resize: 'vertical' }} name="content" value={createFormData.content} onChange={handleCreateInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Quản lý <span style={{ color: 'red' }}>*</span></label>
                                    {isAdmin ? (
                                        <select style={fieldInputStyle} name="teacherId" value={createFormData.teacherId} onChange={handleCreateInputChange} required>
                                            <option value="">Chọn Quản lý</option>
                                            {teachers.map((teacher) => (
                                                <option key={teacher._id} value={teacher._id}>
                                                    {teacher.userID?.name || 'N/A'}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input style={fieldInputStyle} value={currentUser?.name || ''} disabled />
                                    )}
                                </div>
                            </div>
                            <div style={actionButtonRowStyle}>
                                <button type="submit" style={successButtonStyle}>Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {editingCourse && (
                <div style={popupOverlayStyle}>
                    <div style={popupPanelStyle}>
                        <button type="button" onClick={() => setEditingCourse(null)} style={closeButtonStyle}>×</button>
                        <h3>Sửa khóa học</h3>
                        <form onSubmit={handleSave}>
                            <div style={formGridStyle}>
                                <div style={fieldBlockStyle}>
                                    <label>Tên khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="name" value={formData.name} onChange={handleInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Mã khóa học <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="code" value={formData.code} onChange={handleInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Tiêu đề <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="title" value={formData.title} onChange={handleInputChange} required />
                                </div>
                                <div style={{ ...fieldBlockStyle, ...fullWidthFieldStyle }}>
                                    <label>Nội dung <span style={{ color: 'red' }}>*</span></label>
                                    <textarea style={{ ...fieldInputStyle, minHeight: '110px', resize: 'vertical' }} name="content" value={formData.content} onChange={handleInputChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Quản lý <span style={{ color: 'red' }}>*</span></label>
                                    <select style={fieldInputStyle} name="teacherId" value={formData.teacherId} onChange={handleInputChange} required>
                                        <option value="">Chọn Quản lý</option>
                                        {teachers.map((teacher) => (
                                            <option key={teacher._id} value={teacher._id}>
                                                {teacher.userID?.name || 'N/A'}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div style={actionButtonRowStyle}>
                                <button type="submit" style={primaryButtonStyle}>Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {selectedCourse && (
                <div style={popupOverlayStyle}>
                    <div style={{ ...popupPanelStyle, maxWidth: '720px' }}>
                        <button type="button" onClick={() => setSelectedCourse(null)} style={closeButtonStyle}>×</button>
                        <h3 style={{ marginBottom: '8px' }}>Chi tiết khóa học</h3>
                        <div style={detailLayoutStyle}>
                            <div style={detailCardStyle}>
                                <div style={detailLabelStyle}>Tên khóa học</div>
                                <div style={{ ...detailValueStyle, fontSize: '18px', fontWeight: 700, marginBottom: '14px' }}>
                                    {selectedCourse.name}
                                </div>

                                <div style={detailLabelStyle}>Tiêu đề</div>
                                <div style={{ ...detailValueStyle, marginBottom: '14px' }}>
                                    {selectedCourse.title || 'Chưa có tiêu đề'}
                                </div>

                                <div style={detailLabelStyle}>Nội dung</div>
                                <div style={detailValueStyle}>
                                    {selectedCourse.content || 'Chưa có nội dung'}
                                </div>
                            </div>

                            <div style={detailMetaListStyle}>
                                <div style={detailMetaItemStyle}>
                                    <div style={detailLabelStyle}>Mã khóa học</div>
                                    <div style={detailValueStyle}>{selectedCourse.code || 'N/A'}</div>
                                </div>
                                <div style={detailMetaItemStyle}>
                                    <div style={detailLabelStyle}>Quản lý</div>
                                    <div style={detailValueStyle}>{selectedCourse.teacherId?.userID?.name || 'N/A'}</div>
                                </div>
                                <div style={detailMetaItemStyle}>
                                    <div style={detailLabelStyle}>Trạng thái</div>
                                    <div style={detailValueStyle}>{isStudent ? 'Có thể hoàn thành khóa học' : 'Xem và quản lý khóa học'}</div>
                                </div>
                            </div>
                        </div>

                        {isStudent && (
                            <div style={detailActionRowStyle}>
                                <button type="button" onClick={() => handleCompleteClick(selectedCourse.code)} style={successButtonStyle}>
                                    Hoàn thành khóa học
                                </button>
                            </div>
                        )}

                        {canEditDelete(selectedCourse) && (
                            <div style={detailActionRowStyle}>
                                <button type="button" onClick={handleEditFromDetail} style={primaryButtonStyle}>
                                    Sửa khóa học
                                </button>
                                <button type="button" onClick={handleDeleteFromDetail} style={dangerButtonStyle}>
                                    Xóa khóa học
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default CoursePage;
