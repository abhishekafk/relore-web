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

export const ImportantTimestampSchema = z
  .object({
    time: z.string().optional(),
    timestamp: z.string().optional(),
    label: z.string().optional(),
    note: z.string().optional(),
  })
  .transform((item) => ({
    time: item.time || item.timestamp || '',
    label: item.label || item.note || '',
  }));
export type ImportantTimestamp = z.infer<typeof ImportantTimestampSchema>;

export const VaultItemSchema = z.object({
  vault_entry_id: z.string(),
  saved_at: z.union([z.string(), z.date()]).transform((v) => (typeof v === 'string' ? v : v.toISOString())),
  source: z.string().default('share_sheet'),
  reel_id: z.string(),
  instagram_media_id: z.string().nullable().optional(),
  permalink: z.string(),
  status: z.enum(['ready', 'pending', 'processing', 'running', 'failed']).default('ready'),
  failure_reason: z.string().nullable().optional(),
  title: z.string().nullable().optional(),
  summary: z.preprocess(
    (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []),
    z.array(z.string()).default([])
  ),
  category: z.string().nullable().optional(),
  tags: z.preprocess(
    (v) => (Array.isArray(v) ? v : typeof v === 'string' ? [v] : []),
    z.array(z.string()).default([])
  ),
  thumbnail_url: z.string().nullable().optional(),
  media_type: z.enum(['video', 'carousel']).nullable().optional(),
  slide_count: z.number().nullable().optional(),
  video_metadata: VideoMetadataSchema.optional().nullable(),
  created_at: z.preprocess(
    (v) => v || new Date().toISOString(),
    z.union([z.string(), z.date()]).transform((v) => (typeof v === 'string' ? v : v.toISOString()))
  ),
  processed_at: z.union([z.string(), z.date()]).transform((v) => (typeof v === 'string' ? v : v.toISOString())).nullable().optional(),
  collections: z.preprocess(
    (v) => (Array.isArray(v) ? v : []),
    z.array(ReelCollectionRefSchema).default([])
  ),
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
  important_timestamps: z.preprocess(
    (v) => (Array.isArray(v) ? v : []),
    z.array(ImportantTimestampSchema).optional().nullable()
  ),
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
    type: z.string().optional().default('custom'),
    kind: z.string().optional(),
    system_category: z.string().nullable().optional(),
    system_key: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    color: z.string().nullable().optional(),
    is_smart: z.boolean().optional().default(false),
    filter_rule: z.any().nullable().optional(),
    reel_count: z.number().optional().default(0),
    item_count: z.number().optional(),
    created_at: z
      .union([z.string(), z.date()])
      .transform((v) => (typeof v === 'string' ? v : v.toISOString()))
      .optional()
      .default(() => new Date().toISOString()),
  })
  .transform((item) => ({
    ...item,
    type: (item.kind === 'system' || item.type === 'system' ? 'system' : 'custom') as 'system' | 'custom',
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
  backfilled_count: z.number().optional(),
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
export const SearchResultItemSchema = VaultItemSchema.extend({
  similarity: z.preprocess(
    (v) => (v !== undefined && v !== null ? Number(v) : undefined),
    z.number().optional()
  ),
});
export type SearchResultItem = z.infer<typeof SearchResultItemSchema>;

export const SearchResponseSchema = z.object({
  query: z.string(),
  count: z.number(),
  results: z.array(SearchResultItemSchema),
});
export type SearchResponse = z.infer<typeof SearchResponseSchema>;

export const ChatSourceSchema = z.object({
  vault_id: z.string().optional(),
  reel_id: z.string(),
  title: z.string(),
  thumbnail_url: z.string().nullable().optional(),
  permalink: z.string().optional(),
  category: z.string().nullable().optional(),
});
export type ChatSource = z.infer<typeof ChatSourceSchema>;
export const ChatCitationSchema = ChatSourceSchema;
export type ChatCitation = ChatSource;

export const ProposedActionSchema = z.object({
  type: z.enum(['add_to_collection', 'remove_from_collection']),
  vault_entry_id: z.string(),
  collection_id: z.string(),
  reel_title: z.string().optional(),
  collection_name: z.string().optional(),
});
export type ProposedAction = z.infer<typeof ProposedActionSchema>;

export const ChatResponseSchema = z.object({
  answer: z.string(),
  sources: z.array(ChatSourceSchema).default([]),
  citations: z.array(ChatSourceSchema).optional(),
  proposed_actions: z.array(ProposedActionSchema).optional(),
  suggested_followups: z.array(z.string()).optional(),
}).transform((val) => ({
  ...val,
  sources: val.sources && val.sources.length > 0 ? val.sources : (val.citations || []),
}));
export type ChatResponse = z.infer<typeof ChatResponseSchema>;

export const ConfirmActionsResponseSchema = z.object({
  success: z.boolean(),
  applied_count: z.number().default(0),
  summary: z.string(),
  results: z.array(z.any()).optional(),
});
export type ConfirmActionsResponse = z.infer<typeof ConfirmActionsResponseSchema>;

export const RoutineResolvedSourceSchema = z.object({
  vault_id: z.string().optional(),
  reel_id: z.string().optional(),
  title: z.string().optional(),
  thumbnail_url: z.string().nullable().optional(),
  permalink: z.string().optional(),
});
export type RoutineResolvedSource = z.infer<typeof RoutineResolvedSourceSchema>;

export const RoutineItemSchema = z.object({
  text: z.string(),
  source_numbers: z.array(z.number()).default([]),
  from_saves: z.boolean().default(false),
  sources: z.array(RoutineResolvedSourceSchema).optional(),
});
export type RoutineItem = z.infer<typeof RoutineItemSchema>;

export const RoutineSectionSchema = z.object({
  label: z.string(),
  time_of_day: z.string().nullable().optional(),
  items: z.array(RoutineItemSchema).default([]),
});
export type RoutineSection = z.infer<typeof RoutineSectionSchema>;

export const RoutineStepSchema = z.object({
  step_number: z.number().optional(),
  title: z.string().optional(),
  description: z.string().optional(),
  from_saves: z.boolean().default(false),
  source_reel_id: z.string().nullable().optional(),
});
export type RoutineStep = z.infer<typeof RoutineStepSchema>;

export const RoutineResponseSchema = z.object({
  title: z.string().optional(),
  routine_title: z.string().optional(),
  summary: z.string().optional(),
  sections: z.array(RoutineSectionSchema).optional(),
  steps: z.array(RoutineStepSchema).optional(),
  gaps: z.array(z.string()).optional(),
  gaps_note: z.string().nullable().optional(),
  disclaimer: z.string().default('Generated based on your personal lore. Always consult professionals for health, fitness, or financial guidance.'),
}).transform((val) => {
  const title = val.title || val.routine_title || 'Your Personalized Routine';
  let sections = val.sections;
  if (!sections || sections.length === 0) {
    if (val.steps && val.steps.length > 0) {
      sections = [
        {
          label: 'Daily Protocol',
          time_of_day: null,
          items: val.steps.map((s, idx) => ({
            text: s.description || s.title || `Step ${idx + 1}`,
            source_numbers: s.source_reel_id ? [1] : [],
            from_saves: s.from_saves,
            sources: s.source_reel_id
              ? [{ reel_id: s.source_reel_id, title: s.title, thumbnail_url: null, permalink: '' }]
              : undefined,
          })),
        },
      ];
    } else {
      sections = [];
    }
  }
  const gaps = val.gaps || (val.gaps_note ? [val.gaps_note] : []);
  return {
    title,
    summary: val.summary,
    sections,
    gaps,
    disclaimer: val.disclaimer,
  };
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
