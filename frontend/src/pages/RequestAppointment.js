import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { fetchDoctors, requestAppointment } from "../services/api";

export default function RequestAppointment() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { isEmergency: false } });
  const [doctors, setDoctors] = useState([]);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    fetchDoctors()
      .then(setDoctors)
      .catch((err) => console.error(err));
  }, []);

  const onSubmit = async (data) => {
    try {
      const res = await requestAppointment({
        doctorId: data.doctorId,
        isEmergency: data.isEmergency,
        notes: data.notes,
        preferredDate: data.preferredDate || undefined,
      });
      setResponse(res);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Request failed");
    }
  };

  return (
    <div>
      <h2>Request Appointment</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div>
          <label>Doctor</label>
          <select {...register("doctorId", { required: true })}>
            <option value="">Select a doctor</option>
            {doctors.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} — {d.department}
              </option>
            ))}
          </select>
          {errors.doctorId && <span>Doctor required</span>}
        </div>
        <div>
          <label>Preferred date</label>
          <input
            type="date"
            {...register("preferredDate", { required: true })}
          />
          {errors.preferredDate && <span>Date required</span>}
        </div>
        <div>
          <label>Emergency</label>
          <input type="checkbox" {...register("isEmergency")} />
        </div>
        <div>
          <label>Notes</label>
          <textarea {...register("notes")} />
        </div>
        <div>
          <button type="submit" disabled={isSubmitting}>
            Request
          </button>
        </div>
      </form>

      {response && (
        <div style={{ marginTop: 12 }}>
          <h3>Request created</h3>
          <p>
            Doctor: {response.doctor?.name} ({response.doctor?.department})
          </p>
          <p>Priority: {response.isEmergency ? "Emergency" : "Normal"}</p>
          <p>Waiting time: {response.waitingTimeMinutes ?? "N/A"} minutes</p>
          <p>Notes: {response.notes}</p>
        </div>
      )}
    </div>
  );
}
