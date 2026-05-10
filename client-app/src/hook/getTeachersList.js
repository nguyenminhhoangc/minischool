import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getTeachersList = (page = 1, limit = 10) => {
    return useQuery({
        queryKey: ['teachersList', page, limit],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/teachers', {
                params: { page, limit }
            });
            return response.data.data;
        }
    });
};

export default getTeachersList;
