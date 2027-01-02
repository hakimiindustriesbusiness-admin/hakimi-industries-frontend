import { z } from "zod";
import {
  WEBSITE_MEDIA_BUTTON_ALIGNMENT,
  WEBSITE_MEDIA_BUTTON_DIRECTION,
  WEBSITE_MEDIA_DISPLAY_MODES,
  WEBSITE_MEDIA_DISPLAY_TYPES,
  WEBSITE_MEDIA_LAYOUT_HORIZONTAL,
  WEBSITE_MEDIA_PAGE_SLUG_PATTERN,
  WEBSITE_MEDIA_REDIRECT_TYPES,
  WEBSITE_MEDIA_SLIDE_MEDIA_TYPES,
  WEBSITE_MEDIA_STATUS_VALUES,
  WEBSITE_MEDIA_TEXT_ALIGNMENT,
} from "@/lib/constants/website-media.constants";
import {
  defaultDevicePanel,
  defaultContentLayout,
} from "@/features/admin/media-management/website-media/utils/website-media.defaults";

const hexColorSchema = z
  .string()
  .trim()
  .max(32)
  .refine((v) => /^(inherit|#[0-9a-fA-F]{3}|#[0-9a-fA-F]{6})$/.test(v), {
    message: "Must be #RGB, #RRGGBB, or inherit.",
  });

const responsiveFontSizeSchema = z.object({
  desktop: z.coerce.number().min(8).max(200),
  tablet: z.coerce.number().min(8).max(200),
  mobile: z.coerce.number().min(8).max(200),
});

const textStyleSchema = z.object({
  fontFamily: z.string().trim().min(1).max(120),
  fontSize: responsiveFontSizeSchema,
  fontWeight: z.coerce.number().min(100).max(900),
  color: hexColorSchema,
});

const contentLayoutSchema = z.object({
  position: z.object({
    horizontal: z.enum(WEBSITE_MEDIA_LAYOUT_HORIZONTAL),
    vertical: z.enum(WEBSITE_MEDIA_LAYOUT_HORIZONTAL),
  }),
  textAlignment: z.enum(WEBSITE_MEDIA_TEXT_ALIGNMENT),
  titleStyle: textStyleSchema,
  subTitleStyle: textStyleSchema,
  buttonLayout: z.object({
    alignment: z.enum(WEBSITE_MEDIA_BUTTON_ALIGNMENT),
    direction: z.enum(WEBSITE_MEDIA_BUTTON_DIRECTION),
    gap: z.coerce.number().min(0).max(200),
  }),
});

const slideMediaSchema = z.object({
  mediaType: z.enum(WEBSITE_MEDIA_SLIDE_MEDIA_TYPES),
  originalName: z.string().trim().min(1).max(500),
  fileName: z.string().trim().min(1).max(500),
  storageKey: z.string().trim().min(1),
  thumbnailKey: z.string().trim().min(1).nullable(),
  mimeType: z.string().trim().min(1).max(120),
  fileSize: z.number().int().min(1),
  width: z.number().int().min(1).nullable(),
  height: z.number().int().min(1).nullable(),
  duration: z.number().min(0).nullable(),
});

const buttonStyleSchema = z.object({
  fontFamily: z.string().trim().min(1).max(120),
  fontSize: z.coerce.number().min(8).max(96),
  fontWeight: z.coerce.number().min(100).max(900),
  textColor: hexColorSchema,
  backgroundColor: hexColorSchema,
  width: z.coerce.number().int().min(1).max(2000).nullable(),
  height: z.coerce.number().int().min(1).max(2000).nullable(),
  borderRadius: z.coerce.number().min(0).max(200),
});

const buttonSchema = z.object({
  _id: z.string().optional(),
  label: z.string().trim().min(1).max(120),
  redirectType: z.enum(WEBSITE_MEDIA_REDIRECT_TYPES),
  redirectUrl: z.string().trim().min(1).max(2000),
  openInNewTab: z.boolean().optional(),
  style: buttonStyleSchema,
  isVisible: z.boolean().optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
});

const slideFormSchema = z.object({
  _id: z.string().optional(),
  media: slideMediaSchema.nullable(),
  previewStorageUrl: z.string().nullable().optional(),
  previewThumbnailUrl: z.string().nullable().optional(),
  content: z.object({
    title: z.string().trim().max(500).nullable(),
    subTitle: z.string().trim().max(1000).nullable(),
  }),
  contentLayout: contentLayoutSchema,
  buttons: z.array(buttonSchema).max(20),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(9999).optional(),
});

const devicePanelFormSchema = z.object({
  displayType: z.enum(WEBSITE_MEDIA_DISPLAY_TYPES),
  slides: z.array(slideFormSchema).min(1).max(50),
});

function validateDevicePanel(
  panel: z.infer<typeof devicePanelFormSchema>,
  ctx: z.RefinementCtx,
  pathPrefix: string
) {
  const { displayType, slides } = panel;
  if (displayType === "single_image" && slides.length !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Single image requires exactly one slide.",
      path: [pathPrefix, "slides"],
    });
  }
  if (displayType === "video" && slides.length !== 1) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Video requires exactly one slide.",
      path: [pathPrefix, "slides"],
    });
  }
  if (displayType === "carousel" && slides.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Carousel requires at least two slides.",
      path: [pathPrefix, "slides"],
    });
  }
  slides.forEach((slide, index) => {
    if (!slide.media?.storageKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Upload media for this slide.",
        path: [pathPrefix, "slides", index, "media"],
      });
      return;
    }
    if (displayType === "single_image" && slide.media.mediaType !== "image") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Single image requires an image file.",
        path: [pathPrefix, "slides", index, "media"],
      });
    }
    if (displayType === "video") {
      if (slide.media.mediaType !== "video") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Video display requires a video file.",
          path: [pathPrefix, "slides", index, "media"],
        });
      }
      if (!slide.media.thumbnailKey) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Video slides require a thumbnail image.",
          path: [pathPrefix, "slides", index, "media", "thumbnailKey"],
        });
      }
    }
  });
}

const websiteMediaFormObjectSchema = z.object({
  pageName: z.string().trim().min(1, "Page name is required.").max(200),
  pageSlug: z
    .string()
    .trim()
    .min(1, "Page slug is required.")
    .max(120)
    .transform((v) => v.toLowerCase())
    .refine((v) => WEBSITE_MEDIA_PAGE_SLUG_PATTERN.test(v), {
      message: "Use lowercase letters, numbers, and single hyphens only.",
    }),
  status: z.enum(WEBSITE_MEDIA_STATUS_VALUES),
  deviceSettings: z.object({
    displayMode: z.enum(WEBSITE_MEDIA_DISPLAY_MODES),
  }),
  desktop: devicePanelFormSchema,
  mobile: devicePanelFormSchema.optional(),
});

export const websiteMediaFormSchema = websiteMediaFormObjectSchema
  .transform((data) => ({
    ...data,
    mobile: data.deviceSettings.displayMode === "separate" ? data.mobile : undefined,
  }))
  .superRefine((data, ctx) => {
    validateDevicePanel(data.desktop, ctx, "desktop");
    if (data.deviceSettings.displayMode === "separate") {
      if (!data.mobile) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Mobile configuration is required.",
          path: ["mobile"],
        });
        return;
      }
      validateDevicePanel(data.mobile, ctx, "mobile");
    }
  });

export type WebsiteMediaFormValues = z.infer<typeof websiteMediaFormSchema>;

export function createWebsiteMediaFormDefaults(
  overrides?: Partial<WebsiteMediaFormValues>
): WebsiteMediaFormValues {
  const desktopPanel = defaultDevicePanel("single_image");
  return {
    pageName: "",
    pageSlug: "",
    status: "inactive",
    deviceSettings: { displayMode: "both" },
    desktop: {
      displayType: desktopPanel.displayType,
      slides: desktopPanel.slides.map((slide) => ({
        _id: slide._id || undefined,
        media: null,
        content: slide.content,
        contentLayout: slide.contentLayout ?? defaultContentLayout(),
        buttons: slide.buttons,
        isVisible: slide.isVisible,
        sortOrder: slide.sortOrder,
      })),
    },
    mobile: undefined,
    ...overrides,
  };
}