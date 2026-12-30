"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import {
  HiOutlineArrowDown,
  HiOutlineArrowUp,
  HiOutlineDocumentText,
  HiOutlinePencilSquare,
  HiOutlineShieldCheck,
  HiOutlineTrash,
} from "react-icons/hi2";
import type {
  FieldArrayWithId,
  UseFieldArrayAppend,
  UseFieldArrayRemove,
  UseFieldArrayUpdate,
} from "react-hook-form";
import { useFormContext, useWatch } from "react-hook-form";
import { CompanyContentVisibilityControl } from "@/features/admin/company-content/components/company-content-visibility-control";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Textarea } from "@/components/ui/textarea";
import type {
  CompanyContentPolicyFormValues,
  CompanyContentTermFormValues,
  PrivacyPolicyFormValues,
  TermsTemplateFormValues,
} from "@/features/admin/company-content/schemas/company-content.schema";
import {
  EMPTY_POLICY_ENTRY,
  EMPTY_TERM_ENTRY,
  validatePolicyDraft,
  validateTermDraft,
} from "@/features/admin/company-content/schemas/company-content.schema";

export type CompanyContentEntriesDraftUi = {
  composerOpen: boolean;
};

export type CompanyContentEntriesEditorRef = {
  openComposer: () => void;
};

type TermsEditorProps = {
  mode: "terms";
  fields: FieldArrayWithId<TermsTemplateFormValues, "terms", "id">[];
  append: UseFieldArrayAppend<TermsTemplateFormValues, "terms">;
  update: UseFieldArrayUpdate<TermsTemplateFormValues, "terms">;
  remove: UseFieldArrayRemove;
  disabled?: boolean;
  onDraftUiChange?: (ui: CompanyContentEntriesDraftUi) => void;
};

type PoliciesEditorProps = {
  mode: "policies";
  fields: FieldArrayWithId<PrivacyPolicyFormValues, "policies", "id">[];
  append: UseFieldArrayAppend<PrivacyPolicyFormValues, "policies">;
  update: UseFieldArrayUpdate<PrivacyPolicyFormValues, "policies">;
  remove: UseFieldArrayRemove;
  disabled?: boolean;
  onDraftUiChange?: (ui: CompanyContentEntriesDraftUi) => void;
};

type CompanyContentEntriesEditorProps = TermsEditorProps | PoliciesEditorProps;

export const CompanyContentEntriesEditor = forwardRef<
  CompanyContentEntriesEditorRef,
  CompanyContentEntriesEditorProps
>(function CompanyContentEntriesEditor(props, ref) {
  const { fields, disabled, remove } = props;
  const isTerms = props.mode === "terms";
  const { control } = useFormContext<TermsTemplateFormValues | PrivacyPolicyFormValues>();
  const watchedTerms = useWatch({
    control,
    name: "terms",
    disabled: !isTerms,
  }) as CompanyContentTermFormValues[] | undefined;
  const watchedPolicies = useWatch({
    control,
    name: "policies",
    disabled: isTerms,
  }) as CompanyContentPolicyFormValues[] | undefined;

  const [termDraft, setTermDraft] = useState<CompanyContentTermFormValues>({ ...EMPTY_TERM_ENTRY });
  const [termDraftError, setTermDraftError] = useState<string | null>(null);
  const [termEditingIndex, setTermEditingIndex] = useState<number | null>(null);
  const [termComposerOpen, setTermComposerOpen] = useState(false);

  const [policyDraft, setPolicyDraft] = useState<CompanyContentPolicyFormValues>({
    ...EMPTY_POLICY_ENTRY,
  });
  const [policyDraftError, setPolicyDraftError] = useState<string | null>(null);
  const [policyEditingIndex, setPolicyEditingIndex] = useState<number | null>(null);
  const [policyComposerOpen, setPolicyComposerOpen] = useState(false);

  const resetTermDraft = useCallback(() => {
    setTermDraft({ ...EMPTY_TERM_ENTRY });
    setTermDraftError(null);
    setTermEditingIndex(null);
    setTermComposerOpen(false);
  }, []);

  const resetPolicyDraft = useCallback(() => {
    setPolicyDraft({ ...EMPTY_POLICY_ENTRY });
    setPolicyDraftError(null);
    setPolicyEditingIndex(null);
    setPolicyComposerOpen(false);
  }, []);

  const move = (index: number, direction: "up" | "down") => {
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= fields.length) return;
    if (props.mode === "terms") {
      const current = props.fields[index] as CompanyContentTermFormValues & { id: string };
      const sibling = props.fields[target] as CompanyContentTermFormValues & { id: string };
      props.update(index, { ...sibling });
      props.update(target, { ...current });
      if (termEditingIndex === index) setTermEditingIndex(target);
      else if (termEditingIndex === target) setTermEditingIndex(index);
      return;
    }
    const current = props.fields[index] as CompanyContentPolicyFormValues & { id: string };
    const sibling = props.fields[target] as CompanyContentPolicyFormValues & { id: string };
    props.update(index, { ...sibling });
    props.update(target, { ...current });
    if (policyEditingIndex === index) setPolicyEditingIndex(target);
    else if (policyEditingIndex === target) setPolicyEditingIndex(index);
  };

  const saveTermDraft = () => {
    const normalized = { ...termDraft, text: termDraft.text.trim() };
    const message = validateTermDraft(normalized);
    if (message) {
      setTermDraftError(message);
      return;
    }
    setTermDraftError(null);
    if (props.mode !== "terms") return;
    if (termEditingIndex != null) {
      props.update(termEditingIndex, normalized);
    } else {
      props.append(normalized);
    }
    resetTermDraft();
  };

  const startTermEdit = (index: number) => {
    if (props.mode !== "terms") return;
    const row =
      watchedTerms?.[index] ?? (props.fields[index] as CompanyContentTermFormValues);
    setTermDraft({ ...row });
    setTermEditingIndex(index);
    setTermDraftError(null);
    setTermComposerOpen(true);
  };

  const savePolicyDraft = () => {
    const normalized = { ...policyDraft, text: policyDraft.text.trim() };
    const message = validatePolicyDraft(normalized);
    if (message) {
      setPolicyDraftError(message);
      return;
    }
    setPolicyDraftError(null);
    if (props.mode !== "policies") return;
    if (policyEditingIndex != null) {
      props.update(policyEditingIndex, normalized);
    } else {
      props.append(normalized);
    }
    resetPolicyDraft();
  };

  const startPolicyEdit = (index: number) => {
    if (props.mode !== "policies") return;
    const row =
      watchedPolicies?.[index] ?? (props.fields[index] as CompanyContentPolicyFormValues);
    setPolicyDraft({ ...row });
    setPolicyEditingIndex(index);
    setPolicyDraftError(null);
    setPolicyComposerOpen(true);
  };

  const handleRemove = (index: number) => {
    remove(index);
    if (isTerms) {
      if (termEditingIndex === index) resetTermDraft();
      else if (termEditingIndex != null && termEditingIndex > index) {
        setTermEditingIndex(termEditingIndex - 1);
      }
      return;
    }
    if (policyEditingIndex === index) resetPolicyDraft();
    else if (policyEditingIndex != null && policyEditingIndex > index) {
      setPolicyEditingIndex(policyEditingIndex - 1);
    }
  };

  const composerOpen = isTerms ? termComposerOpen : policyComposerOpen;

  const openComposer = useCallback(() => {
    if (isTerms) {
      if (termComposerOpen) return;
      setTermDraft({ ...EMPTY_TERM_ENTRY });
      setTermEditingIndex(null);
      setTermDraftError(null);
      setTermComposerOpen(true);
      return;
    }
    if (policyComposerOpen) return;
    setPolicyDraft({ ...EMPTY_POLICY_ENTRY });
    setPolicyEditingIndex(null);
    setPolicyDraftError(null);
    setPolicyComposerOpen(true);
  }, [isTerms, termComposerOpen, policyComposerOpen]);

  useImperativeHandle(ref, () => ({ openComposer }), [openComposer]);

  useEffect(() => {
    props.onDraftUiChange?.({ composerOpen });
  }, [composerOpen, props.onDraftUiChange]);

  const termComposerPrimaryLabel = termEditingIndex != null ? "Save term" : "Add term";
  const policyComposerPrimaryLabel = policyEditingIndex != null ? "Save policy" : "Add policy";

  return (
    <div className="admin-company-content-entries">
      {isTerms && termComposerOpen ? (
        <div className="admin-company-content-entries-composer admin-company-content-entries-composer--plain admin-company-content-entries-composer--term-stack">
          <FormField
            label="Term text"
            error={termDraftError ?? undefined}
            required
            className="admin-company-content-entries-composer__term"
          >
            <Textarea
              rows={3}
              disabled={disabled}
              value={termDraft.text}
              placeholder="Enter the term wording customers will see on quotations"
              onChange={(event) => {
                setTermDraft((current) => ({ ...current, text: event.target.value }));
                if (termDraftError) setTermDraftError(null);
              }}
            />
          </FormField>
          <FormField
            label="Display"
            className="admin-company-content-entries-composer__visibility"
          >
            <CompanyContentVisibilityControl
              disabled={disabled}
              isVisible={termDraft.isVisible}
              ariaLabel="Display on quotation"
              onChange={(nextVisible) =>
                setTermDraft((current) => ({ ...current, isVisible: nextVisible }))
              }
            />
          </FormField>
          <div className="admin-enquiry-requirement-form-actions admin-company-content-entries-composer__footer">
            <Button
              type="button"
              size="sm"
              variant="primary"
              className="admin-enquiry-requirement-form-btn"
              disabled={disabled}
              onClick={saveTermDraft}
            >
              {termComposerPrimaryLabel}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="admin-enquiry-requirement-form-btn"
              disabled={disabled}
              onClick={resetTermDraft}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {!isTerms && policyComposerOpen ? (
        <div className="admin-company-content-entries-composer admin-company-content-entries-composer--plain admin-company-content-entries-composer--policy-stack">
          <FormField
            label="Policy text"
            error={policyDraftError ?? undefined}
            required
            className="admin-company-content-entries-composer__term"
          >
            <Textarea
              rows={3}
              disabled={disabled}
              value={policyDraft.text}
              placeholder="Enter the policy wording customers will see"
              onChange={(event) => {
                setPolicyDraft((current) => ({ ...current, text: event.target.value }));
                if (policyDraftError) setPolicyDraftError(null);
              }}
            />
          </FormField>
          <FormField label="Display" className="admin-company-content-entries-composer__visibility">
            <CompanyContentVisibilityControl
              disabled={disabled}
              isVisible={policyDraft.isVisible}
              ariaLabel="Display when published"
              onChange={(nextVisible) =>
                setPolicyDraft((current) => ({ ...current, isVisible: nextVisible }))
              }
            />
          </FormField>
          <div className="admin-enquiry-requirement-form-actions admin-company-content-entries-composer__footer">
            <Button
              type="button"
              size="sm"
              variant="primary"
              className="admin-enquiry-requirement-form-btn"
              disabled={disabled}
              onClick={savePolicyDraft}
            >
              {policyComposerPrimaryLabel}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="admin-enquiry-requirement-form-btn"
              disabled={disabled}
              onClick={resetPolicyDraft}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : null}

      {fields.length === 0 && !composerOpen ? (
        <div className="admin-company-content-entries-empty" role="status">
          {isTerms ? (
            <HiOutlineDocumentText
              className="admin-company-content-entries-empty__icon"
              aria-hidden
            />
          ) : (
            <HiOutlineShieldCheck className="admin-company-content-entries-empty__icon" aria-hidden />
          )}
          <p className="admin-company-content-entries-empty__title">
            {isTerms ? "No terms yet" : "No policies yet"}
          </p>
          <p className="admin-company-content-entries-empty__hint">
            {isTerms ? (
              <>
                Select <strong>Add term</strong> in the section header to add quotation wording.
              </>
            ) : (
              <>
                Select <strong>Add policy</strong> in the section header to add policy content.
              </>
            )}
          </p>
        </div>
      ) : fields.length > 0 ? (
        <ul className="admin-company-content-entries-bullet-list admin-company-content-entries-bullet-list--edit">
          {fields.map((field, index) => {
            const entryText = isTerms
              ? (watchedTerms?.[index] ?? (field as CompanyContentTermFormValues)).text?.trim() ||
                "—"
              : (watchedPolicies?.[index] ?? (field as CompanyContentPolicyFormValues)).text?.trim() ||
                "—";
            const isVisible = isTerms
              ? (watchedTerms?.[index] ?? (field as CompanyContentTermFormValues)).isVisible
              : (watchedPolicies?.[index] ?? (field as CompanyContentPolicyFormValues)).isVisible;
            const itemLabel = isTerms ? "term" : "policy";

            return (
              <li
                key={field.id}
                className={[
                  "admin-company-content-entries-bullet-list__item",
                  !isVisible ? "admin-company-content-entries-bullet-list__item--hidden" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <div className="admin-company-content-entries-bullet-list__row">
                  <span className="admin-company-content-entries-bullet-list__body whitespace-pre-line break-words">
                    {entryText}
                  </span>
                  <div className="admin-company-content-entries-bullet-list__actions">
                  <AdminTableIconButton
                    label={`Edit ${itemLabel}`}
                    disabled={disabled}
                    onClick={() => (isTerms ? startTermEdit(index) : startPolicyEdit(index))}
                  >
                    <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  <AdminTableIconButton
                    label="Move up"
                    disabled={disabled || index === 0}
                    onClick={() => move(index, "up")}
                  >
                    <HiOutlineArrowUp className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  <AdminTableIconButton
                    label="Move down"
                    disabled={disabled || index === fields.length - 1}
                    onClick={() => move(index, "down")}
                  >
                    <HiOutlineArrowDown className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  <AdminTableIconButton
                    label={`Remove ${itemLabel}`}
                    tone="danger"
                    disabled={disabled}
                    onClick={() => handleRemove(index)}
                  >
                    <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                  </AdminTableIconButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
});