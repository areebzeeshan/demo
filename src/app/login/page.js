"use client";

import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useRouter } from "next/navigation";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { FaEye as VisibilityIcon } from "react-icons/fa";
import { Label } from "../../components/ui/label";
import { LoadingSpinner } from "../../components/loader/loadingSpinner";
import { toast, Toaster } from "sonner";
import ProtectedRoute from "../../components/templates/ProtectedRoute";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loginLoading, setLoginloading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginloading(true);
    try {
      toast.success("Login successful");
      await login(email, password);
      router.push("/");
    } catch (err) {
      toast.error("Failed to login. Please check your credentials.");
      setError("Failed to login. Please check your credentials.");
    } finally {
      setLoginloading(false);
    }
  };

  return (
    <ProtectedRoute requireAuth={false}>
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <Toaster position="top-right" />
        <div className="max-w-md w-full space-y-8">
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative">
                {error}
              </div>
            )}
            <div className="rounded-md shadow-md space-y-4 p-4">
              <div>
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                  Maxon Enterprises
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                  Sign in to your account
                </p>
              </div>
              <div className="mb-4">
                <Label htmlFor="email-address">Email Address</Label>
                <Input
                  id="email-address"
                  label="Email"
                  variant="outlined"
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  label="Password"
                  variant="outlined"
                  type={showPassword ? "text" : "password"}
                  autoComplete="password"
                  placeholder="Password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <VisibilityIcon
                  color="action"
                  fontSize="md"
                  className="absolute right-2 top-1/2 cursor-pointer"
                  onClick={() => setShowPassword(!showPassword)}
                />
              </div>
              <div>
                <Button
                  variant="default"
                  type="submit"
                  style={{ width: "100%" }}
                  disabled={
                    email && password ? (loginLoading ? true : false) : ""
                  }
                  className="relative flex items-center justify-center gap-2"
                >
                  {loginLoading && <LoadingSpinner />}
                  Sign In
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </ProtectedRoute>
  );
}
