import React from "react";
import { useForm } from "react-hook-form";
import { addDoctor } from "../services/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
``;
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
      <h3 className="text-xl font-semibold mb-6">Add Doctor</h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-sm font-medium">Name</label>
            <Input {...register("name", { required: true })} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Email</label>
            <Input {...register("email", { required: true })} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Password</label>
            <Input type="password" {...register("password")} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Department</label>
            <Input {...register("department")} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Start Time</label>
            <Input type="time" placeholder="09:00" {...register("startTime")} />
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">End Time</label>
            <Input type="time" placeholder="17:00" {...register("endTime")} />
          </div>
        </div>

        <div className="space-y-1 max-w-xs">
          <label className="text-sm font-medium">Slot Duration</label>
          <Input type="number" {...register("slotDuration")} />
        </div>

        <Button type="submit" variant="outline" disabled={isSubmitting}>
          Add Doctor
        </Button>
      </form>
    </div>
  );
}
