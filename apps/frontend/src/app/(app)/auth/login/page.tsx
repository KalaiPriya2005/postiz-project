import { Login } from '@gitroom/frontend/components/auth/login';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: `Aram Analytics Login`,
    description: '',
};

export default async function LoginPage() {
    return <Login />;
}
