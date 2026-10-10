import { z } from 'zod';

// ============================================================================
// System & Health
// ============================================================================
export const HealthResponseSchema = z.object({
  status: z.string(),
  version: z.string(),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

// ============================================================================
// Account & Linking
// ============================================================================
export const GenerateLinkingCodeResponseSchema = z.object({
  code: z.string(),
  expires_at: z.string(),
});
export type GenerateLinkingCodeResponse = z.infer<typeof GenerateLinkingCodeResponseSchema>;

export const RedeemLinkingCodeResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
  swept_reels_count: z.number().optional(),
});
export type RedeemLinkingCodeResponse = z.infer<typeof RedeemLinkingCodeResponseSchema>;

export const GenericSuccessResponseSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});
export type GenericSuccessResponse = z.infer<typeof GenericSuccessResponseSchema>;

export const LinkedAccountSchema = z.object({
  id: z.string(),
  instagram_user_id: z.string().optional(),
  instagram_username: z.string(),
  linked_at: z.string().optional(),
});
export type LinkedAccount = z.infer<typeof LinkedAccountSchema>;

export const LinkedAccountsResponseSchema = z.object({
  accounts: z.array(LinkedAccountSchema),
});
export type LinkedAccountsResponse = z.infer<typeof LinkedAccountsResponseSchema>;

// ============================================================================
// Vault & Saved Reels
// ============================================================================
export const ReelCollectionRefSchema = z.object({
  id: z.string(),
  name: z.string(),
});
export type ReelCollectionRef = z.infer<typeof ReelCollectionRefSchema>;

export const VideoMetadataSchema = z
  .object({
    duration: z.number().optional().nullable(),
    width: z.number().optional().nullable(),
    height: z.number().optional().nullable(),
  })
  .optional()
  .nullable();
export type VideoMetadata = z.infer<typeof VideoMetadataSchema>;

export const ImportantTimestampSchema = z.object({
  time: z.string(),
  label: z.string(),
});
export type ImportantTimestamp = z.infer<typeof ImportantTimestampSchema>;

export const VaultItemSchema = z.object({
  vault_entry_id: z.string(),
  saved_at: z.string(),
  source: z.string().default('share_sheet'),
  reel_id: z.string(),
  instagram_media_id: z.string().nullable().optional(),
  permalink: z.string(),
  status: z.enum(['ready', 'pending', 'running', 'failed']),
  failure_reason: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  summary: z.array(z.string()).default([]),
  category: z.string().nullable().optional(),
  tags: z.array(z.string()).default([]),
  thumbnail_url: z.string().nullable().optional(),
  media_type: z.enum(['video', 'carousel']).nullable().optional(),
  slide_count: z.number().nullable().optional(),
  video_metadata: VideoMetadataSchema,
  created_at: z.string(),
  processed_at: z.string().nullable().optional(),
  collections: z.array(ReelCollectionRefSchema).default([]),
});
export type VaultItem = z.infer<typeof VaultItemSchema>;

export const VaultPaginationSchema = z.object({
  page: z.number(),
  limit: z.number(),
  total: z.number(),
  totalPages: z.number(),
});
export type VaultPagination = z.infer<typeof VaultPaginationSchema>;

export const VaultListResponseSchema = z.object({
  items: z.array(VaultItemSchema),
  pagination: VaultPaginationSchema,
});
export type VaultListResponse = z.infer<typeof VaultListResponseSchema>;

export const VaultDetailItemSchema = VaultItemSchema.extend({
  caption: z.string().nullable().optional(),
  transcript: z.string().nullable().optional(),
  visual_summary: z.string().nullable().optional(),
  important_timestamps: z.array(ImportantTimestampSchema).optional().nullable(),
  error: z.string().nullable().optional(),
});
export type VaultDetailItem = z.infer<typeof VaultDetailItemSchema>;

export const VaultDetailResponseSchema = z.object({
  entry: VaultDetailItemSchema,
});
export type VaultDetailResponse = z.infer<typeof VaultDetailResponseSchema>;

// ============================================================================
// Reel Ingestion & Import
// ============================================================================
export const ReelImportResponseSchema = z.object({
  reel_id: z.string(),
  status: z.enum(['ready', 'pending']),
  already_saved: z.boolean().optional().default(false),
  message: z.string(),
});
export type ReelImportResponse = z.infer<typeof ReelImportResponseSchema>;

// ============================================================================
// Collections
// ============================================================================
export const CollectionItemSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    type: z.enum(['system', 'custom']).optional().default('custom'),
    kind: z.enum(['system', 'custom']).optional(),
    system_category: z.string().nullable().optional(),
    system_key: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    color: z.string().nullable().optional(),
    is_smart: z.boolean().optional().default(false),
    filter_rule: z.any().nullable().optional(),
    reel_count: z.number().optional().default(0),
    item_count: z.number().optional(),
    created_at: z.string(),
  })
  .transform((item) => ({
    ...item,
    type: (item.kind || item.type || 'custom') as 'system' | 'custom',
    system_category: item.system_key || item.system_category || null,
    reel_count: item.item_count ?? item.reel_count ?? 0,
  }));
export type CollectionItem = z.infer<typeof CollectionItemSchema>;

export const CollectionListResponseSchema = z.object({
  collections: z.array(CollectionItemSchema),
});
export type CollectionListResponse = z.infer<typeof CollectionListResponseSchema>;

export const CollectionDetailResponseSchema = z.object({
  collection: CollectionItemSchema,
});
export type CollectionDetailResponse = z.infer<typeof CollectionDetailResponseSchema>;

export const CollectionSuggestionSchema = z.object({
  name: z.string(),
  description: z.string().nullable().optional(),
  reel_count: z.number().default(0),
  sample_titles: z.array(z.string()).default([]),
});
export type CollectionSuggestion = z.infer<typeof CollectionSuggestionSchema>;

export const CollectionSuggestionsResponseSchema = z.object({
  suggestions: z.array(CollectionSuggestionSchema),
});
export type CollectionSuggestionsResponse = z.infer<typeof CollectionSuggestionsResponseSchema>;

// ============================================================================
// Search, Chat, Routine
// ============================================================================
export const SearchResponseSchema = z.object({
  query: z.string(),
  count: z.number(),
  results: z.array(VaultItemSchema),
});
export type SearchResponse = z.infer<typeof SearchResponseSchema>;

export const ChatCitationSchema = z.object({
  reel_id: z.string(),
  title: z.string(),
  thumbnail_url: z.string().nullable().optional(),
});
export type ChatCitation = z.infer<typeof ChatCitationSchema>;

export const ChatResponseSchema = z.object({
  answer: z.string(),
  citations: z.array(ChatCitationSchema).default([]),
  suggested_followups: z.array(z.string()).optional(),
});
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

export const RoutineStepSchema = z.object({
  step_number: z.number(),
  title: z.string(),
  description: z.string(),
  from_saves: z.boolean().default(false),
  source_reel_id: z.string().nullable().optional(),
});
export type RoutineStep = z.infer<typeof RoutineStepSchema>;

export const RoutineResponseSchema = z.object({
  routine_title: z.string(),
  steps: z.array(RoutineStepSchema),
  gaps_note: z.string().nullable().optional(),
});
export type RoutineResponse = z.infer<typeof RoutineResponseSchema>;

// ============================================================================
// Error Responses
// ============================================================================
export interface ApiErrorPayload {
  error: string;
  code?: string;
  statusCode: number;
  retryAfterSeconds?: number;
}
