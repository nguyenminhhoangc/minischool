import axios from "axios";
import { useQuery } from "@tanstack/react-query";

const getCourse = (page = 1, limit = 10, search = '', options = {}) => {
    return useQuery({
        queryKey: ["getCourse", { page, limit, search }],
        queryFn: async () => {
            const response = await axios.get(`http://localhost:8080/courses`, {
                params: { page, limit, search }
            });
            return {
                courses: response.data.data || [],
                pagination: response.data.pagination || {},
            };
        },
        enabled: options.enabled ?? true,
        staleTime: 1000 * 60 * 5, // cache 5 phút
        retry: 2
    });
};

export default getCourse;