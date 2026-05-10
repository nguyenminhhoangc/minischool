import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const updateStudent = () => {
    return useMutation({
        mutationFn: async ({ id, payload }) => {
            const response = await axios.put(`http://localhost:8080/students/${id}`, payload);
            return response.data;
        }
    });
};

export default updateStudent;
