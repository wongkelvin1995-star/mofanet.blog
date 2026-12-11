import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** 知识百科文章：src/content/guides/*.md */
const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    /** 列表页与侧栏使用的短标题 */
    short: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    /** 排序权重，数字越小越靠前 */
    order: z.number().default(99),
    topic: z.enum(['入门', '线路与协议', '客户端', '套餐与购买', '测速与排障']),
    faqs: z.array(z.object({ q: z.string(), a: z.string() })).default([]),
  }),
});

export const collections = { guides };
