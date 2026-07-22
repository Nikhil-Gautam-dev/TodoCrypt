import { useState, useEffect } from "react";
import api from "../api/client";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/Card";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { login, isAuthenticated, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && isAuthenticated) {
            navigate("/dashboard");
        }
    }, [isAuthenticated, isLoading, navigate]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
                <p className="text-slate-500 text-xs">Loading...</p>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsSubmitting(true);

        try {
            const res = await api.post("/auth/login", { email, password });
            login(res.data.token);
            navigate("/dashboard");
        } catch (err: any) {
            setError(err?.response?.data?.message || "Login failed");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
            <Card className="w-full max-w-sm border border-[#E2E8F0] bg-white rounded-xl shadow-md">
                <CardHeader className="space-y-1 text-center pb-4">
                    <CardTitle className="text-xl font-bold text-slate-900">Welcome Back</CardTitle>
                    <CardDescription className="text-xs text-slate-500">Sign in to access your encrypted vault</CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-3">
                        {error && (
                            <div className="p-2.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                                {error}
                            </div>
                        )}
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-700">Email Address</label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                className="bg-[#F8FAFC] border-[#CBD5E1] text-slate-900 text-xs placeholder:text-slate-400 focus-visible:ring-emerald-500"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[11px] font-semibold text-slate-700">Password</label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                className="bg-[#F8FAFC] border-[#CBD5E1] text-slate-900 text-xs placeholder:text-slate-400 focus-visible:ring-emerald-500"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-3 pt-2">
                        <Button
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-md shadow-xs"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Authenticating..." : "Login"}
                        </Button>
                        <p className="text-center text-xs text-slate-500">
                            Don't have an account?{" "}
                            <Link to="/signup" className="text-emerald-700 hover:underline font-semibold">
                                Sign up
                            </Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
