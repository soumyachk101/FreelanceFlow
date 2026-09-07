"use client";

import { ReactNode } from "react";
import {
 Dialog,
 DialogContent,
 DialogDescription,
 DialogFooter,
 DialogHeader,
 DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ConfirmDialogProps {
 open: boolean;
 onOpenChange: (open: boolean) => void;
 title: string;
 description?: string;
 confirmText?: string;
 cancelText?: string;
 variant?: "default" | "destructive";
 onConfirm: () => void;
 loading?: boolean;
 children?: ReactNode;
}

export function ConfirmDialog({
 open,
 onOpenChange,
 title,
 description,
 confirmText = "Confirm",
 cancelText = "Cancel",
 variant = "default",
 onConfirm,
 loading,
 children,
}: ConfirmDialogProps) {
 return (
 <Dialog open={open} onOpenChange={onOpenChange}>
 <DialogContent size="sm">
 <DialogHeader>
 <DialogTitle>{title}</DialogTitle>
 {description && <DialogDescription>{description}</DialogDescription>}
 </DialogHeader>
 {children}
 <DialogFooter>
 <Button variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
 {cancelText}
 </Button>
 <Button variant={variant === "destructive" ? "destructive" : "default"} onClick={onConfirm} loading={loading}>
 {confirmText}
 </Button>
 </DialogFooter>
 </DialogContent>
 </Dialog>
 );
}
