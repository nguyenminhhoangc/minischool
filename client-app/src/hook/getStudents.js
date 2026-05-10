import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getStudents = (page = 1, limit = 10) => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['students', token, page, limit],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/students', {
                params: { page, limit },
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data.data;
        },
        enabled: !!token,
        retry: false
    });
};

export default getStudents;
