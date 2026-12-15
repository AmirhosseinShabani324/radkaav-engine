import { z } from 'zod';

const HotspotSchema = z.object({
  id: z.string(),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  label: z.string(),
  note: z.string(),
  requiresBrightness: z.number().optional(),
});

const SceneHotspotSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('scene_hotspot'),
  title: z.string(),
  imageUrl: z.string().optional(),
  hotspots: z.array(HotspotSchema),
});

const ChatLogSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('chat_log'),
  title: z.string(),
  messages: z.array(
    z.object({
      sender: z.string(),
      time: z.string(),
      text: z.string(),
      deleted: z.boolean().optional(),
    })
  ),
});

const ReceiptSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('receipt'),
  title: z.string(),
  fields: z.record(z.string(), z.string()),
});

const CallLogSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('call_log'),
  title: z.string(),
  entries: z.array(
    z.object({
      number: z.string(),
      time: z.string(),
    })
  ),
});

const AccessLogSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('access_log'),
  title: z.string(),
  legend: z.string(),
  entries: z.array(
    z.object({
      time: z.string(),
      door: z.string(),
      actor: z.string(),
      detail: z.string(),
    })
  ),
});

const SearchNoteSchema = z.object({
  id: z.string(),
  title: z.string(),
  timestamp: z.string(),
  keywords: z.array(z.string()),
  body: z.string(),
  unlocksStage3: z.boolean().optional(),
});

const SearchArchiveSchema = z.object({
  id: z.string(),
  stage: z.number().int().min(1),
  type: z.literal('search_archive'),
  title: z.string(),
  subtitle: z.string(),
  placeholder: z.string(),
  entries: z.array(SearchNoteSchema),
});

export const EvidenceSchema = z.discriminatedUnion('type', [
  SceneHotspotSchema,
  ChatLogSchema,
  ReceiptSchema,
  CallLogSchema,
  AccessLogSchema,
  SearchArchiveSchema,
]);

const ConfrontationChoiceSchema = z.object({
  id: z.string(),
  tag: z.string(),
  label: z.string(),
  rebuttal: z.string().optional(),
});

const ConfrontationRoundSchema = z.object({
  id: z.string(),
  claim: z.string(),
  prompt: z.string(),
  correctChoiceIds: z.array(z.string()).min(1),
  choices: z.array(ConfrontationChoiceSchema).min(2),
  defaultRebuttal: z.string(),
  breakReaction: z.string(),
});

export const CaseSchema = z.object({
  id: z.string(),
  title: z.string(),
  hook: z.string(),
  radkaavLines: z.object({
    stage1: z.string(),
    stage2: z.string(),
    stage3: z.string(),
    solved: z.string(),
  }),
  evidences: z.array(EvidenceSchema).min(1),
  lock: z.object({
    prompt: z.string(),
    answer: z.string(),
    hints: z.array(z.string()),
    unlockedBanner: z.string(),
  }),
  stage2Hint: z.string(),
  confrontation: z.object({
    title: z.string(),
    speakerName: z.string(),
    rounds: z.array(ConfrontationRoundSchema).min(1),
  }),
  ending: z.object({
    leilaBreakLine: z.string(),
    incomingSender: z.string(),
    incomingTime: z.string(),
    incomingMessage: z.string(),
    ctaLabel: z.string(),
    ctaUrl: z.string(),
  }),
});

export type Hotspot = z.infer<typeof HotspotSchema>;
export type SearchNote = z.infer<typeof SearchNoteSchema>;
export type EvidenceItem = z.infer<typeof EvidenceSchema>;
export type CaseData = z.infer<typeof CaseSchema>;