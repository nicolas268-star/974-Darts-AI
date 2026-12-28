import {requireAdmin} from '@/lib/auth/session';
import Dashboard from './dashboard';
export const dynamic='force-dynamic';
export default async function VocAdmin(){await requireAdmin();return <Dashboard/>;}
