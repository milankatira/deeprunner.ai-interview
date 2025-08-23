"use client"
import React, { useEffect, useState } from 'react';
import axiosInstance from '@/lib/axios';
import { toast } from 'sonner';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useRouter } from "next/navigation";
import { ArrowLeft } from 'lucide-react';

interface RFP {
    _id: string;
    title: string;
    description: string;
    status: string;
    buyer: {
        _id: string;
        email: string;
    };
    responses: Array<any>;
    createdAt: string;
    updatedAt: string;
    __v: number;
    documentUrl: string;
    documentUpdatedAt: Date;
    documentVersion: number;
}

interface Response {
    _id: string;
    supplier: {
        _id: string;
        email: string;
    };
    documentUrl: string;
    notes: string;
    createdAt: string;
}

interface RFPDetailsPageProps {
    params: {
        id: string;
    };
}

const RFPDetailsPage = ({ params }: RFPDetailsPageProps) => {
    const router = useRouter();
    const { id } = params;
    const [rfp, setRfp] = useState<RFP | null>(null);
    const [responses, setResponses] = useState<Response[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [isResponsePreviewModalOpen, setIsResponsePreviewModalOpen] = useState(false);
    const [selectedResponseDocUrl, setSelectedResponseDocUrl] = useState("");
    const [editedTitle, setEditedTitle] = useState("");
    const [editedDescription, setEditedDescription] = useState("");

    const statusOptions = [
        "Draft",
        "Published",
        "Response Submitted",
        "Under Review",
        "Approved",
        "Rejected",
    ];

    useEffect(() => {
        const fetchRfpDetails = async () => {
            try {
                const response = await axiosInstance.get(`/rfps/${id}`);
                setRfp(response.data);
                setEditedTitle(response.data.title);
                setEditedDescription(response.data.description);
            } catch (err: any) {
                console.error("Failed to fetch RFP details:", err);
                setError(err.response?.data?.message || "Failed to fetch RFP details.");
                toast.error(err.response?.data?.message || "Failed to fetch RFP details.");
            } finally {
                setLoading(false);
            }
        };

        fetchRfpDetails();
    }, [id]);

    useEffect(() => {
        const fetchResponses = async () => {
            if (!id) return;
            try {
                const response = await axiosInstance.get(`/responses/${id}`);
                setResponses(response.data);
            } catch (err: any) {
                console.error("Failed to fetch responses:", err);
                toast.error(err.response?.data?.message || "Failed to fetch responses.");
            }
        };

        fetchResponses();
    }, [id]);

    const handleStatusChange = async (newStatus: string) => {
        if (!rfp || isUpdatingStatus) return;

        setIsUpdatingStatus(true);
        try {
            const response = await axiosInstance.patch(
                `/rfps/${id}/status`,
                { status: newStatus }
            );
            setRfp(response.data);
            toast.success(`RFP status updated to ${newStatus}!`);
        } catch (err: any) {
            console.error("Failed to update RFP status:", err);
            toast.error(err.response?.data?.message || "Failed to update RFP status.");
        } finally {
            setIsUpdatingStatus(false);
        }
    };

    const handleUpdateRFP = async () => {
        if (!rfp) return;

        try {
            const response = await axiosInstance.put(
                `/rfps/${id}`,
                { title: editedTitle, description: editedDescription }
            );
            setRfp(response.data);
            toast.success("RFP updated successfully!");
            setIsEditModalOpen(false);
        } catch (err: any) {
            console.error("Failed to update RFP:", err);
            toast.error(err.response?.data?.message || "Failed to update RFP.");
        }
    };

    if (loading) {
        return (
            <ProtectedRoute requiredRole='Buyer'>
                <DashboardLayout>
                    <div className="container mx-auto px-4 py-8">
                        <div className="text-center text-lg">Loading RFP details...</div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    if (error) {
        return (
            <ProtectedRoute requiredRole='Buyer'>
                <DashboardLayout>
                    <div className="container mx-auto px-4 py-8">
                        <div className="text-center text-lg text-red-500">Error: {error}</div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    if (!rfp) {
        return (
            <ProtectedRoute requiredRole='Buyer'>
                <DashboardLayout>
                    <div className="container mx-auto px-4 py-8">
                        <div className="text-center text-lg">RFP not found.</div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute requiredRole='Buyer'>
            <DashboardLayout>
                <div className="container mx-auto px-4 py-8">
                    <div className="space-y-8">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                            <Button onClick={() => router.back()} className="mb-4">
                                <ArrowLeft />   Back
                            </Button>
                            <div>
                                <h1 className="text-3xl font-bold mb-2">{rfp.title}</h1>
                                <p className="text-muted-foreground">RFP ID: {rfp._id}</p>
                            </div>
                            <div className="flex items-center space-x-2">
                                <Button onClick={() => setIsEditModalOpen(true)}>Edit</Button>
                                <span className="text-lg font-medium">Status:</span>
                                <Select
                                    onValueChange={handleStatusChange}
                                    value={rfp.status}
                                    disabled={isUpdatingStatus}
                                >
                                    <SelectTrigger className="w-[180px]">
                                        <SelectValue placeholder="Select Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {statusOptions.map((status) => (
                                            <SelectItem key={status} value={status}>
                                                {status}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-semibold mb-4">Details</h2>
                            <p className="text-gray-700 mb-4">{rfp.description}</p>
                            <div className="flex justify-between items-center text-sm text-gray-600">
                                <span>Created: {new Date(rfp.createdAt).toLocaleString()}</span>
                            </div>
                        </div>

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
                                        <span className="text-sm text-gray-500 ml-2"> (Uploaded: {new Date(rfp?.documentUpdatedAt).toLocaleString()})</span>
                                    </div>
                                </ul>
                            </div>
                        )}

                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h2 className="text-xl font-semibold mb-4">Responses</h2>
                            {responses.length > 0 ? (
                                <div className="space-y-4">
                                    {responses.map((response) => (
                                        <div key={response._id} className="p-4 border rounded-md">
                                            <p className="font-semibold">Supplier: {response.supplier.email}</p>
                                            <p>Notes: {response.notes}</p>
                                            <a
                                                href={`${process.env.NEXT_PUBLIC_API_BASE_URL}${response.documentUrl}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-blue-600 hover:underline"
                                            >
                                                View Document
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-gray-500">No responses yet.</p>
                            )}
                        </div>
                    </div>
                </div>
                <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit RFP</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="title" className="text-right">
                                    Title
                                </Label>
                                <Input
                                    id="title"
                                    value={editedTitle}
                                    onChange={(e) => setEditedTitle(e.target.value)}
                                    className="col-span-3"
                                />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="description" className="text-right">
                                    Description
                                </Label>
                                <Textarea
                                    id="description"
                                    value={editedDescription}
                                    onChange={(e) => setEditedDescription(e.target.value)}
                                    className="col-span-3"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" onClick={handleUpdateRFP}>Save changes</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <Dialog open={isPreviewModalOpen} onOpenChange={setIsPreviewModalOpen}>
                    <DialogContent className="max-w-screen-xl p-4 h-[70%]">
                        <iframe
                            src={`${process.env.NEXT_PUBLIC_API_BASE_URL}${rfp?.documentUrl}`}
                            className="w-full h-full"
                        />
                    </DialogContent>
                </Dialog>
                <Dialog open={isResponsePreviewModalOpen} onOpenChange={setIsResponsePreviewModalOpen}>
                    <DialogContent className="max-w-4xl h-3/4">
                        <DialogHeader>
                            <DialogTitle>Response Document Preview</DialogTitle>
                        </DialogHeader>
                        <iframe
                            src={`${process.env.NEXT_PUBLIC_API_BASE_URL}${selectedResponseDocUrl}`}
                            className="w-full h-full"
                        />
                    </DialogContent>
                </Dialog>
            </DashboardLayout>
        </ProtectedRoute>
    );
};

export default RFPDetailsPage;
