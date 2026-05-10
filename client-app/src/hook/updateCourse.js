import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const updateCourse = () => {
    return useMutation({
        mutationFn: async (courseData) => {
            const { code, name, newCode, title, content, teacherId } = courseData;
            const response = await axios.put(`http://localhost:8080/courses/${code}`, {
                name,
                newCode,
                title,
                content,
                teacherId
            });
            return response.data;
        }
    });
};

export default updateCourse;
