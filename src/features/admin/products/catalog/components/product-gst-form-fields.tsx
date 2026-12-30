"use client";

import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import { AdminSelect } from "@/components/shared/admin-select";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  PRODUCT_GST_TYPE_OPTIONS,
  PRODUCT_GST_VALUE_MAX,
  PRODUCT_GST_VALUE_MIN,
} from "@/lib/constants/product-catalog.constants";
import type {
  CreateProductFormValues,
  EditProductFormValues,
} from "@/features/admin/products/catalog/schemas/product.schema";

export function ProductGstFormFields(props: { form: UseFormReturn<CreateProductFormValues> }): React.ReactNode;
export function ProductGstFormFields(props: { form: UseFormReturn<EditProductFormValues> }): React.ReactNode;
export function ProductGstFormFields({
  form,
}: {
  form: UseFormReturn<CreateProductFormValues> | UseFormReturn<EditProductFormValues>;
}) {
  const { register, control, formState } = form as UseFormReturn<CreateProductFormValues>;
  const gstApplicable = useWatch({ control, name: "gstApplicable" });
  const errors = formState.errors;

  return (
    <>
      <FormField label="HSN code" error={errors.hsnCode?.message}>
        <Input {...register("hsnCode")} maxLength={20} hasError={!!errors.hsnCode} />
      </FormField>
      <FormField label="GST type" error={errors.gstType?.message}>
        <Controller
          control={control}
          name="gstType"
          render={({ field }) => (
            <AdminSelect
              options={PRODUCT_GST_TYPE_OPTIONS}
              value={field.value}
              onChange={(event) => field.onChange(event.target.value)}
              onBlur={field.onBlur}
              disabled={!gstApplicable}
              hasError={!!errors.gstType}
            />
          )}
        />
      </FormField>
      <FormField label="GST value" error={errors.gstValue?.message} required={gstApplicable}>
        <Input
          type="number"
          min={PRODUCT_GST_VALUE_MIN}
          max={PRODUCT_GST_VALUE_MAX}
          step="any"
          disabled={!gstApplicable}
          {...register("gstValue", { valueAsNumber: true })}
          hasError={!!errors.gstValue}
        />
      </FormField>
      <FormField label="GST applicable">
        <Controller
          control={control}
          name="gstApplicable"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              label={field.value ? "GST applies to this product" : "GST does not apply"}
            />
          )}
        />
      </FormField>
    </>
  );
}