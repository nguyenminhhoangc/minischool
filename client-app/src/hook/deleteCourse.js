import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const deleteCourse = () => {
    return useMutation({
        mutationFn: async (courseCode) => {
            const response = await axios.delete(`http://localhost:8080/courses/${courseCode}`);
            return {
                message: response.data.message || '',
                data: response.data.data || null
            };
        }
    });
};

export default deleteCourse;
