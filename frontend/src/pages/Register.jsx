import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { register as apiRegister } from "../services/api";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

import {
  User,
  Mail,
  Lock,
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  Shield,
  Stethoscope,
} from "lucide-react";

export default function Register({ onAuth }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { role: "patient" },
  });

  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState("");

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const res = await apiRegister(data);
      onAuth(res.user, res.token);
    } catch (err) {
      setServerError(err?.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen  from-background to-accent/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 shadow-2xl">
        <CardHeader className="space-y-4 pb-8 text-center">
          <div className="flex justify-center">
            <div className="p-4 bg-primary/10 rounded-2xl">
              <UserPlus className="h-10 w-10 text-primary" />
            </div>
          </div>

          <div>
            <CardTitle className="text-3xl font-bold">
              Create Account
            </CardTitle>
            <CardDescription className="text-base mt-2">
              Start managing appointments today
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Server Error */}
            {serverError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            {/* Name */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <User className="h-4 w-4" />
                Full Name
              </label>
              <input
                type="text"
                placeholder="John Doe"
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                {...register("name", { required: "Name required" })}
              />
              {errors.name && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.name.message}
                </p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Mail className="h-4 w-4" />
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                {...register("email", { required: "Email required" })}
              />
              {errors.email && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Lock className="h-4 w-4" />
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-3 border-2 border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary pr-12"
                  {...register("password", {
                    required: "Password required",
                    minLength: {
                      value: 6,
                      message: "Minimum 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-600 flex items-center gap-1">
                  <AlertCircle className="h-4 w-4" />
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Role */}
            {/* <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium">
                <Shield className="h-4 w-4" />
                Account Type
              </label>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: "patient", label: "Patient", icon: User },
                  { value: "doctor", label: "Doctor", icon: Stethoscope },
                  { value: "admin", label: "Admin", icon: Shield },
                ].map((r) => (
                  <label
                    key={r.value}
                    className={`cursor-pointer p-3 border-2 rounded-lg text-center transition ${
                      role === r.value
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <input
                      type="radio"
                      value={r.value}
                      className="hidden"
                      {...register("role")}
                    />
                    <r.icon className="h-5 w-5 mx-auto mb-1" />
                    <span className="text-xs font-medium">
                      {r.label}
                    </span>
                  </label>
                ))}
              </div>
            </div> */}

            {/* Submit */}
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-6 text-base font-semibold shadow-lg"
            >
              {isSubmitting ? (
                <>
                  <span className="h-5 w-5 mr-2 animate-spin rounded-full border-2 border-white border-r-transparent" />
                  Creating account
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5 mr-2" />
                  Create Account
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
