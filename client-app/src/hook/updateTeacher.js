import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const updateTeacher = () => {
    return useMutation({
        mutationFn: async ({ id, payload }) => {
            const response = await axios.put(`http://localhost:8080/teachers/${id}`, payload);
            return response.data;
        }
    });
};

export default updateTeacher;
