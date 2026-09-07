"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { Button } from "@/components/ui/button";

const mockClients = [
 { id: "1", name: "Acme Corp" },
 { id: "2", name: "Globex Inc" },
 { id: "3", name: "Initech" },
 { id: "4", name: "Umbrella Corp" },
 { id: "5", name: "Stark Industries" },
];

const mockProjects = [
 { id: "1", name: "Website Redesign" },
 { id: "2", name: "Mobile App Development" },
 { id: "3", name: "E-commerce Platform" },
];

export default function NewInvoicePage() {
 const router = useRouter();

 const handleSubmit = (data: unknown) => {
 console.log("Creating invoice:", data);
 router.push("/app/invoices");
 };

 return (
 <div>
 <PageHeader
 title="Create Invoice"
 subtitle="Generate a new invoice for your client"
 actions={
 <Button variant="outline" onClick={() => router.back()}>
 Cancel
 </Button>
 }
 />

 <div className="max-w-3xl">
 <InvoiceForm
 clients={mockClients}
 projects={mockProjects}
 onSubmit={handleSubmit}
 submitLabel="Create Invoice"
 />
 </div>
 </div>
 );
}
