import { Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "./ui/Button";
import { ShieldCheck, Shield } from "lucide-react";

export default function Navbar() {
    const { isAuthenticated, logout } = useAuth();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/10 backdrop-blur-xl supports-[backdrop-filter]:bg-black/5">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight text-white/90 hover:text-white transition-colors group">
                    <div className="p-1 rounded-lg bg-primary/20 group-hover:bg-primary/30 transition-colors">
                        <ShieldCheck className="w-6 h-6 text-primary" />
                    </div>
                    <span>Todo<span className="text-primary">Crypt</span></span>
                </Link>

                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <Link to="/security">
                                <Button variant="ghost" className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 flex items-center gap-1.5">
                                    <Shield className="w-4 h-4" />
                                    <span>Security</span>
                                </Button>
                            </Link>
                            <Button variant="ghost" onClick={logout} className="text-muted-foreground hover:text-white hover:bg-white/5">
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">
                                <Button variant="ghost" className="text-muted-foreground hover:text-white hover:bg-white/5">Login</Button>
                            </Link>
                            <Link to="/signup">
                                <Button className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20">
                                    Signup
                                </Button>
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
