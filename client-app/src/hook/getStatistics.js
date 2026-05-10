import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getStatistics = () => {
    const token = localStorage.getItem('token');

    return useQuery({
        queryKey: ['statistics', token],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/statistics', {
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

export default getStatistics;
