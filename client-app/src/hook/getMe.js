import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getMe = () => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['me', token],
        queryFn: async () => {
            if (!token) {
                throw new Error('No token');
            }
            const response = await axios.get('http://localhost:8080/me', {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data.data || null;
        },
        enabled: !!token,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: false
    });
};

export default getMe;
