import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const addStudentCourse = () => {
    return useMutation({
        mutationFn: async ({ studentId, courseId }) => {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `http://localhost:8080/students/${studentId}/courses`,
                { courseId },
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

export default addStudentCourse;
