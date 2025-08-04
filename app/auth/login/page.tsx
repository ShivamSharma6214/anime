"use client";

import type React from "react";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [callbackUrl, setCallbackUrl] = useState("/");
  const [redirectMessage, setRedirectMessage] = useState<string | null>(null);

  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const cb = searchParams.get("callbackUrl");
    const msg = searchParams.get("message");
    if (cb) setCallbackUrl(cb);
    if (msg) setRedirectMessage(msg);
  }, [searchParams]);

  const setCookie = (name: string, value: string, days: number) => {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${value}; path=/; expires=${expires}; secure; samesite=strict`;
  };

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setIsLoading(true);
  setErrorMessage("");

  try {
    const response = await fetch("https://server.animatrixx.in/users/login/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email_or_username: emailOrUsername,
        password: password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Login failed");
    }

    // ✅ Store auth token in cookie (for SSR usage)
    setCookie("authToken", data.token, 7); // 7-day expiry

    // ✅ Now fetch actual user profile using token
    try {
      const profileResponse = await fetch("https://server.animatrixx.in/users/user/", {
        method: "GET",
        headers: {
          Authorization: `Token ${data.token}`,
        },
      });

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();

        // ✅ Store real profile in localStorage
        localStorage.setItem("userProfile", JSON.stringify(profileData));
      } else {
        console.warn("Profile fetch failed:", profileResponse.status);
      }
    } catch (err) {
      console.warn("Profile fetch error:", err);
    }

      // ✅ Redirect
      router.push(callbackUrl || "/");
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };


  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black flex flex-col">
      <div className="fixed top-0 left-0 p-4">
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/placeholder.svg?height=40&width=40"
            alt="Animatrixx Logo"
            width={40}
            height={40}
            className="rounded-full"
          />
          <span className="text-xl font-bold text-pink-400">Animatrixx</span>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8 bg-zinc-900 p-8 rounded-lg border border-zinc-800">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Sign In</h1>
            <p className="text-gray-400 mt-2">Welcome back to Animatrixx!</p>
          </div>

          {redirectMessage === "login_required" && (
            <div className="text-yellow-400 text-sm text-center">
              You need to login to access this page.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            {errorMessage && (
              <div className="text-red-500 text-sm text-center">{errorMessage}</div>
            )}

            <div className="space-y-2">
              <Label htmlFor="emailOrUsername">Email or Username</Label>
              <Input
                id="emailOrUsername"
                name="emailOrUsername"
                type="text"
                placeholder="email or username"
                required
                className="bg-zinc-800 border-zinc-700"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  className="bg-zinc-800 border-zinc-700 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-white"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Checkbox id="remember" />
                <Label htmlFor="remember" className="text-sm">
                  Remember me
                </Label>
              </div>
              <Link href="/auth/forgot-password" className="text-sm text-pink-400 hover:underline">
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full bg-pink-600 hover:bg-pink-700"
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>

            <div className="text-center text-sm">
              <span className="text-gray-400">Don&apos;t have an account?</span>{" "}
              <Link href="/auth/register" className="text-pink-400 hover:underline">
                Sign up
              </Link>
            </div>
          </form>
        </div>
      </div>

      <footer className="py-6 text-center text-sm text-gray-500">
        <p>© 2025 Animatrixx. All rights reserved.</p>
      </footer>
    </div>
  );
}
