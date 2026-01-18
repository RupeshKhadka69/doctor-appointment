import React, { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, Clock, User, AlertCircle, Loader2, FileText } from 'lucide-react';



import { fetchMyRequests } from "../services/api";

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

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    fetchMyRequests()
      .then((res) => {
        if (!mounted) return;
        setRequests(Array.isArray(res) ? res : []);
      })
      .catch((err) => {
        console.error(err);
        if (!mounted) return;
        setError(err?.response?.data?.error || err.message || "Failed to load");
      })
      .finally(() => mounted && setLoading(false));

    return () => (mounted = false);
  }, []);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'cancelled':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'completed':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="w-6 h-6 text-blue-600" />
              My Appointments
            </CardTitle>
            <CardDescription>
              View and manage all your appointment requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin mb-4" />
                <p className="text-gray-600 font-medium">Loading your appointments...</p>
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
                <p className="text-gray-600 text-lg font-medium">No appointment requests yet.</p>
                <p className="text-gray-500 text-sm mt-2">Your scheduled appointments will appear here.</p>
              </div>
            ) : (
              <>
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 bg-gray-50">
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Doctor</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Preferred Date</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Assigned Slot</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Priority</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Wait Time</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Requested</th>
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
                        return (
                          <tr key={r._id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4">
                              <div className="flex items-start gap-2">
                                <User className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                                <div>
                                  <p className="font-semibold text-gray-900">{r.doctor?.name}</p>
                                  <p className="text-sm text-gray-500">{r.doctor?.department}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-gray-700">
                              {r.preferredDate
                                ? new Date(r.preferredDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })
                                : "-"}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2 text-gray-700">
                                <Clock className="w-4 h-4 text-gray-400" />
                                <span className="text-sm">{formatDateTime(assigned)}</span>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                                r.isEmergency
                                  ? 'bg-red-100 text-red-700 border border-red-200'
                                  : 'bg-blue-100 text-blue-700 border border-blue-200'
                              }`}>
                                {r.isEmergency && <AlertCircle className="w-3 h-3" />}
                                {r.isEmergency ? "Emergency" : "Normal"}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-gray-700 text-sm">
                              {r.waitingTimeMinutes ?? "N/A"} min
                            </td>
                            <td className="py-4 px-4">
                              <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}>
                                {r.status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-gray-600 text-sm">
                              {r.requestedAt
                                ? new Date(r.requestedAt).toLocaleString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })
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
                    return (
                      <Card key={r._id} className="border border-gray-200">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-start gap-2">
                              <User className="w-4 h-4 text-blue-600 mt-1 flex-shrink-0" />
                              <div>
                                <p className="font-semibold text-gray-900">{r.doctor?.name}</p>
                                <p className="text-sm text-gray-500">{r.doctor?.department}</p>
                              </div>
                            </div>
                            <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(r.status)}`}>
                              {r.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-500 text-xs">Preferred Date</p>
                              <p className="text-gray-900 font-medium">
                                {r.preferredDate
                                  ? new Date(r.preferredDate).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric'
                                    })
                                  : "-"}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-500 text-xs">Wait Time</p>
                              <p className="text-gray-900 font-medium">{r.waitingTimeMinutes ?? "N/A"} min</p>
                            </div>
                          </div>

                          <div>
                            <p className="text-gray-500 text-xs mb-1">Assigned Slot</p>
                            <div className="flex items-center gap-2 text-gray-900 text-sm">
                              <Clock className="w-4 h-4 text-gray-400" />
                              <span>{formatDateTime(assigned)}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${
                              r.isEmergency
                                ? 'bg-red-100 text-red-700 border border-red-200'
                                : 'bg-blue-100 text-blue-700 border border-blue-200'
                            }`}>
                              {r.isEmergency && <AlertCircle className="w-3 h-3" />}
                              {r.isEmergency ? "Emergency" : "Normal"}
                            </span>
                            <p className="text-xs text-gray-500">
                              Requested: {r.requestedAt
                                ? new Date(r.requestedAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric'
                                  })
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