import {Navigate, Outlet} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'

function ProtectedRoute({guestOnly = false}) {
    const {user, loading} = useAuth();

    if(loading) return <p className="text-center p-8">Loading...</p>;
    if(guestOnly && user) return <Navigate to="/" replace/>;
    if(!guestOnly && !user) return <Navigate to="/login" replace/>;

    return <Outlet />;
}

export default ProtectedRoute;