import React from "react";
import { useForm } from "react-hook-form";
import { addDoctor } from "../services/api";

export default function AddDoctor() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({ defaultValues: { slotDuration: 30 } });
  const onSubmit = async (data) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        department: data.department,
        startTime: data.startTime,
        endTime: data.endTime,
        slotDuration: Number(data.slotDuration),
      };
      const res = await addDoctor(payload);
      alert("Doctor added: " + res.name);
      reset();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to add doctor");
    }
  };

  return (
    <div>
      <h3>Add Doctor</h3>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label>Name</label>
          <input {...register("name", { required: true })} />
          {errors.name && <span>Name required</span>}
        </div>
        <div>
          <label>Email</label>
          <input
            {...register("email", {
              required: true,
              pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            })}
            placeholder="doctor@example.com"
          />
          {errors.email && <span>Valid email required</span>}
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            {...register("password", { required: true, minLength: 6 })}
            placeholder="min 6 characters"
          />
          {errors.password && <span>Password (min 6 chars)</span>}
        </div>
        <div>
          <label>Department</label>
          <input {...register("department", { required: true })} />
          {errors.department && <span>Department required</span>}
        </div>
        <div>
          <label>Start Time (HH:MM)</label>
          <input
            {...register("startTime", {
              required: true,
              pattern: /^\d{2}:\d{2}$/,
            })}
            placeholder="09:00"
          />
          {errors.startTime && <span>Start time required (HH:MM)</span>}
        </div>
        <div>
          <label>End Time (HH:MM)</label>
          <input
            {...register("endTime", {
              required: true,
              pattern: /^\d{2}:\d{2}$/,
            })}
            placeholder="17:00"
          />
          {errors.endTime && <span>End time required (HH:MM)</span>}
        </div>
        <div>
          <label>Slot Duration (minutes)</label>
          <input
            type="number"
            {...register("slotDuration", { required: true, min: 5 })}
          />
          {errors.slotDuration && <span>Slot duration required (minutes)</span>}
        </div>
        <div>
          <button type="submit" disabled={isSubmitting}>
            Add Doctor
          </button>
        </div>
      </form>
    </div>
  );
}
