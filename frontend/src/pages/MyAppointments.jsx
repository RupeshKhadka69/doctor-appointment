import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Calendar,
  Clock,
  User,
  AlertCircle,
  Loader2,
  FileText,
  RefreshCw,
  Bell,
  Check,
  Clock3,
} from "lucide-react";
import { Button } from "@/components/ui/button";

import { fetchMyRequests, getWaitTime } from "../services/api";

function formatDateTime(val) {
  if (!val) return "Not assigned";
  try {
    return new Date(val).toLocaleString();
  } catch (e) {
    return String(val);
  }
}

export default function MyAppointments() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [waitTimes, setWaitTimes] = useState({}); // Store wait times for each appointment
  const [loadingWaitTimes, setLoadingWaitTimes] = useState({});

  const loadAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchMyRequests();
      setRequests(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.error || err.message || "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Fetch wait time for each appointment
  useEffect(() => {
    requests.forEach((r) => {
      if (r.status === "scheduled" || r.status === "in_progress") {
        fetchWaitTime(r._id);
      }
    });
  }, [requests]);

  const fetchWaitTime = async (appointmentId) => {
    try {
      setLoadingWaitTimes((prev) => ({ ...prev, [appointmentId]: true }));
      const waitData = await getWaitTime(appointmentId);
      setWaitTimes((prev) => ({ ...prev, [appointmentId]: waitData }));
    } catch (err) {
      console.error(`Failed to fetch wait time for ${appointmentId}:`, err);
      setWaitTimes((prev) => ({
        ...prev,
        [appointmentId]: { estimatedWaitTime: null, error: true },
      }));
    } finally {
      setLoadingWaitTimes((prev) => ({ ...prev, [appointmentId]: false }));
    }
  };

  const handleRefreshWaitTimes = () => {
    requests.forEach((r) => {
      if (r.status === "scheduled" || r.status === "in_progress") {
        fetchWaitTime(r._id);
      }
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
      case "scheduled":
        return "bg-green-100 text-green-700 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-700 border-red-200";
      case "completed":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "in_progress":
        return "bg-purple-100 text-purple-700 border-purple-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <Check className="w-4 h-4" />;
      case "in_progress":
        return <Clock3 className="w-4 h-4" />;
      case "scheduled":
        return <Calendar className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  // Get unread notifications from user (from user profile)
  const notifications = [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Notifications Section */}
        {notifications.length > 0 && (
          <Card className="border-amber-200 bg-amber-50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-amber-900">
                <Bell className="w-5 h-5" />
                Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notifications.map((notif, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border ${
                    notif.type === "alert"
                      ? "bg-red-50 border-red-200 text-red-800"
                      : notif.type === "warning"
                        ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                        : "bg-blue-50 border-blue-200 text-blue-800"
                  }`}
                >
                  <p className="text-sm font-medium">{notif.message}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Main Appointments Card */}
        <Card className="border-none shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-6 h-6 text-blue-600" />
                <div>
                  <CardTitle className="text-2xl font-bold text-gray-900">
                    My Appointments
                  </CardTitle>
                  <CardDescription>
                    View and manage all your appointment requests
                  </CardDescription>
                </div>
              </div>
              <Button
                onClick={handleRefreshWaitTimes}
                variant="outline"
                size="sm"
                disabled={loading || loadingWaitTimes}
                className="flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-600 font-medium">
                  Loading your appointments...
                </p>
              </div>
            ) : error ? (
              <Alert className="border-red-200 bg-red-50">
                <AlertCircle className="w-4 h-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <strong>Error:</strong> {error}
                </AlertDescription>
              </Alert>
            ) : requests.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-medium">
                  No appointment requests yet.
                </p>
                <p className="text-gray-500 text-sm mt-2">
                  Your scheduled appointments will appear here.
                </p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Doctor
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Preferred Date
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Assigned Slot
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Priority
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Wait Time
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Status
                        </th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">
                          Requested
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {requests.map((r) => {
                        const assigned =
                          r.assignedSlot ||
                          r.scheduledAt ||
                          r.appointmentStart ||
                          r.start ||
                          r.assignedStart;
                        const waitData = waitTimes[r._id];
                        const isLoadingWait = loadingWaitTimes[r._id];

                        return (
                          <tr
                            key={r._id}
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-start gap-2">
                                <User className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                                <div>
                                  <p className="font-semibold text-gray-900">
                                    {r.doctor?.name}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {r.doctor?.department}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-gray-700">
                              {r.preferredDate
                                ? new Date(r.preferredDate).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      year: "numeric",
                                    },
                                  )
                                : "-"}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2 text-gray-700">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span className="text-sm">
                                  {formatDateTime(assigned)}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                  r.isEmergency
                                    ? "bg-red-100 text-red-700 border border-red-200"
                                    : "bg-blue-100 text-blue-700 border border-blue-200"
                                }`}
                              >
                                {r.isEmergency && (
                                  <AlertCircle className="w-3 h-3" />
                                )}
                                {r.isEmergency ? "Emergency" : "Normal"}
                              </span>
                            </td>
                            <td className="py-4 px-4">
                              {isLoadingWait ? (
                                <div className="flex items-center gap-1">
                                  <Loader2 className="w-3 h-3 animate-spin text-gray-400" />
                                  <span className="text-sm text-gray-500">
                                    Loading...
                                  </span>
                                </div>
                              ) : waitData?.estimatedWaitTime !== null &&
                                waitData?.estimatedWaitTime !== undefined ? (
                                <div className="text-sm">
                                  <p className="font-semibold text-orange-600">
                                    {waitData.estimatedWaitTime} min
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {waitData.patientsAhead || 0} ahead
                                  </p>
                                </div>
                              ) : (
                                <span className="text-sm text-gray-500">
                                  N/A
                                </span>
                              )}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}
                              >
                                {getStatusIcon(r.status)}
                                {r.status || "pending"}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-gray-600 text-sm">
                              {r.requestedAt
                                ? new Date(r.requestedAt).toLocaleString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    },
                                  )
                                : "-"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="lg:hidden space-y-4">
                  {requests.map((r) => {
                    const assigned =
                      r.assignedSlot ||
                      r.scheduledAt ||
                      r.appointmentStart ||
                      r.start ||
                      r.assignedStart;
                    const waitData = waitTimes[r._id];
                    const isLoadingWait = loadingWaitTimes[r._id];

                    return (
                      <Card key={r._id} className="border border-gray-200">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-2">
                              <User className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {r.doctor?.name}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {r.doctor?.department}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}
                            >
                              {getStatusIcon(r.status)}
                              {r.status || "pending"}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">
                                Preferred Date
                              </p>
                              <p className="text-gray-900 font-medium">
                                {r.preferredDate
                                  ? new Date(
                                      r.preferredDate,
                                    ).toLocaleDateString("en-US", {
                                      month: "short",
                                      day: "numeric",
                                    })
                                  : "-"}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Wait Time</p>
                              {isLoadingWait ? (
                                <div className="flex items-center gap-1">
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                  <span className="text-xs">...</span>
                                </div>
                              ) : waitData?.estimatedWaitTime !== null &&
                                waitData?.estimatedWaitTime !== undefined ? (
                                <p className="text-gray-900 font-medium text-orange-600">
                                  {waitData.estimatedWaitTime} min
                                </p>
                              ) : (
                                <p className="text-gray-900 font-medium">N/A</p>
                              )}
                            </div>
                          </div>

                          <div>
                            <p className="text-gray-500 text-xs mb-1">
                              Assigned Slot
                            </p>
                            <div className="flex items-center gap-2 text-gray-900 text-sm">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span>{formatDateTime(assigned)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                r.isEmergency
                                  ? "bg-red-100 text-red-700 border border-red-200"
                                  : "bg-blue-100 text-blue-700 border border-blue-200"
                              }`}
                            >
                              {r.isEmergency && (
                                <AlertCircle className="w-3 h-3" />
                              )}
                              {r.isEmergency ? "Emergency" : "Normal"}
                            </span>
                            <p className="text-xs text-gray-500">
                              Requested:{" "}
                              {r.requestedAt
                                ? new Date(r.requestedAt).toLocaleDateString(
                                    "en-US",
                                    {
                                      month: "short",
                                      day: "numeric",
                                    },
                                  )
                                : "-"}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
