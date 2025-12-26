import React from "react";
import { useForm } from "react-hook-form";
import { login as apiLogin } from "../services/api";

export default function Login({ onAuth }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await apiLogin(data);
      onAuth(res.user, res.token);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Login failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label>Email</label>
        <input {...register("email", { required: true })} />
        {errors.email && <span>Email required</span>}
      </div>
      <div>
        <label>Password</label>
        <input type="password" {...register("password", { required: true })} />
        {errors.password && <span>Password required</span>}
      </div>
      <div>
        <button type="submit" disabled={isSubmitting}>
          Login
        </button>
      </div>
    </form>
  );
}
