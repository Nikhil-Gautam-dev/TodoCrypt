import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function Navbar() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <nav className="p-4 border-b flex justify-between">
            <Link to="/" className="font-semibold">
                TodoCrypt
            </Link>

            <div className="space-x-4">
                {isAuthenticated ? (
                    <button onClick={logout}>Logout</button>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/signup">Signup</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
