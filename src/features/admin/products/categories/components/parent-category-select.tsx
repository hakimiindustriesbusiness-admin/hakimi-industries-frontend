"use client";

import { forwardRef, useMemo } from "react";
import {
  AdminSelect,
  type AdminSelectProps,
} from "@/components/shared/admin-select";
import type { CategoryParentSummary } from "@/features/admin/products/categories/types/category.types";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

interface ParentCategorySelectProps extends Omit<AdminSelectProps, "options" | "placeholder"> {
  options: PublicCategoryDetail[];
  currentParent?: CategoryParentSummary | null;
  placeholder?: string;
}

export const ParentCategorySelect = forwardRef<HTMLSelectElement, ParentCategorySelectProps>(
  function ParentCategorySelect(
    {
      options,
      currentParent,
      isLoading = false,
      hasError,
      disabled,
      placeholder = "Select parent category",
      ...selectProps
    },
    ref
  ) {
    const selectOptions = useMemo(() => {
      const merged = (() => {
        if (!currentParent?._id) {
          return options;
        }
        if (options.some((option) => option._id === currentParent._id)) {
          return options;
        }
        return [
          {
            _id: currentParent._id,
            name: currentParent.name,
            slug: currentParent.slug,
          } as PublicCategoryDetail,
          ...options,
        ];
      })();

      return merged.map((option) => ({
        value: option._id,
        label: option.name,
      }));
    }, [options, currentParent]);

    return (
      <AdminSelect
        ref={ref}
        options={selectOptions}
        placeholder={placeholder}
        isLoading={isLoading}
        hasError={hasError}
        disabled={disabled}
        {...selectProps}
      />
    );
  }
);