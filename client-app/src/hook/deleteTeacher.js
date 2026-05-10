import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const deleteTeacher = () => {
    return useMutation({
        mutationFn: async (teacherId) => {
            const response = await axios.delete(`http://localhost:8080/teachers/${teacherId}`);
            return response.data;
        }
    });
};

export default deleteTeacher;
