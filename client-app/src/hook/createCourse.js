import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const createCourse = () => {
    return useMutation({
        mutationFn: async (courseData) => {
            const response = await axios.post('http://localhost:8080/courses', {
                name: courseData.name,
                code: courseData.code,
                title: courseData.title,
                content: courseData.content,
                teacherId: courseData.teacherId
            });
            return response.data.data;
        }
    });
};

export default createCourse;
