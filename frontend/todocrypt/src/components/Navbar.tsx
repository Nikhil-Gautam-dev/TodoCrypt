import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "./ui/Button";

export default function Navbar() {
    const { isAuthenticated, logout } = useAuth();
    const location = useLocation();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm shadow-xs">
            <div className="mx-auto flex h-16 items-center justify-between px-6 md:px-10 max-w-7xl">
                <Link to="/" className="flex items-center gap-3">
                    <span className="font-bold text-xl tracking-tight text-slate-900">Todo<span className="text-emerald-600">Crypt</span></span>
                    <span className="text-xs px-2.5 py-0.5 rounded bg-slate-100 text-slate-600 font-mono border border-slate-200 font-medium">
                        v1.0 CSFLE
                    </span>
                </Link>

                <div className="flex items-center gap-3">
                    {isAuthenticated ? (
                        <>
                            <Link to="/dashboard">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`text-sm font-semibold px-4 h-9 rounded-md transition-colors ${
                                        location.pathname === "/dashboard"
                                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                            : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                                    }`}
                                >
                                    Vault
                                </Button>
                            </Link>

                            <Link to="/security">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className={`text-sm font-semibold px-4 h-9 rounded-md transition-colors ${
                                        location.pathname === "/security"
                                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                            : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                                    }`}
                                >
                                    Security Logs
                                </Button>
                            </Link>

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={logout}
                                className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 h-9 px-3.5 text-sm font-medium transition-colors ml-1"
                            >
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                <Button variant="ghost" size="sm" className="text-slate-700 hover:text-slate-900 hover:bg-slate-100 h-9 text-sm font-medium px-4">
                                    Login
                                </Button>
                            </Link>
                            <Link to="/signup">
                                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold h-9 text-sm px-4 rounded-md shadow-xs">
                                    Sign Up
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
