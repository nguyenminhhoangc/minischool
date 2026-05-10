import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const registerStudent = () => {
    return useMutation({
        mutationFn: async (studentData) => {
            const response = await axios.post('http://localhost:8080/register/students', {
                name: studentData.name,
                email: studentData.email,
                password: studentData.password,
                phoneNumber: studentData.phoneNumber,
                address: studentData.address || '',
                identity: studentData.identity || '',
                dob: studentData.dob || new Date(),
                role: 'STUDENT',
                type: studentData.type || 'full-time',
                teacherId: studentData.teacherId
            });
            return response.data.data;
        }
    });
};

export default registerStudent;
