import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const deleteStudent = () => {
    return useMutation({
        mutationFn: async (studentId) => {
            const response = await axios.delete(`http://localhost:8080/students/${studentId}`);
            return response.data;
        }
    });
};

export default deleteStudent;
