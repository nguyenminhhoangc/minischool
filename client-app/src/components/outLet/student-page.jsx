import { useState, useRef, useEffect } from 'react';
import getStudents from '../../hook/getStudents';
import registerStudent from '../../hook/registerStudent';
import deleteStudent from '../../hook/deleteStudent';
import updateStudent from '../../hook/updateStudent';
import getTeachers from '../../hook/getTeachers';
import getCourse from '../../hook/getCourse';
import getMe from '../../hook/getMe';
import getTeacherCourses from '../../hook/getTeacherCourses';
import addStudentCourse from '../../hook/addStudentCourse';
import removeStudentCourse from '../../hook/removeStudentCourse';

const StudentPage = () => {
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

    const checkboxRowStyle = {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    };

    const primaryButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#1f6feb',
        color: '#fff'
    };

    const secondaryButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#666',
        color: '#fff'
    };

    const accentButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#ff9800',
        color: '#fff'
    };

    const [page, setPage] = useState(1);
    const limit = 9;
    const { data, isLoading, error, refetch } = getStudents(page, limit);
    const { data: currentUser } = getMe();

    const students = data?.students || [];
    const pagination = data?.pagination || {};
    const isAdmin = currentUser?.role === 'ADMIN';
    const isTeacher = currentUser?.role === 'TEACHER';

    const handlePreviousPage = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    const handleNextPage = () => {
        setPage(page + 1);
    };

    const { mutateAsync: createStudent } = registerStudent();
    const { mutateAsync: removeStudent } = deleteStudent();
    const { mutateAsync: editStudent } = updateStudent();
    const { data: adminCoursesData } = getCourse(1, 1000, '', { enabled: isAdmin });
    const { data: teachersData } = getTeachers({ enabled: isAdmin });
    const { data: teacherCoursesData, refetch: refetchTeacherCourses } = getTeacherCourses('', { enabled: isTeacher });
    const { mutateAsync: assignCourse } = addStudentCourse();
    const { mutateAsync: unassignCourse } = removeStudentCourse();
    const teachers = teachersData?.teachers || [];
    const teacherCourses = teacherCoursesData?.courses || [];
    const adminCourses = adminCoursesData?.courses || [];

    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', password: '', phoneNumber: '', address: '', identity: '', dob: '', type: 'full-time', teacherId: '' });
    const [courseSelections, setCourseSelections] = useState({});
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const modalRef = useRef(null);
    const selectedStudent = students.find((student) => String(student._id) === String(selectedStudentId)) || null;

    const refreshStudentData = async () => {
        await Promise.all([refetch(), refetchTeacherCourses()]);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                handleCloseStudentModal();
            }
        };

        if (selectedStudent) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }
    }, [selectedStudent]);

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', email: '', password: '', phoneNumber: '', address: '', identity: '', dob: '', type: 'full-time', teacherId: '' });
        setShowForm(true);
    };

    const openEdit = (student) => {
        setEditing(student);
        setForm({
            name: student.userID?.name || '',
            email: student.userID?.email || '',
            password: '',
            phoneNumber: student.userID?.phoneNumber || '',
            address: student.userID?.address || '',
            identity: student.userID?.identity || '',
            dob: student.userID?.dob ? new Date(student.userID.dob).toISOString().slice(0,10) : '',
            type: student.type || 'full-time',
            teacherId: student.teacherId || ''
        });
        setShowForm(true);
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await editStudent({ id: editing._id, payload: { name: form.name, email: form.email, password: form.password, phoneNumber: form.phoneNumber, address: form.address, identity: form.identity, dob: form.dob, type: form.type, teacherId: form.teacherId } });
            } else {
                await createStudent({ name: form.name, email: form.email, password: form.password, phoneNumber: form.phoneNumber, address: form.address, identity: form.identity, dob: form.dob, type: form.type, teacherId: form.teacherId });
            }
            setShowForm(false);
            await refreshStudentData();
        }
        catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Bạn có chắc muốn xóa nhân viên này?')) return;
        try {
            await removeStudent(id);
            await refreshStudentData();
        } catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    const handleSelectionChange = (studentId, value) => {
        setCourseSelections((prev) => ({
            ...prev,
            [studentId]: value
        }));
    };

    const handleAssignCourse = async (studentId) => {
        const selectedCourseId = courseSelections[studentId];

        if (!selectedCourseId) {
            alert('Vui lòng chọn khóa học');
            return;
        }

        try {
            await assignCourse({ studentId, courseId: selectedCourseId });
            setCourseSelections((prev) => ({
                ...prev,
                [studentId]: ''
            }));
            await refreshStudentData();
        } catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    const handleOpenStudentModal = (student) => {
        setSelectedStudentId(student._id);
        setCourseSelections({});
    };

    const handleCloseStudentModal = () => {
        setSelectedStudentId(null);
        setCourseSelections({});
    };

    const getAssignableCourses = (student) => {
        const learningCourseIds = new Set((student.courseIds || []).map((courseItem) => {
            if (typeof courseItem === 'string') return courseItem;
            return courseItem._id || String(courseItem);
        }));
        const completedCourseIds = new Set((student.completedCourseIds || []).map((courseItem) => {
            if (typeof courseItem === 'string') return courseItem;
            return courseItem._id || String(courseItem);
        }));

        const sourceCourses = isAdmin ? adminCourses : teacherCourses;

        return (sourceCourses || []).filter((course) => {
            const courseId = String(course._id);
            return !learningCourseIds.has(courseId) && !completedCourseIds.has(courseId);
        });
    };

    return (
        <div>
            {isLoading && <div>Đang tải...</div>}

            {!isLoading && !isAdmin && !isTeacher && <div>Bạn không có quyền truy cập mục này</div>}

            {!isLoading && (isAdmin || isTeacher) && (
                <>
                    <h2>Danh sách nhân viên</h2>
                    {error && <div>Lỗi: {error.message}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                {isAdmin && <button onClick={openCreate} type="button" style={primaryButtonStyle}>Tạo mới</button>}
            </div>

            {showForm && isAdmin && (
                <div style={popupOverlayStyle}>
                    <div style={{ ...popupPanelStyle, maxWidth: '640px' }}>
                        <button type="button" onClick={() => setShowForm(false)} style={closeButtonStyle}>×</button>
                        <h3>{editing ? 'Sửa nhân viên' : 'Tạo nhân viên'}</h3>
                        <form onSubmit={handleSubmitForm}>
                            <div style={formGridStyle}>
                                <div style={fieldBlockStyle}>
                                    <label>Tên <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="name" value={form.name} onChange={handleFormChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Email <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="email" value={form.email} onChange={handleFormChange} required />
                                </div>
                                {!editing && (
                                    <div style={fieldBlockStyle}>
                                        <label>Mật khẩu <span style={{ color: 'red' }}>*</span></label>
                                        <input style={fieldInputStyle} name="password" type="password" value={form.password} onChange={handleFormChange} required />
                                    </div>
                                )}
                                {editing && isAdmin && (
                                    <div style={fieldBlockStyle}>
                                        <label>Mật khẩu mới</label>
                                        <input style={fieldInputStyle} name="password" type="password" value={form.password} onChange={handleFormChange} placeholder="Để trống nếu không đổi" />
                                    </div>
                                )}
                                <div style={fieldBlockStyle}>
                                    <label>Loại nhân viên <span style={{ color: 'red' }}>*</span></label>
                                    <select style={fieldInputStyle} name="type" value={form.type} onChange={handleFormChange} required>
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                    </select>
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>SĐT <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="phoneNumber" value={form.phoneNumber} onChange={handleFormChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Ngày sinh <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} type="date" name="dob" value={form.dob} onChange={handleFormChange} required />
                                </div>
                                <div style={{ ...fieldBlockStyle, ...fullWidthFieldStyle }}>
                                    <label>Địa chỉ <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="address" value={form.address} onChange={handleFormChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>CCCD <span style={{ color: 'red' }}>*</span></label>
                                    <input style={fieldInputStyle} name="identity" value={form.identity} onChange={handleFormChange} required />
                                </div>
                                <div style={fieldBlockStyle}>
                                    <label>Quản lý phụ trách <span style={{ color: 'red' }}>*</span></label>
                                    <select style={fieldInputStyle} name="teacherId" value={form.teacherId} onChange={handleFormChange} required>
                                        <option value="">Chọn quản lý</option>
                                        {teachers.map(t => (
                                            <option key={t._id} value={t._id}>{t.userID?.name || 'N/A'}</option>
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

            <table>
                <thead>
                    <tr>
                        <th>STT</th>
                        <th>Tên</th>
                        <th>Email</th>
                        <th>Số điện thoại</th>
                        {isAdmin && <th>Hành động</th>}
                    </tr>
                </thead>
                <tbody>
                    {students.length > 0 ? (
                        students.map((student, index) => (
                            <tr key={student._id}>
                                <td>{(page - 1) * limit + index + 1}</td>
                                <td>
                                    <a
                                        type="button"
                                        onClick={() => handleOpenStudentModal(student)}
                                        style={{
                                            border: 'none',
                                            background: 'none',
                                            cursor: 'pointer',
                                            padding: 0,
                                            fontSize: 'inherit',
                                            color: 'inherit'
                                        }}
                                    >
                                        {student.userID?.name || 'N/A'}
                                    </a>
                                </td>
                                <td>{student.userID?.email || 'N/A'}</td>
                                <td>{student.userID?.phoneNumber || 'N/A'}</td>
                                {isAdmin && (
                                    <td>
                                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                            <button
                                                type="button"
                                                onClick={() => openEdit(student)}
                                                style={{ ...primaryButtonStyle, background: '#2196f3' }}
                                            >
                                                Sửa
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(student._id)}
                                                style={{ ...primaryButtonStyle, background: '#f44336' }}
                                            >
                                                Xóa
                                            </button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan={isAdmin ? '5' : '4'}>Không có nhân viên nào</td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className="next-trang" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', gap: '15px' }}>
                <button
                    style={secondaryButtonStyle}
                    onClick={handlePreviousPage}
                    disabled={page === 1}
                    type="button"
                >
                    Trang trước
                </button>
                <div>Trang {page}</div>
                <button
                    style={secondaryButtonStyle}
                    onClick={handleNextPage}
                    disabled={pagination.totalPages ? page >= pagination.totalPages : students.length < limit}
                    type="button"
                >
                    Trang sau
                </button>
            </div>

                    {selectedStudent && (
                <div
                    style={popupOverlayStyle}
                >
                    <div
                        ref={modalRef}
                        style={{ ...popupPanelStyle, maxWidth: '520px' }}
                    >
                        <button type="button" onClick={handleCloseStudentModal} style={closeButtonStyle}>×</button>
                        <h3>Quản lý khóa học: {selectedStudent.userID?.name}</h3>

                        <div style={{ marginTop: '15px', marginBottom: '20px' }}>
                            <h4>Khóa học đang học:</h4>
                            {(selectedStudent.courseIds || []).length > 0 ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    {selectedStudent.courseIds.map((course) => (
                                        <div key={course._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px', background: '#f5f5f5', borderRadius: '4px' }}>
                                            <span>{course.name}</span>
                                            {isTeacher && (
                                                <button
                                                    type="button"
                                                    onClick={async () => {
                                                        try {
                                                            await unassignCourse({ studentId: selectedStudent._id, courseId: course._id });
                                                            await refreshStudentData();
                                                        } catch (err) {
                                                            alert(err.response?.data?.message || err.message);
                                                        }
                                                    }}
                                                    style={{ ...secondaryButtonStyle, padding: '6px 10px', background: '#d9534f', fontSize: '12px' }}
                                                >
                                                    Bỏ
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p style={{ color: '#666' }}>Chưa có khóa học nào</p>
                            )}
                        </div>

                        {(isTeacher || isAdmin) && (
                            <div style={{ marginBottom: '20px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                                <h4>{isAdmin ? 'Thêm / gỡ khóa học' : 'Thêm khóa học'}</h4>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <select
                                        value={courseSelections[selectedStudent._id] || ''}
                                        onChange={(event) => handleSelectionChange(selectedStudent._id, event.target.value)}
                                        style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
                                    >
                                        <option value="">Chọn khóa học</option>
                                        {getAssignableCourses(selectedStudent).map((course) => (
                                            <option key={course._id} value={course._id}>
                                                {course.name}
                                            </option>
                                        ))}
                                    </select>
                                    <button
                                        type="button"
                                        onClick={() => handleAssignCourse(selectedStudent._id)}
                                        style={{ ...primaryButtonStyle, background: '#4caf50' }}
                                    >
                                        Thêm
                                    </button>
                                </div>
                            </div>
                        )}

                        {isAdmin && (
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', paddingTop: '15px', borderTop: '1px solid #eee' }}>
                                <button type="button" onClick={() => openEdit(selectedStudent)} style={{ ...primaryButtonStyle, background: '#2196f3' }}>Sửa</button>
                                <button type="button" onClick={async () => {
                                    if (!confirm('Bạn có chắc muốn xóa nhân viên này?')) return;
                                    try {
                                        await removeStudent(selectedStudent._id);
                                        handleCloseStudentModal();
                                        await refreshStudentData();
                                    } catch (err) {
                                        alert(err.response?.data?.message || err.message);
                                    }
                                }} style={{ ...primaryButtonStyle, background: '#f44336' }}>Xóa</button>
                            </div>
                        )}

                        <div style={{ marginTop: '15px' }} />
                    </div>
                </div>
            )}
                </>
            )}
        </div>
    );
};

export default StudentPage;
