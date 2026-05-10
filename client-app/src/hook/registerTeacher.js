import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const registerTeacher = () => {
    return useMutation({
        mutationFn: async (teacherData) => {
            const response = await axios.post('http://localhost:8080/register/teachers', {
                name: teacherData.name,
                email: teacherData.email,
                password: teacherData.password,
                phoneNumber: teacherData.phoneNumber,
                address: teacherData.address || '',
                identity: teacherData.identity || '',
                dob: teacherData.dob || new Date(),
                role: 'TEACHER',
                type: 'full-time',
                editer: teacherData.editer || 'admin'
            });
            return response.data.data;
        }
    });
};

export default registerTeacher;
