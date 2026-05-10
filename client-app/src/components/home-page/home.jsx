import React, { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import getCourse from '../../hook/getCourse';
import getTeacherCourses from '../../hook/getTeacherCourses';
import getStudentCourses from '../../hook/getStudentCourses';
import getMe from '../../hook/getMe';
import logoutUser from '../../hook/logoutUser';
import changePassword from '../../hook/changePassword';
import './home.css';

const HomePage = () => {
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
        maxWidth: '460px',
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

    const primaryButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#1f6feb',
        color: '#fff'

    };

    const neutralButtonStyle = {
        padding: '8px 18px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        background: '#6c757d',
        color: '#fff'
    };

    const fieldInputStyle = {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '6px',
        border: '1px solid #d0d7de',
        outline: 'none',
        boxSizing: 'border-box'
    };

    const fieldGroupStyle = {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        marginBottom: '14px'
    };

    const actionRowStyle = {
        marginTop: '16px',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        alignItems: 'center'
    };

    const [open1, setOpen1] = useState(false);
    const [open2, setOpen2] = useState(false);
    const [courseSearch, setCourseSearch] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [showChangePassword, setShowChangePassword] = useState(false);
    const [passwordForm, setPasswordForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
    const searchBoxRef = useRef(null);
    const passwordModalRef = useRef(null);
    const navigate = useNavigate();
    const { data: user, isLoading, isError } = getMe();
    const { mutateAsync: logout } = logoutUser();
    const { mutateAsync: changeUserPassword } = changePassword();
    const token = localStorage.getItem('token');

    const userRole = user?.role;
    const isStudent = userRole === 'STUDENT';
    const isTeacher = userRole === 'TEACHER';
    const isAdmin = userRole === 'ADMIN';
    const canChangePassword = Boolean(user);

    const searchText = courseSearch.trim();
    const shouldSearch = searchText.length > 0;

    const { data: adminSearchData } = getCourse(1, 5, searchText, { enabled: isAdmin && shouldSearch && !isLoading });
    const { data: teacherSearchData } = getTeacherCourses(searchText, { enabled: isTeacher && shouldSearch && !isLoading });
    const { data: studentSearchData } = getStudentCourses(searchText, { enabled: isStudent && shouldSearch && !isLoading });

    const searchResults = useMemo(() => {
        if (!shouldSearch) {
            return [];
        }

        if (isAdmin) {
            return adminSearchData?.courses || [];
        }

        if (isTeacher) {
            return (teacherSearchData?.courses || []).slice(0, 5);
        }

        if (isStudent) {
            return (studentSearchData?.courses || []).slice(0, 5);
        }

        return [];
    }, [adminSearchData, teacherSearchData, studentSearchData, shouldSearch, isAdmin, isTeacher, isStudent]);

    const handleLogout = async () => {
        try {
            if (token) {
                await logout(token);
            }
            localStorage.removeItem('token');
            navigate('/login');
        } catch (err) {
            console.error('Logout error:', err);
            localStorage.removeItem('token');
            navigate('/login');
        }
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (searchBoxRef.current && !searchBoxRef.current.contains(event.target)) {
                setIsSearchOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (passwordModalRef.current && !passwordModalRef.current.contains(event.target)) {
                setShowChangePassword(false);
            }
        };

        if (showChangePassword) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => {
                document.removeEventListener('mousedown', handleClickOutside);
            };
        }

        return undefined;
    }, [showChangePassword]);

    if (isLoading) {
        return <div>Đang tải...</div>;
    }

    if (isError || !user) {
        navigate('/login');
        return null;
    }

    const handleSelectSearchResult = (course) => {
        setCourseSearch(course?.name || '');
        setIsSearchOpen(false);
        navigate('/home/courses');
    };

    const handlePasswordFormChange = (event) => {
        const { name, value } = event.target;
        setPasswordForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleChangePassword = async (event) => {
        event.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            return alert('Mật khẩu mới và xác nhận mật khẩu không khớp');
        }

        try {
            await changeUserPassword({
                oldPassword: passwordForm.oldPassword,
                newPassword: passwordForm.newPassword
            });
            setShowChangePassword(false);
            setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (err) {
            alert(err.response?.data?.message || err.message);
        }
    };

    return (
        <>
            <div className="container">
                <div className="menu">
                    <div>
                        <img className="logo" src="https://png.pngtree.com/png-clipart/20190905/original/pngtree-book-pencil-eraser-illustration-png-image_4520356.jpg" alt="logo" />
                    </div>
                    <div className="nav">
                        <h3>MiniSchool</h3>
                        <ul>
                            <li>
                                <NavLink to="/home">Trang chủ</NavLink>
                            </li>
                            <li style={{ listStyleType: 'none' }} onClick={() => setOpen1((prev) => !prev)}>
                                <div>Đào tạo <span>{open1 ? '▸' : '▾'}</span></div>
                                {open1 && (
                                    <ul onClick={(e) => e.stopPropagation()}>
                                        <li style={{ paddingLeft: '5px' }}><NavLink to="courses">Các khóa học</NavLink></li>
                                        {isStudent && <li style={{ paddingLeft: '5px' }}><NavLink to="certificates">Chứng chỉ</NavLink></li>}
                                        {isStudent && <li style={{ paddingLeft: '5px' }}><NavLink to="learning">Các khóa đang học</NavLink></li>}
                                    </ul>
                                )}
                            </li>
                            {(isTeacher || isAdmin) && (
                                <li style={{ listStyleType: 'none' }} onClick={() => setOpen2((prev) => !prev)}>
                                    <div>Quản lý <span>{open2 ? '▸' : '▾'}</span></div>
                                    {open2 && (
                                        <ul onClick={(e) => e.stopPropagation()}>
                                            <li style={{ paddingLeft: '5px' }}><NavLink to="report">Báo cáo</NavLink></li>
                                            {(isAdmin || isTeacher) && <li style={{ paddingLeft: '5px' }}><NavLink to="students">Nhân viên</NavLink></li>}
                                            {isAdmin && <li style={{ paddingLeft: '5px' }}><NavLink to="teachers">Quản lý</NavLink></li>}
                                        </ul>
                                    )}
                                </li>
                            )}
                        </ul>
                    </div>
                </div>

                <div className="box2">
                    <div
                        className="info"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '10px 0 14px',
                            flexWrap: 'wrap'
                        }}
                    >
                        <div ref={searchBoxRef} style={{ position: 'relative' }}>
                            <input
                                type="text"
                                value={courseSearch}
                                onChange={(event) => {
                                    setCourseSearch(event.target.value);
                                    setIsSearchOpen(true);
                                }}
                                onFocus={() => setIsSearchOpen(true)}
                                placeholder="Tìm khóa học..."
                                style={{ width: '240px', height: '34px', borderRadius: '8px', border: '1px solid #d0d7de', padding: '0 12px' }}
                            />
                            {isSearchOpen && shouldSearch && (
                                <div
                                    style={{
                                        position: 'absolute',
                                        top: '40px',
                                        left: 0,
                                        width: '240px',
                                        background: '#fff',
                                        border: '1px solid #ddd',
                                        borderRadius: '8px',
                                        boxShadow: '0 10px 24px rgba(0,0,0,0.12)',
                                        zIndex: 20,
                                        maxHeight: '220px',
                                        overflowY: 'auto'
                                    }}
                                >
                                    {searchResults.length > 0 ? (
                                        searchResults.map((course) => (
                                            <button
                                                key={course._id}
                                                type="button"
                                                onClick={() => handleSelectSearchResult(course)}
                                                style={{
                                                    display: 'block',
                                                    width: '100%',
                                                    textAlign: 'left',
                                                    padding: '10px 12px',
                                                    border: 'none',
                                                    background: 'transparent',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <div style={{ fontWeight: 600 }}>{course.name || 'N/A'}</div>
                                                <div style={{ fontSize: '12px', color: '#666' }}>{course.title || 'Không có tiêu đề'}</div>
                                            </button>
                                        ))
                                    ) : (
                                        <div style={{ padding: '10px 12px', color: '#666' }}>Không tìm thấy khóa học</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <img
                            style={{ width: '36px', height: '36px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #e5e7eb' }}
                            src={user?.avatar || 'avatar'}
                            alt="avatar"
                        />
                        <p style={{ margin: 0, fontWeight: 600 }}>Xin chào, {user?.name}!</p>
                        {canChangePassword && (
                            <button style={neutralButtonStyle} type="button" onClick={() => setShowChangePassword(true)}>
                                Đổi mật khẩu
                            </button>
                        )}
                        <button style={{ ...primaryButtonStyle, marginRight: '10px' }} type="button" onClick={handleLogout}>
                            Đăng xuất
                        </button>
                    </div>

                    <div className="content">
                        <Outlet context={{ courseSearch, setCourseSearch }} />
                    </div>
                </div>
            </div>

            {showChangePassword && canChangePassword && (
                <div style={popupOverlayStyle}>
                    <div ref={passwordModalRef} style={popupPanelStyle}>
                        <button type="button" onClick={() => setShowChangePassword(false)} style={closeButtonStyle}>×</button>
                        <h3>Đổi mật khẩu</h3>
                        <form onSubmit={handleChangePassword}>
                            <div style={fieldGroupStyle}>
                                <label>Mật khẩu hiện tại <span style={{ color: 'red' }}>*</span></label>
                                <input
                                    style={fieldInputStyle}
                                    type="password"
                                    name="oldPassword"
                                    value={passwordForm.oldPassword}
                                    onChange={handlePasswordFormChange}
                                    required
                                />
                            </div>
                            <div style={fieldGroupStyle}>
                                <label>Mật khẩu mới <span style={{ color: 'red' }}>*</span></label>
                                <input
                                    style={fieldInputStyle}
                                    type="password"
                                    name="newPassword"
                                    value={passwordForm.newPassword}
                                    onChange={handlePasswordFormChange}
                                    required
                                />
                            </div>
                            <div style={fieldGroupStyle}>
                                <label>Xác nhận mật khẩu mới <span style={{ color: 'red' }}>*</span></label>
                                <input
                                    style={fieldInputStyle}
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordForm.confirmPassword}
                                    onChange={handlePasswordFormChange}
                                    required
                                />
                            </div>
                            <div style={actionRowStyle}>
                                <button type="submit" style={primaryButtonStyle}>Lưu</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
};

export default HomePage;
