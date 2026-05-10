import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getTeacherCourses = (search = '', options = {}) => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['teacherCourses', token, search],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/my-teacher-courses', {
                headers: {
                    Authorization: `Bearer ${token}`
                },
                params: { search }
            });
            return response.data.data;
        },
        enabled: (options.enabled ?? true) && !!token,
        retry: false
    });
};

export default getTeacherCourses;
