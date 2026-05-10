import axios from 'axios';
import { useMutation } from '@tanstack/react-query';

const changePassword = () => {
    return useMutation({
        mutationFn: async ({ oldPassword, newPassword }) => {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                'http://localhost:8080/change-password',
                { oldPassword, newPassword },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            return response.data;
        }
    });
};

export default changePassword;
