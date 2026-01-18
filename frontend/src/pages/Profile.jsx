import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { updateProfile } from "../services/api";

export default function Profile({ user, onProfileUpdated }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();
console.log("user from profile",user)

  useEffect(() => {
    if (!user) return;
    reset({ name: user.name || "" });
  }, [user, reset]);
  const onSubmit = async (data) => {
    try {
      const res = await updateProfile(data);
      onProfileUpdated(res.user);
      alert("Profile updated");
    } catch (err) {
      alert(err?.response?.data?.error || "Update failed");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Not logged in
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-muted/30 px-4 py-10">
      <div className="max-w-lg mx-auto bg-background rounded-xl shadow-md p-6 space-y-8">
        <h1 className="text-2xl font-semibold text-center">
          Profile Settings
        </h1>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Email</span>
            <span className="font-medium">{user.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Role</span>
            <span className="font-medium capitalize">{user.role}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-1">
            <label className="text-sm font-medium">Name</label>
            <input
              {...register("name", { required: true })}
              className="w-full h-11 px-3 rounded-md border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Your name"
            />
            {errors.name && (
              <p className="text-sm text-red-500">Name required</p>
            )}
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">New password</label>
            <input
              type="password"
              {...register("password")}
              className="w-full h-11 px-3 rounded-md border border-border focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Leave blank to keep current"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-md bg-primary text-primary-foreground font-medium hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? "Saving..." : "Update Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
