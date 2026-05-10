import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const markCourseComplete = () => {
    return useMutation({
        mutationFn: async (courseCode) => {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:8080/courses/${courseCode}/complete`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            return response.data;
        }
    });
};

export default markCourseComplete;
