import { useState } from 'react';
import getTeachersList from '../../hook/getTeachersList';
import registerTeacher from '../../hook/registerTeacher';
import deleteTeacher from '../../hook/deleteTeacher';
import updateTeacher from '../../hook/updateTeacher';

const TeacherPage = () => {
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
        ...primaryButtonStyle,
        background: '#6c757d'
    };

    const dangerButtonStyle = {
        ...primaryButtonStyle,
        background: '#f44336'
    };

    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const { data, isLoading, error, refetch } = getTeachersList(page, limit);

    const teachers = data?.teachers || [];
    const pagination = data?.pagination || {};

    const handlePreviousPage = () => {
        if (page > 1) {
            setPage(page - 1);
        }
    };

    const handleNextPage = () => {
        setPage(page + 1);
    };

    const { mutateAsync: createTeacher } = registerTeacher();
    const { mutateAsync: removeTeacher } = deleteTeacher();
    const { mutateAsync: editTeacher } = updateTeacher();

    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState({ name: '', email: '', password: '', phoneNumber: '', address: '', identity: '', dob: '', type: 'full-time', editer: true });

    if (isLoading) {
        return <div>Đang tải...</div>;
    }

    const openCreate = () => {
        setEditing(null);
        setForm({ name: '', email: '', password: '', phoneNumber: '', address: '', identity: '', dob: '', type: 'full-time', editer: true });
        setShowForm(true);
    };

    const openEdit = (teacher) => {
        setEditing(teacher);
        setForm({
            name: teacher.userID?.name || '',
            email: teacher.userID?.email || '',
            password: '',
            phoneNumber: teacher.userID?.phoneNumber || '',
            address: teacher.userID?.address || '',
            identity: teacher.userID?.identity || '',
            dob: teacher.userID?.dob ? new Date(teacher.userID.dob).toISOString().slice(0,10) : '',
            type: teacher.type || 'full-time',
            editer: Boolean(teacher.editer)
        });
        setShowForm(true);
    };

    const handleFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmitForm = async (e) => {
        e.preventDefault();
        try {
            if (editing) {
                await editTeacher({ id: editing._id, payload: { name: form.name, email: form.email, password: form.password, phoneNumber: form.phoneNumber, address: form.address, identity: form.identity, dob: form.dob, editer: form.editer, type: form.type } });
            } else {
                await createTeacher({ name: form.name, email: form.email, password: form.password, phoneNumber: form.phoneNumber, address: form.address, identity: form.identity, dob: form.dob, type: form.type, editer: form.editer });
            }
            setShowForm(false);
            refetch();
        }
        catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Bạn có chắc muốn xóa quản lý này?')) return;
        try {
            await removeTeacher(id);
            refetch();
        } catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    return (
        <div>
            <h2 style={{ marginBottom: '20px' }}>Danh sách quản lý</h2>
            {error && <div>Lỗi: {error.message}</div>}

            <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <button onClick={openCreate} type="button" style={primaryButtonStyle}>Tạo mới</button>
            </div>

            {showForm && (
                <div style={popupOverlayStyle}>
                    <div style={{ ...popupPanelStyle, maxWidth: '640px' }}>
                        <button type="button" onClick={() => setShowForm(false)} style={closeButtonStyle}>×</button>
                        <h3>{editing ? 'Sửa quản lý' : 'Tạo quản lý'}</h3>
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
                                {editing && (
                                    <div style={fieldBlockStyle}>
                                        <label>Mật khẩu mới</label>
                                        <input style={fieldInputStyle} name="password" type="password" value={form.password} onChange={handleFormChange} placeholder="Để trống nếu không đổi" />
                                    </div>
                                )}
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
                                    <label>Loại quản lý <span style={{ color: 'red' }}>*</span></label>
                                    <select style={fieldInputStyle} name="type" value={form.type} onChange={handleFormChange} required>
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                    </select>
                                </div>
                                <div style={{ ...fieldBlockStyle, ...fullWidthFieldStyle }}>
                                    <div style={checkboxRowStyle}>
                                        <input type="checkbox" name="editer" checked={form.editer} onChange={handleFormChange} />
                                        <label>Editer</label>
                                    </div>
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
                        <th>Tên quản lý</th>
                        <th>Email</th>
                        <th>Số điện thoại</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {teachers.length > 0 ? (
                        teachers.map((teacher, index) => (
                            <tr key={teacher._id}>
                                <td>{(page - 1) * limit + index + 1}</td>
                                <td>{teacher.userID?.name || 'N/A'}</td>
                                <td>{teacher.userID?.email || 'N/A'}</td>
                                <td>{teacher.userID?.phoneNumber || 'N/A'}</td>
                                <td>
                                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                                        <button type="button" onClick={() => openEdit(teacher)} style={{ ...secondaryButtonStyle, background: '#2196f3' }}>Sửa</button>
                                        <button type="button" onClick={() => handleDelete(teacher._id)} style={dangerButtonStyle}>Xóa</button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="4">Không có quản lý nào</td>
                        </tr>
                    )}
                </tbody>
            </table>

            <div className="next-trang" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: '20px', gap: '15px' }}>
                <button
                    style={{borderRadius: '5px',width: '80px',height: '30px'}}
                    onClick={handlePreviousPage}
                    disabled={page === 1}
                    type="button"
                >
                    Trang trước
                </button>
                <div>
                    Trang {page}{pagination.totalPages ? ` / ${pagination.totalPages}` : ''}
                </div>
                <button
                    style={{borderRadius: '5px',width: '80px',height: '30px'}}
                    onClick={handleNextPage}
                    disabled={
                        (pagination.totalPages && page >= pagination.totalPages) || (teachers.length < limit && !pagination.totalPages)
                    }
                    type="button"
                >
                    Trang sau
                </button>
            </div>
        </div>
    );
};

export default TeacherPage;
