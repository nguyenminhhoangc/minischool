import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getCourseByCode = (code) => {
    return useQuery({
        queryKey: ['getCourseByCode', code],
        queryFn: async () => {
            const response = await axios.get(`http://localhost:8080/courses/${code}`);
            return {
                course: response.data.data || null,
                message: response.data.message || ''
            };
        },
        enabled: !!code,
        staleTime: 1000 * 60 * 5,
        retry: 2
    });
};

export default getCourseByCode;
