import { useState } from 'react';

const Signup = () => {
	const [formData, setFormData] = useState({
		fullName: '',
		email: '',
		phone: '',
		password: '',
	});

	const handleChange = (event) => {
		const { name, value } = event.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const handleSubmit = (event) => {
		event.preventDefault();
		alert('Dang ky thanh cong!');
	};

	return (
		<div style={{ maxWidth: '420px', margin: '40px auto' }}>
			<h2>Sign Up</h2>
			<form onSubmit={handleSubmit}>
				<div style={{ marginBottom: '12px' }}>
					<label htmlFor="fullName">Ho va ten</label>
					<input
						id="fullName"
						name="fullName"
						type="text"
						placeholder="Nhap ho va ten"
						value={formData.fullName}
						onChange={handleChange}
						required
						style={{ width: '100%', padding: '8px', marginTop: '6px' }}
					/>
				</div>

				<div style={{ marginBottom: '12px' }}>
					<label htmlFor="email">Email</label>
					<input
						id="email"
						name="email"
						type="email"
						placeholder="Nhap email"
						value={formData.email}
						onChange={handleChange}
						required
						style={{ width: '100%', padding: '8px', marginTop: '6px' }}
					/>
				</div>

				<div style={{ marginBottom: '12px' }}>
					<label htmlFor="phone">So dien thoai</label>
					<input
						id="phone"
						name="phone"
						type="tel"
						placeholder="Nhap so dien thoai"
						value={formData.phone}
						onChange={handleChange}
						required
						style={{ width: '100%', padding: '8px', marginTop: '6px' }}
					/>
				</div>

				<div style={{ marginBottom: '16px' }}>
					<label htmlFor="password">Mat khau</label>
					<input
						id="password"
						name="password"
						type="password"
						placeholder="Nhap mat khau"
						value={formData.password}
						onChange={handleChange}
						required
						style={{ width: '100%', padding: '8px', marginTop: '6px' }}
					/>
				</div>

				<button type="submit" style={{ width: '100%', padding: '10px' }}>
					Dang ky
				</button>
			</form>
		</div>
	);
};

export default Signup;
