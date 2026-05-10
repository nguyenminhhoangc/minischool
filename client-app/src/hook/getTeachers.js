import axios from 'axios';
import { useQuery } from '@tanstack/react-query';

const getTeachers = (options = {}) => {
    return useQuery({
        queryKey: ['getTeachers'],
        queryFn: async () => {
            const response = await axios.get('http://localhost:8080/teachers');
            const raw = response.data.data;
            let teachersArray = [];

            if (Array.isArray(raw)) {
                teachersArray = raw;
            }
            else if (raw && Array.isArray(raw.teachers)) {
                teachersArray = raw.teachers;
            }
            else if (raw && Array.isArray(raw.data)) {
                teachersArray = raw.data;
            }

            return {
                teachers: teachersArray,
                rawData: raw,
                message: response.data.message || ''
            };
        },
        enabled: options.enabled ?? true,
        staleTime: 1000 * 60 * 5,
        retry: 2
    });
};

export default getTeachers;
