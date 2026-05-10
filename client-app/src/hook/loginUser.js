import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const loginUser = () => {
    return useMutation({
        mutationFn: async (data) => {
            const response = await axios.post('http://localhost:8080/login', data);
            return {
                token: response.data.data.token || null,
                user: response.data.data || null,
                message: response.data.message || ''
            };
        }
    });
};

export default loginUser;
