"use client";
import React, { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/auth/protected-route';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { useAuth } from '@/components/auth/AuthContext';
import axiosInstance from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { socket } from '@/src/lib/socket';


interface RFP {
    _id: string;
    title: string;
    description: string;
    status: string;
    buyer: {
        _id: string;
        email: string;
    };
    documents: Array<{
        fileName: string;
        filePath: string;
        _id: string;
        uploadedAt: string;
    }>;
    responses: Array<any>;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

const DashboardPage = () => {
    const { user, loading: authLoading } = useAuth();
    const [rfps, setRfps] = useState<RFP[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const router = useRouter();

    const fetchRfps = async () => {
        if (authLoading) return;

        if (!user) {
            setError("User not authenticated.");
            setLoading(false);
            return;
        }

        try {
            const response = await axiosInstance.get("/rfps");
            setRfps(response.data);
        } catch (err: any) {
            console.error("Failed to fetch RFPs:", err);
            setError(err.response?.data?.message || "Failed to fetch RFPs.");
            toast.error(err.response?.data?.message || "Failed to fetch RFPs.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRfps();
        socket.connect();
        socket.on('connect', () => {
            console.log('Socket.IO connected');
        });

        socket.on('NEW_RFP', (rfp) => {
            if (rfp.status === "Published") {
                toast.info(`New RFP available: ${rfp.title}`);
            }
            fetchRfps();
        });

        socket.on('disconnect', () => {
            console.log('Socket.IO disconnected');
        });

        return () => {
            socket.disconnect();
        };
    }, [user, authLoading]);


    const handleSearch = async () => {
        if (!searchQuery) {
            toast.error("Please enter a search query.");
            return;
        }
        setLoading(true);
        try {
            const response = await axiosInstance.get(`/rfps/search?q=${searchQuery}`);
            setRfps(response.data);
            toast.success(`Found ${response.data.length} RFPs.`);
        } catch (err: any) {
            console.error("Failed to search RFPs:", err);
            toast.error(err.response?.data?.message || "Failed to search RFPs.");
        } finally {
            setLoading(false);
        }
    };

    const clearSearch = () => {
        setSearchQuery('');
        fetchRfps();
    };

    if (loading || authLoading) {
        return (
            <ProtectedRoute requiredRole='Supplier'>
                <DashboardLayout>
                    <div className="container mx-auto px-4 py-8">
                        <div className="space-y-8">
                            <div>
                                <h1 className="text-3xl font-bold">Dashboard</h1>
                                <p className="text-muted-foreground mt-2">Welcome back! Here's an overview of your RFP activity.</p>
                            </div>
                            <div className="text-center text-lg">Loading RFPs...</div>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    if (error) {
        return (
            <ProtectedRoute requiredRole='Supplier'>
                <DashboardLayout>
                    <div className="container mx-auto px-4 py-8">
                        <div className="space-y-8">
                            <div>
                                <h1 className="text-3xl font-bold">Dashboard</h1>
                                <p className="text-muted-foreground mt-2">Welcome back! Here's an overview of your RFP activity.</p>
                            </div>
                            <div className="text-center text-lg text-red-500">Error: {error}</div>
                        </div>
                    </div>
                </DashboardLayout>
            </ProtectedRoute>
        );
    }

    return (
        <ProtectedRoute requiredRole='Supplier' >
            <DashboardLayout>
                <div className="container mx-auto px-4 py-8">
                    <div className="space-y-8">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold">Dashboard</h1>
                                <p className="text-muted-foreground mt-2">Welcome back! Here's an overview of your RFP activity.</p>
                            </div>
                        </div>

                        <div className="flex gap-2 mb-6">
                            <Input
                                type="text"
                                placeholder="Search RFPs..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-grow"
                            />
                            <Button onClick={handleSearch}>Search</Button>
                            <Button onClick={clearSearch} variant="outline">Clear</Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {rfps.length === 0 ? (
                                <p className="col-span-full text-center text-gray-500">No RFPs found.</p>
                            ) : (
                                rfps.map((rfp) => (
                                    <div
                                        key={rfp._id}
                                        className="bg-white p-6 rounded-lg shadow-md cursor-pointer"
                                        onClick={() => router.push(`/supplier/${rfp._id}`)}
                                    >
                                        <h2 className="text-xl font-semibold mb-2">{rfp.title}</h2>
                                        <p className="text-gray-600 mb-4 line-clamp-3">{rfp.description}</p>
                                        <div className="flex justify-between items-center">
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${rfp.status === 'Draft' ? 'bg-blue-100 text-blue-800' :
                                                rfp.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-green-100 text-green-800'
                                                }`}>
                                                {rfp.status}
                                            </span>
                                            <span className="text-sm text-gray-500">
                                                Created: {new Date(rfp.createdAt).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    );
};

export default DashboardPage;
