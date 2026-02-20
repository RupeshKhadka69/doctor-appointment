import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  fetchPendingRequestsForDoctor,
  fetchScheduledRequestsForDoctor,
  scheduleNextForDoctor,
  getDoctorQueueStatus,
  startAppointment,
  completeAppointment,
} from "../services/api";
import {
  Calendar,
  Clock,
  User,
  AlertCircle,
  CheckCircle2,
  CalendarCheck,
  FileText,
  Mail,
  TrendingUp,
  Play,
  StopCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

export default function DoctorDashboard() {
  const [pending, setPending] = useState([]);
  const [scheduled, setScheduled] = useState([]);
  const [queueStatus, setQueueStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [actionBusy, setActionBusy] = useState({}); // Track busy state for each appointment

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [p, s, queue] = await Promise.all([
        fetchPendingRequestsForDoctor(),
        fetchScheduledRequestsForDoctor(),
        getDoctorQueueStatus(),
      ]);
      setPending(Array.isArray(p) ? p : []);
      setScheduled(Array.isArray(s) ? s : []);
      setQueueStatus(queue);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || err.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleScheduleNext = async () => {
    if (!window.confirm("Schedule the next pending request?")) return;
    try {
      setBusy(true);
      await scheduleNextForDoctor();
      await load();
      alert("Successfully scheduled!");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to schedule");
    } finally {
      setBusy(false);
    }
  };

  const handleStartAppointment = async (appointmentId, patientName) => {
    if (!window.confirm(`Start appointment with ${patientName}?`)) return;
    try {
      setActionBusy((prev) => ({ ...prev, [appointmentId]: true }));
      await startAppointment(appointmentId);
      await load();
      alert("Appointment started!");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to start appointment");
    } finally {
      setActionBusy((prev) => ({ ...prev, [appointmentId]: false }));
    }
  };

  const handleCompleteAppointment = async (appointmentId, patientName) => {
    if (!window.confirm(`Complete appointment with ${patientName}?`)) return;
    try {
      setActionBusy((prev) => ({ ...prev, [appointmentId]: true }));
      await completeAppointment(appointmentId);
      await load();
      alert("Appointment completed!");
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.error || "Failed to complete appointment");
    } finally {
      setActionBusy((prev) => ({ ...prev, [appointmentId]: false }));
    }
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
          <p className="text-muted-foreground text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-5 w-5" />
          <AlertDescription className="ml-2">Error: {error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  const emergencyCount = pending.filter((r) => r.isEmergency).length;
  const totalScheduled = scheduled.length;

  return (
    // <div>
    //   <h2>Doctor Dashboard</h2>

    //   <section style={{ marginBottom: 20 }}>
    //     <h3>Pending Requests</h3>
    //     <div style={{ marginBottom: 8 }}>
    //       <button
    //         onClick={handleScheduleNext}
    //         disabled={busy || pending.length === 0}
    //       >
    //         {busy ? "Scheduling..." : "Schedule Next"}
    //       </button>
    //     </div>
    //     {pending.length === 0 ? (
    //       <p>No pending requests.</p>
    //     ) : (
    //       <table style={{ width: "100%", borderCollapse: "collapse" }}>
    //         <thead>
    //           <tr>
    //             <th style={{ textAlign: "left", padding: 8 }}>Patient</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Priority</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Requested At</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Notes</th>
    //           </tr>
    //         </thead>
    //         <tbody>
    //           {pending.map((r) => (
    //             <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
    //               <td style={{ padding: 8 }}>
    //                 {r.patient?.name} ({r.patient?.email})
    //               </td>
    //               <td style={{ padding: 8 }}>
    //                 {r.isEmergency ? "Emergency" : "Normal"}
    //               </td>
    //               <td style={{ padding: 8 }}>
    //                 {new Date(r.requestedAt).toLocaleString()}
    //               </td>
    //               <td style={{ padding: 8 }}>{r.notes || "-"}</td>
    //             </tr>
    //           ))}
    //         </tbody>
    //       </table>
    //     )}
    //   </section>

    //   <section>
    //     <h3>Scheduled Appointments (Today/Upcoming)</h3>
    //     {scheduled.length === 0 ? (
    //       <p>No scheduled appointments.</p>
    //     ) : (
    //       <table style={{ width: "100%", borderCollapse: "collapse" }}>
    //         <thead>
    //           <tr>
    //             <th style={{ textAlign: "left", padding: 8 }}>Patient</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Priority</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Slot</th>
    //             <th style={{ textAlign: "left", padding: 8 }}>Notes</th>
    //           </tr>
    //         </thead>
    //         <tbody>
    //           {scheduled.map((r) => (
    //             <tr key={r._id} style={{ borderTop: "1px solid #eee" }}>
    //               <td style={{ padding: 8 }}>
    //                 {r.patient?.name} ({r.patient?.email})
    //               </td>
    //               <td style={{ padding: 8 }}>
    //                 {r.isEmergency ? "Emergency" : "Normal"}
    //               </td>
    //               <td style={{ padding: 8 }}>
    //                 {r.scheduledAt
    //                   ? new Date(r.scheduledAt).toLocaleString()
    //                   : "-"}
    //               </td>
    //               <td style={{ padding: 8 }}>{r.notes || "-"}</td>
    //             </tr>
    //           ))}
    //         </tbody>
    //       </table>
    //     )}
    //   </section>
    // </div>
    <div className="min-h-screen from-background to-accent/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Calendar className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                Doctor Dashboard
              </h1>
              <p className="text-muted-foreground mt-1">
                Manage your appointments and patient requests
              </p>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Pending Requests
                    </p>
                    <p className="text-3xl font-bold mt-2">{pending.length}</p>
                  </div>
                  <div className="p-3 bg-orange-500/10 rounded-lg">
                    <Clock className="h-6 w-6 text-orange-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Emergency Cases
                    </p>
                    <p className="text-3xl font-bold mt-2">{emergencyCount}</p>
                  </div>
                  <div className="p-3 bg-red-500/10 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-red-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Scheduled
                    </p>
                    <p className="text-3xl font-bold mt-2">{totalScheduled}</p>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg">
                    <CheckCircle2 className="h-6 w-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">
                      Total Patients
                    </p>
                    <p className="text-3xl font-bold mt-2">
                      {pending.length + scheduled.length}
                    </p>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Queue Status Section */}
        {queueStatus && (
          <Card className="border-2 shadow-lg mb-8 bg-gradient-to-r from-purple-50 to-blue-50">
            <CardHeader className="pb-6">
              <CardTitle className="text-2xl flex items-center gap-2">
                <TrendingUp className="h-6 w-6 text-purple-600" />
                Today's Queue Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Current Patient */}
                {queueStatus.currentPatient ? (
                  <div className="p-4 bg-white border-2 border-purple-200 rounded-xl">
                    <h4 className="font-semibold text-lg text-gray-900 mb-3">
                      <span className="inline-block w-3 h-3 bg-green-500 rounded-full mr-2"></span>
                      Currently Seeing
                    </h4>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {queueStatus.currentPatient.patientName}
                        </p>
                        <p className="text-sm text-gray-500">
                          {queueStatus.currentPatient.patientEmail}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Scheduled:</span>{" "}
                          {new Date(
                            queueStatus.currentPatient.scheduledAt,
                          ).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      {queueStatus.currentPatient.status === "in_progress" && (
                        <Button
                          onClick={() =>
                            handleCompleteAppointment(
                              queueStatus.currentPatient._id,
                              queueStatus.currentPatient.patientName,
                            )
                          }
                          disabled={actionBusy[queueStatus.currentPatient._id]}
                          className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                        >
                          {actionBusy[queueStatus.currentPatient._id] ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Completing...
                            </>
                          ) : (
                            <>
                              <StopCircle className="h-4 w-4" />
                              Complete
                            </>
                          )}
                        </Button>
                      )}
                      {queueStatus.currentPatient.status === "scheduled" && (
                        <Button
                          onClick={() =>
                            handleStartAppointment(
                              queueStatus.currentPatient._id,
                              queueStatus.currentPatient.patientName,
                            )
                          }
                          disabled={actionBusy[queueStatus.currentPatient._id]}
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                        >
                          {actionBusy[queueStatus.currentPatient._id] ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              Starting...
                            </>
                          ) : (
                            <>
                              <Play className="h-4 w-4" />
                              Start
                            </>
                          )}
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-white border-2 border-gray-200 rounded-xl text-center text-gray-600">
                    No patients scheduled for now
                  </div>
                )}

                {/* Waiting Patients */}
                {queueStatus.allAppointments &&
                  queueStatus.allAppointments.length > 1 && (
                    <div className="p-4 bg-white border-2 border-gray-200 rounded-xl">
                      <h4 className="font-semibold text-lg text-gray-900 mb-3">
                        <span className="inline-block w-3 h-3 bg-orange-500 rounded-full mr-2"></span>
                        Waiting ({queueStatus.allAppointments.length - 1})
                      </h4>
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {queueStatus.allAppointments
                          .slice(1)
                          .map((apt, idx) => (
                            <div
                              key={apt._id}
                              className="p-3 bg-gray-50 rounded-lg border border-gray-200 flex items-start justify-between"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-gray-700">
                                    #{idx + 1} - {apt.patientName}
                                  </span>
                                </div>
                                <div className="mt-1 flex flex-col sm:flex-row sm:items-center gap-2 text-xs text-gray-600">
                                  <span className="font-medium">
                                    {apt.estimatedWaitTime !== null
                                      ? `Wait: ${apt.estimatedWaitTime} min`
                                      : "Wait: N/A"}
                                  </span>
                                  <span>•</span>
                                  <span className="font-medium">
                                    {apt.patientsAhead} ahead
                                  </span>
                                </div>
                              </div>
                              {apt.status === "scheduled" && (
                                <Button
                                  onClick={() =>
                                    handleStartAppointment(
                                      apt._id,
                                      apt.patientName,
                                    )
                                  }
                                  disabled={actionBusy[apt._id]}
                                  size="sm"
                                  className="ml-2 bg-blue-500 hover:bg-blue-600 flex items-center gap-1"
                                >
                                  {actionBusy[apt._id] ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Play className="h-3 w-3" />
                                  )}
                                </Button>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Pending Requests Section */}
        <Card className="border-2 shadow-lg mb-8">
          <CardHeader className="pb-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-2xl flex items-center gap-2">
                  <Clock className="h-6 w-6 text-primary" />
                  Pending Requests
                </CardTitle>
                <p className="text-muted-foreground mt-2">
                  Review and schedule patient appointments
                </p>
              </div>
              <Button
                onClick={handleScheduleNext}
                disabled={busy || pending.length === 0}
                size="lg"
                className="w-full sm:w-auto hover:scale-105 transition-transform cursor-pointer border-2 "
              >
                <CalendarCheck className="h-5 w-5 mr-2" />
                {busy ? "Scheduling..." : "Schedule Next"}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <div className="text-center py-12">
                <div className="p-6 bg-accent/50 rounded-full w-fit mx-auto mb-4">
                  <CheckCircle2 className="h-12 w-12 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-lg">
                  No pending requests
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  All caught up! Great job.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {pending.map((r) => (
                  <div
                    key={r._id}
                    className="p-6 border-2 border-border rounded-xl hover:bg-accent/50 hover:border-primary/50 transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-primary/10 rounded-lg">
                            <User className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                              <h3 className="text-lg font-semibold">
                                {r.patient?.name}
                              </h3>
                              {r.isEmergency && (
                                <Badge
                                  variant="destructive"
                                  className="flex items-center gap-1"
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  Emergency
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                              <Mail className="h-4 w-4" />
                              {r.patient?.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="h-4 w-4" />
                              <span>Requested:</span>
                              <span className="font-medium">
                                {new Date(r.requestedAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                        {r.notes && (
                          <div className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg">
                            <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-sm font-medium mb-1">Notes:</p>
                              <p className="text-sm text-muted-foreground">
                                {r.notes}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scheduled Appointments Section */}
        <Card className="border-2 shadow-lg">
          <CardHeader className="pb-6">
            <CardTitle className="text-2xl flex items-center gap-2">
              <CalendarCheck className="h-6 w-6 text-primary" />
              Scheduled Appointments
            </CardTitle>
            <p className="text-muted-foreground mt-2">
              Today and upcoming appointments
            </p>
          </CardHeader>
          <CardContent>
            {scheduled.length === 0 ? (
              <div className="text-center py-12">
                <div className="p-6 bg-accent/50 rounded-full w-fit mx-auto mb-4">
                  <Calendar className="h-12 w-12 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-lg">
                  No scheduled appointments
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  Schedule pending requests to get started
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {scheduled.map((r) => (
                  <div
                    key={r._id}
                    className="p-6 border-2 border-border rounded-xl hover:bg-accent/50 hover:border-primary/50 transition-all"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="flex-1 space-y-4">
                        <div className="flex items-start gap-4">
                          <div className="p-2 bg-green-500/10 rounded-lg">
                            <User className="h-5 w-5 text-green-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                              <h3 className="text-lg font-semibold">
                                {r.patient?.name}
                              </h3>
                              {r.isEmergency && (
                                <Badge
                                  variant="destructive"
                                  className="flex items-center gap-1"
                                >
                                  <AlertCircle className="h-3 w-3" />
                                  Emergency
                                </Badge>
                              )}
                              <Badge className="bg-green-100 text-green-800 border border-green-300">
                                {r.status || "scheduled"}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                              <Mail className="h-4 w-4" />
                              {r.patient?.email}
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <CalendarCheck className="h-4 w-4 text-green-600" />
                              <span className="text-muted-foreground">
                                Scheduled:
                              </span>
                              <span className="font-semibold text-foreground">
                                {r.scheduledAt
                                  ? new Date(r.scheduledAt).toLocaleDateString(
                                      "en-US",
                                      {
                                        weekday: "short",
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      },
                                    )
                                  : "-"}
                              </span>
                            </div>
                          </div>
                        </div>
                        {r.notes && (
                          <div className="flex items-start gap-3 p-4 bg-accent/50 rounded-lg">
                            <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                            <div>
                              <p className="text-sm font-medium mb-1">Notes:</p>
                              <p className="text-sm text-muted-foreground">
                                {r.notes}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-2 lg:flex-col w-full lg:w-auto">
                        {r.status === "scheduled" && (
                          <Button
                            onClick={() =>
                              handleStartAppointment(r._id, r.patient?.name)
                            }
                            disabled={actionBusy[r._id]}
                            className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                          >
                            {actionBusy[r._id] ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Starting...
                              </>
                            ) : (
                              <>
                                <Play className="h-4 w-4" />
                                Start
                              </>
                            )}
                          </Button>
                        )}
                        {r.status === "in_progress" && (
                          <Button
                            onClick={() =>
                              handleCompleteAppointment(r._id, r.patient?.name)
                            }
                            disabled={actionBusy[r._id]}
                            className="bg-green-600 hover:bg-green-700 flex items-center gap-2"
                          >
                            {actionBusy[r._id] ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Completing...
                              </>
                            ) : (
                              <>
                                <StopCircle className="h-4 w-4" />
                                Complete
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
