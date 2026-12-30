"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { Button } from "@/components/ui/button";
import { EnquiryViewProductRequirementsTable } from "@/features/admin/sales/enquiries/components/enquiry-view-product-requirements-table";
import { EnquiryViewStatusCards } from "@/features/admin/sales/enquiries/components/enquiry-view-status-cards";
import { Textarea } from "@/components/ui/textarea";
import { enquiriesService } from "@/features/admin/sales/enquiries/services/enquiries.service";
import type { Enquiry, EnquiryNote } from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  enquirySourceLabel,
} from "@/features/admin/sales/enquiries/utils/enquiry.mapper";
import { ENQUIRIES_QUERY_KEY } from "@/lib/constants/enquiries.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

function formatAuditUser(
  user?: { name?: string; email?: string } | string | null
): string {
  if (!user) return "—";
  if (typeof user === "string") return user;
  return user.name?.trim() || user.email?.trim() || "—";
}

interface EnquiryViewContentProps {
  enquiryId: string;
  enquiry: Enquiry;
  canAddNote?: boolean;
}

export function EnquiryViewContent({
  enquiryId,
  enquiry,
  canAddNote = false,
}: EnquiryViewContentProps) {
  const queryClient = useQueryClient();
  const [noteBody, setNoteBody] = useState("");

  const notesQuery = useQuery({
    queryKey: [ENQUIRIES_QUERY_KEY, enquiryId, "notes"],
    queryFn: () => enquiriesService.listNotes(enquiryId),
  });

  const addNoteMutation = useMutation({
    mutationFn: (body: string) => enquiriesService.addNote(enquiryId, body),
    onSuccess: () => {
      setNoteBody("");
      void queryClient.invalidateQueries({
        queryKey: [ENQUIRIES_QUERY_KEY, enquiryId, "notes"],
      });
      toastSuccess("Note added.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to add note."),
  });

  const notes = notesQuery.data?.data ?? [];
  const notesError =
    notesQuery.error instanceof ApiError
      ? notesQuery.error.message
      : notesQuery.isError
        ? "Unable to load notes."
        : null;

  const handleAddNote = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = noteBody.trim();
    if (!trimmed) return;
    addNoteMutation.mutate(trimmed);
  };

  return (
    <div className="admin-spec-view admin-enquiry-view">
      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Enquiry details" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Enquiry number" value={enquiry.enquiryNumber || "—"} />
          <AdminRecordField
            label="Date & time"
            value={formatAdminDateTime(enquiry.enquiryDateTime)}
          />
          <AdminRecordField label="Source" value={enquirySourceLabel(enquiry.source)} />
        </AdminRecordFieldGrid>
        <EnquiryViewStatusCards enquiry={enquiry} />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Client" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField
            label="Client name"
            value={enquiry.clientName ?? enquiry.client?.name ?? "—"}
          />
          <AdminRecordField
            label="Phone number"
            value={enquiry.phoneNumber ?? enquiry.client?.phoneNumber ?? "—"}
          />
          <AdminRecordField label="Email" value={enquiry.email ?? enquiry.client?.email ?? "—"} />
          <AdminRecordField
            label="Contact code"
            value={enquiry.client?.contactCode?.trim() || "—"}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Product requirements" />
        <EnquiryViewProductRequirementsTable rows={enquiry.productRequirements} />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Message & attachments" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField
            className="admin-record-form-span-full"
            label="Original message"
            value={enquiry.originalMessage?.trim() || "—"}
          />
          {enquiry.internalNotes?.trim() ? (
            <AdminRecordField
              className="admin-record-form-span-full"
              label="Internal notes (on create)"
              value={enquiry.internalNotes}
            />
          ) : null}
          <AdminRecordField
            className="admin-record-form-span-full"
            label="Attachments"
            value={
              enquiry.attachments && enquiry.attachments.length > 0 ? (
                <ul className="admin-enquiry-view-attachments">
                  {enquiry.attachments.map((file) => (
                    <li key={file.key}>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="admin-enquiry-view-attachment-link"
                      >
                        {file.fileName ?? file.originalName ?? file.key}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : (
                "—"
              )
            }
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Notes" />
        {notesQuery.isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : notesError ? (
          <ErrorState message={notesError} />
        ) : (
          <div className="admin-enquiry-view-notes">
            {notes.length > 0 ? (
              <ul className="admin-enquiry-notes-list">
                {notes.map((note: EnquiryNote) => (
                  <li key={note._id} className="admin-enquiry-notes-list__item">
                    <p className="admin-enquiry-notes-list__meta">
                      {formatAuditUser(note.createdBy)} · {formatAdminDateTime(note.createdAt)}
                    </p>
                    <p className="admin-enquiry-notes-list__body">{note.body}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="admin-enquiry-view-notes-empty text-sm text-[var(--admin-muted)]">
                No notes yet.
              </p>
            )}
            {canAddNote ? (
              <form className="admin-enquiry-add-note" onSubmit={handleAddNote}>
                <Textarea
                  rows={3}
                  value={noteBody}
                  onChange={(event) => setNoteBody(event.target.value)}
                  disabled={addNoteMutation.isPending}
                  placeholder="Write an internal note…"
                  aria-label="Internal note"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="primary"
                  isLoading={addNoteMutation.isPending}
                  disabled={!noteBody.trim()}
                >
                  Add note
                </Button>
              </form>
            ) : null}
          </div>
        )}
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Record history" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Created" value={formatAdminDateTime(enquiry.createdAt)} />
          <AdminRecordField
            label="Last updated"
            value={formatAdminDateTime(enquiry.updatedAt)}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>
    </div>
  );
}