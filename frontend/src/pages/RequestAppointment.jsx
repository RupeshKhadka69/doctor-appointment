import { useState ,useEffect} from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Calendar, User, AlertCircle, CheckCircle2, Clock } from 'lucide-react';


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
   <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-4 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-none shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-gray-900">
              Request Appointment
            </CardTitle>
            <CardDescription>
              Fill out the form below to schedule your appointment with one of our specialists
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="doctor" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Select Doctor
                </Label>
                <select
                  id="doctor"
                  {...register("doctorId", { required: "Please select a doctor" })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map((d) => (
                    <option key={d._id} value={d._id}>
                      {d.name} — {d.department}
                    </option>
                  ))}
                </select>
                {errors.doctorId && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.doctorId.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="date" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Preferred Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  {...register("preferredDate", { required: "Please select a date" })}
                  className="w-full"
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.preferredDate && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.preferredDate.message}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <input
                  type="checkbox"
                  id="emergency"
                  {...register("isEmergency")}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                />
                <Label htmlFor="emergency" className="text-sm font-medium text-gray-700 cursor-pointer flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  This is an emergency appointment
                </Label>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes" className="text-sm font-medium text-gray-700">
                  Additional Notes (Optional)
                </Label>
                <Textarea
                  id="notes"
                  {...register("notes")}
                  placeholder="Please provide any relevant medical history or symptoms..."
                  className="min-h-[100px] resize-none"
                />
              </div>

              <Button 
                type="submit" 
                disabled={isSubmitting}
                onClick={handleSubmit(onSubmit)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors shadow-sm"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Clock className="w-4 h-4 animate-spin" />
                    Processing...
                  </span>
                ) : (
                  'Request Appointment'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {response && (
          <Card className="border-green-200 bg-green-50 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-green-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" />
                Appointment Request Confirmed
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex justify-between items-start p-3 bg-white rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Doctor:</span>
                  <span className="text-sm text-gray-900 font-semibold text-right">
                    {response.doctor?.name}
                    <span className="block text-xs text-gray-500 font-normal">
                      {response.doctor?.department}
                    </span>
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Priority:</span>
                  <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                    response.isEmergency 
                      ? 'bg-red-100 text-red-700' 
                      : 'bg-blue-100 text-blue-700'
                  }`}>
                    {response.isEmergency ? 'Emergency' : 'Normal'}
                  </span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-white rounded-lg">
                  <span className="text-sm font-medium text-gray-600">Estimated Wait Time:</span>
                  <span className="text-sm text-gray-900 font-semibold">
                    {response.waitingTimeMinutes ?? 'N/A'} minutes
                  </span>
                </div>

                {response.notes && (
                  <div className="p-3 bg-white rounded-lg">
                    <span className="text-sm font-medium text-gray-600 block mb-1">Notes:</span>
                    <p className="text-sm text-gray-900">{response.notes}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}