"use client";
import React, { useEffect, useState } from "react";
import axiosInstance from "@/lib/axios";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

// 🔹 Import AlertDialog components

// 🔹 Import AlertDialog components
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft } from "lucide-react";

interface RFP {
  _id: string;
  title: string;
  description: string;
  status: string;
  buyer: {
    _id: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
  documentUrl: string;
  documentUpdatedAt: Date;
  documentVersion: number;
}

interface RFPDetailsPageProps {
  params: {
    id: string;
  };
}

const SupplierRFPDetailsPage = ({ params }: RFPDetailsPageProps) => {
  const { id } = params;
  const router = useRouter();
  const [rfp, setRfp] = useState<RFP | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [responseText, setResponseText] = useState("");
  const [isResponseSubmitted, setIsResponseSubmitted] = useState(false);

  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isResponsePreviewModalOpen, setIsResponsePreviewModalOpen] = useState(false);

  // Fetch RFP details
  useEffect(() => {
    const fetchRfp = async () => {
      try {
        const response = await axiosInstance.get(`/rfps/${id}`);
        setRfp(response.data);
      } catch (err: any) {
        console.error("Error fetching RFP:", err);
        setError(err.response?.data?.message || "Failed to fetch RFP details.");
        toast.error(err.response?.data?.message || "Failed to fetch RFP details.");
      } finally {
        setLoading(false);
      }
    };
    fetchRfp();
  }, [id]);

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      const response = await axiosInstance.post(`/upload/response`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      setUploadedFiles((prev) => [...prev, response.data.filePath]);
      toast.success(`File "${file.name}" uploaded successfully.`);
    } catch (err: any) {
      console.error("Upload failed:", err);
      toast.error(err.response?.data?.message || "Failed to upload file.");
    } finally {
      setUploading(false);
    }
  };

  // Handle response submission
  const handleSubmitResponse = async () => {
    if (uploadedFiles.length === 0) {
      toast.error("Please upload at least one document before submitting.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await axiosInstance.post(
        `/responses`,
        {
          "rfp": id,
          "documentUrl": uploadedFiles.join(','),
          "notes": responseText
        }
      );
      setRfp(response.data);
      setUploadedFiles([]);
      setResponseText("");
      toast.success("Response submitted successfully.");
      setIsResponseSubmitted(true);
      router.push("/supplier-dashboard"); // ✅ Redirect here
    } catch (err: any) {
      console.error("Submit failed:", err);
      toast.error(err.response?.data?.message || "Failed to submit response.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <ProtectedRoute requiredRole="Supplier">
        <DashboardLayout>
          <div className="text-center py-8">Loading RFP details...</div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute requiredRole="Supplier">
        <DashboardLayout>
          <div className="text-center text-red-500 py-8">Error: {error}</div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!rfp) {
    return (
      <ProtectedRoute requiredRole="Supplier">
        <DashboardLayout>
          <div className="text-center py-8">RFP not found.</div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requiredRole="Supplier">
      <DashboardLayout>
        <div className="container mx-auto px-4 py-8 space-y-6">
          {/* Header */}
          <div className="flex justify-between items-center">
            <Button onClick={() => router.back()} className="mb-4">
                <ArrowLeft /> Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold">{rfp.title}</h1>
              <p className="text-muted-foreground text-sm">RFP ID: {rfp._id}</p>
              <p className="text-muted-foreground text-sm">Status: {rfp.status}</p>
            </div>
          </div>

          {/* RFP Details */}
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-4">{rfp.description}</p>
              <p className="text-sm text-gray-600">
                Created: {new Date(rfp.createdAt).toLocaleString()}
              </p>
            </CardContent>
          </Card>

          {/* Documents */}

          {rfp?.documentUrl && (
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">Documents</h2>
              <ul className="list-disc pl-5 space-y-2">
                <div>
                  <a
                    href={`${process.env.NEXT_PUBLIC_API_BASE_URL}${rfp?.documentUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {rfp?.documentUrl}
                  </a>
                  <Button onClick={() => setIsPreviewModalOpen(true)} className="ml-4">Preview</Button>
                  <span className="text-sm text-gray-500 ml-2"> (Uploaded: {new Date(rfp?.documentUpdatedAt).toLocaleString()})</span>
                </div>
              </ul>
            </div>
          )}

          {/* Response Submission */}
          <Card>
            <CardHeader>
              <CardTitle>Submit Your Response</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isResponseSubmitted ? (
                <div className="text-center text-green-600 font-semibold py-4">
                  Your response has been submitted and cannot be edited.
                </div>
              ) : (
                <>
                  <Textarea
                    placeholder="Add any notes or description about your response..."
                    value={responseText}
                    onChange={(e) => setResponseText(e.target.value)}
                    disabled={isResponseSubmitted}
                  />
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    disabled={uploading || isResponseSubmitted}
                  />
                  {uploadedFiles.length > 0 && (
                    <div className="text-sm text-green-600">
                      {uploadedFiles.length} file(s) uploaded successfully.
                    </div>
                  )}

                  {/* 🔹 Confirmation dialog on submit */}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        disabled={submitting || uploading || isResponseSubmitted}
                      >
                        {submitting ? "Submitting..." : "Submit Response"}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Submit your quote?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          Once submitted, your quote cannot be edited.
                          Please make sure your documents and notes are final.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleSubmitResponse}>
                          Confirm & Submit
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </CardContent>
          </Card>



          <Dialog open={isPreviewModalOpen} onOpenChange={setIsPreviewModalOpen}>
            <DialogContent className="max-w-screen-xl p-4 h-[70%]">
              <iframe
                src={`${process.env.NEXT_PUBLIC_API_BASE_URL}${rfp?.documentUrl}`}
                className="w-full h-full"
              />
            </DialogContent>
          </Dialog>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
};

export default SupplierRFPDetailsPage;
