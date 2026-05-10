import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getCompletedCourses = (options = {}) => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['completedCourses', token],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/completed-courses', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data.data;
        },
        enabled: (options.enabled ?? true) && !!token,
        retry: false
    });
};

export default getCompletedCourses;
