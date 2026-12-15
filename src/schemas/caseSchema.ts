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
  type: z.literal('scene_hotspot'),
  title: z.string(),
  imageUrl: z.string().optional(),
  hotspots: z.array(HotspotSchema),
});

const ChatLogSchema = z.object({
  id: z.string(),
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
  type: z.literal('receipt'),
  title: z.string(),
  fields: z.record(z.string(), z.string()),
});

const CallLogSchema = z.object({
  id: z.string(),
  type: z.literal('call_log'),
  title: z.string(),
  entries: z.array(
    z.object({
      number: z.string(),
      time: z.string(),
    })
  ),
});

export const EvidenceSchema = z.discriminatedUnion('type', [
  SceneHotspotSchema,
  ChatLogSchema,
  ReceiptSchema,
  CallLogSchema,
]);

export const CaseSchema = z.object({
  id: z.string(),
  title: z.string(),
  hook: z.string(),
  evidences: z.array(EvidenceSchema).min(1),
  lock: z.object({
    prompt: z.string(),
    answer: z.string(),
    hints: z.array(z.string()),
    unlockTitle: z.string(),
    unlockText: z.string(),
    ctaLabel: z.string(),
    ctaUrl: z.string(),
  }),
});

export type Hotspot = z.infer<typeof HotspotSchema>;
export type EvidenceItem = z.infer<typeof EvidenceSchema>;
export type CaseData = z.infer<typeof CaseSchema>;