import React from "react";
import { useForm } from "react-hook-form";
import { register as apiRegister } from "../services/api";

export default function Register({ onAuth }) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await apiRegister(data);
      // res: { user, token }
      onAuth(res.user, res.token);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Register failed");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div>
        <label>Name</label>
        <input {...register("name", { required: true })} />
        {errors.name && <span>Name required</span>}
      </div>
      <div>
        <label>Email</label>
        <input {...register("email", { required: true })} />
        {errors.email && <span>Email required</span>}
      </div>
      <div>
        <label>Password</label>
        <input
          type="password"
          {...register("password", { required: true, minLength: 6 })}
        />
        {errors.password && <span>Password (min 6 chars)</span>}
      </div>
      <div>
        <label>Role</label>
        <select {...register("role")} defaultValue="patient">
          <option value="patient">patient</option>
          <option value="doctor">doctor</option>
          <option value="admin">admin</option>
        </select>
      </div>
      <div>
        <button type="submit" disabled={isSubmitting}>
          Register
        </button>
      </div>
    </form>
  );
}
