import { reactive } from 'vue';
import router from './router';

// Helper to get from localStorage
const savedUser = JSON.parse(localStorage.getItem('farovon_user') || 'null');
if (savedUser) {
    if (!savedUser.id && savedUser.userId) savedUser.id = savedUser.userId;
    if (!savedUser.userId && savedUser.id) savedUser.userId = savedUser.id;
}

export const store = reactive({
    registrationStep: 1,
    registrationData: {
        registration_role: '',
        full_name: '',
        email: '',
        phone: '',
        password: '',
        location_id: '',
        position_id: '',
        status: '',
        experience: '',
        emergency_phone: '',
        emergency_email: '',
        selected_interests: []
    },
    user: savedUser,

    nextStep() {
        this.registrationStep++;
    },

    prevStep() {
        this.registrationStep--;
    },

    setRole(role) {
        this.registrationData.registration_role = role;
        this.nextStep();
    },

    logout() {
        this.user = null;
        localStorage.removeItem('farovon_user');
        router.push('/');
    },

    async submitRegistration() {
        try {
            const API = `http://${window.location.hostname}:5001`;
            const response = await fetch(`${API}/api/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(this.registrationData)
            });
            const data = await response.json();
            if (response.ok) {
                // Automatically fetch profile after registration
                const API = `http://${window.location.hostname}:5001`;
                const profileRes = await fetch(`${API}/api/profile/${data.userId}`);
                const userData = await profileRes.json();
                this.user = userData;

                // Persist
                localStorage.setItem('farovon_user', JSON.stringify(userData));

                router.push('/dashboard/profile');
                return true;
            } else {
                alert(data.error);
                return false;
            }
        } catch (error) {
            console.error('Registration failed:', error);
            return false;
        }
    }
});
