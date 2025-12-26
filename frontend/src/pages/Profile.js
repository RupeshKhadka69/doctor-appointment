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
  const [info, setInfo] = useState(user || null);

  useEffect(() => {
    setInfo(user);
    reset({ name: user?.name || "" });
  }, [user, reset]);

  const onSubmit = async (data) => {
    try {
      const res = await updateProfile(data);
      onProfileUpdated(res.user);
      alert("Profile updated");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Update failed");
    }
  };

  if (!info) return <p>Not logged in.</p>;

  return (
    <div>
      <h3>Profile</h3>
      <p>
        <strong>Email:</strong> {info.email}
      </p>
      <p>
        <strong>Role:</strong> {info.role}
      </p>

      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label>Name</label>
          <input {...register("name", { required: true })} />
          {errors.name && <span>Name required</span>}
        </div>
        <div>
          <label>New password</label>
          <input type="password" {...register("password")} />
        </div>
        <div>
          <button type="submit" disabled={isSubmitting}>
            Update Profile
          </button>
        </div>
      </form>
    </div>
  );
}
