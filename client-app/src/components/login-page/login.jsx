import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import loginUser from '../../hook/loginUser';
import logoutUser from '../../hook/logoutUser';
import './login.css';

const Login = () => {
    const navigate = useNavigate();
    const { mutateAsync: submitLogin } = loginUser();
    const { mutateAsync: logout } = logoutUser();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const clearSessionOnLoginPage = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                return;
            }

            try {
                await logout(token);
            }
            catch (err) {
                console.error('Clear session error:', err);
            }
            finally {
                localStorage.removeItem('token');
            }
        };

        clearSessionOnLoginPage();
    }, [logout]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            const result = await submitLogin(formData);
            localStorage.setItem('token', result.token);
            setMessage('Đăng nhập thành công');
            navigate('/home');
        }
        catch (err) {
            setMessage(err.response?.data?.message || err.message);
        }
    };

    return (
        <>
            <div className="login-container">
                <div className="logo">
                    <h1>MiniSchool</h1>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="login-form">
                        <h3>Email</h3>
                        <input
                            name="email"
                            type="text"
                            placeholder='Email'
                            value={formData.email}
                            onChange={handleChange}
                        />
                        <h3>Password</h3>
                        <input
                            name="password"
                            type="password"
                            placeholder='Password'
                            value={formData.password}
                            onChange={handleChange}
                        />
                        <button type='submit'>Login</button>

                    </div>
                    {message && <p>{message}</p>}
                    <div className="login-footer">
                        <a href="/forgot-password">Forgot your password?</a>
                    </div>
                </form>
            </div>
        </>

    )
}

export default Login;