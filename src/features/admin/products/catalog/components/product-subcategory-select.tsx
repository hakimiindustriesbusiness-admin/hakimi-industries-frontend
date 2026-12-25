"use client";

import { forwardRef, useMemo } from "react";
import {
  AdminSelect,
  type AdminSelectProps,
} from "@/components/shared/admin-select";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";

interface ProductSubcategorySelectProps extends Omit<AdminSelectProps, "options" | "placeholder"> {
  options: PublicCategoryDetail[];
  currentSubcategory?: { _id: string; name: string } | null;
  placeholder?: string;
  disabled?: boolean;
}

export const ProductSubcategorySelect = forwardRef<HTMLSelectElement, ProductSubcategorySelectProps>(
  function ProductSubcategorySelect(
    {
      options,
      currentSubcategory,
      isLoading = false,
      hasError,
      disabled,
      placeholder = "Select subcategory",
      ...selectProps
    },
    ref
  ) {
    const selectOptions = useMemo(() => {
      const merged = (() => {
        if (!currentSubcategory?._id) {
          return options;
        }
        if (options.some((option) => option._id === currentSubcategory._id)) {
          return options;
        }
        return [
          {
            _id: currentSubcategory._id,
            name: currentSubcategory.name,
          } as PublicCategoryDetail,
          ...options,
        ];
      })();

      return merged.map((option) => ({
        value: option._id,
        label: option.name,
      }));
    }, [options, currentSubcategory]);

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