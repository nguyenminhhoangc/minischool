import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const logoutUser = () => {
    return useMutation({
        mutationFn: async (token) => {
            const response = await axios.post('http://localhost:8080/logout', {}, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            return response.data;
        }
    });
};

export default logoutUser;
