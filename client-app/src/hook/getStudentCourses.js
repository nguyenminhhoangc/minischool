import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getStudentCourses = (search = '', options = {}) => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['studentCourses', token, search],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/my-courses', {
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

export default getStudentCourses;
