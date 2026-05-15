import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, User, Stethoscope, CalendarPlus, ArrowRight } from "lucide-react";

const Home = ({user,loading,appointments}) => {
  // Demo data
//   const [user] = useState({ role: "patient", name: "John Doe" });
//   const [loading] = useState(false);
//   const [appointments] = useState([
//     {
//       _id: "1",
//       patientName: "John Doe",
//       doctorName: "Dr. Sarah Johnson",
//       start: new Date(2024, 11, 30, 10, 0),
//       end: new Date(2024, 11, 30, 11, 0),
//       status: "confirmed"
//     },
//     {
//       _id: "2",
//       patientName: "John Doe",
//       doctorName: "Dr. Michael Chen",
//       start: new Date(2025, 0, 5, 14, 30),
//       end: new Date(2025, 0, 5, 15, 30),
//       status: "pending"
//     }
//   ]);

  return (
    <main className="min-h-screen  from-background to-accent/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        {/* Hero Section */}
        <div className="text-center mb-16 sm:mb-20 lg:mb-24">
          <div className="inline-flex items-center gap-2 px-8 py-4 bg-primary/10 rounded-full mb-6">
            <Stethoscope className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary p-4">Healthcare Made Simple</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-tight">
           Automated Healthcare Appointment Optimization 
            <br />
            <span className="text-primary">Platform</span>
          </h1>
          
          <p className="text-muted-foreground   text-lg sm:text-xl md:text-2xl max-w-3xl mx-auto mb-10 leading-relaxed">
            Book appointments with healthcare professionals quickly and easily. 
            Manage your healthcare schedule in one place.
          </p>

          {user && user.role === "patient" && (
            <Button 
              size="lg" 
              className="px-8 py-6 text-base shadow-lg hover:shadow-xl transition-all"
            >
              <CalendarPlus className="h-5 w-5 mr-2" />
              Request New Appointment
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          )}
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-16 sm:mb-20 lg:mb-24">
          <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2">
            <CardHeader className="pb-4">
              <div className="p-4 bg-primary/10 rounded-xl w-fit mb-4">
                <Calendar className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Easy Scheduling</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Book appointments with your preferred doctors in just a few clicks
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2">
            <CardHeader className="pb-4">
              <div className="p-4 bg-primary/10 rounded-xl w-fit mb-4">
                <Clock className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Real-time Updates</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Get instant notifications about appointment confirmations and changes
              </p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-2">
            <CardHeader className="pb-4">
              <div className="p-4 bg-primary/10 rounded-xl w-fit mb-4">
                <Stethoscope className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-xl">Expert Care</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                Connect with qualified healthcare professionals across specialties
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Appointments Section */}
        <Card className="border-2 shadow-xl">
          <CardHeader className="pb-6 space-y-2">
            <CardTitle className="text-2xl sm:text-3xl">Recent Appointments</CardTitle>
            <p className="text-muted-foreground">View and manage your upcoming healthcare visits</p>
          </CardHeader>
          <CardContent className="pt-0">
            {loading ? (
              <div className="text-center py-16">
                <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent mb-4"></div>
                <p className="text-muted-foreground text-lg">Loading appointments...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="text-center py-16 sm:py-20">
                <div className="p-6 bg-accent/50 rounded-full w-fit mx-auto mb-6">
                  <Calendar className="h-16 w-16 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-3">No appointments scheduled yet</h3>
                <p className="text-muted-foreground text-lg mb-6 max-w-md mx-auto">
                  Start managing your healthcare by booking your first appointment
                </p>
                <Button size="lg" className="px-8 py-6">
                  <CalendarPlus className="h-5 w-5 mr-2" />
                  Book Your First Appointment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {appointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 p-6 border-2 border-border rounded-xl hover:bg-accent/50 hover:border-primary/50 transition-all duration-200"
                  >
                    <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-accent rounded-lg">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span className="font-semibold text-foreground">
                            {appointment.patientName}
                          </span>
                        </div>
                        <span className="text-muted-foreground font-medium">with</span>
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-lg">
                          <Stethoscope className="h-4 w-4 text-primary" />
                          <span className="font-semibold text-primary">
                            {appointment.doctorName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-6 text-muted-foreground flex-wrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          <span className="font-medium">
                            {new Date(appointment.start).toLocaleDateString("en-US", {
                              weekday: "short",
                              year: "numeric",
                              month: "short",
                              day: "numeric"
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-5 w-5" />
                          <span className="font-medium">
                            {new Date(appointment.start).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {" - "}
                            {new Date(appointment.end).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {appointment.status && (
                      <Badge
                        variant={appointment.status === "confirmed" ? "default" : "secondary"}
                        className="self-start lg:self-center px-4 py-2 text-sm font-semibold"
                      >
                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
};

export default Home;