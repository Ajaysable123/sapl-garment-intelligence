import axios from 'axios';
import type { ReviewStats, Stats, Taxonomy } from '../types';

const BASE = 'http://localhost:8000/api';
const api = axios.create({ baseURL: BASE });

export function imageUrl(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `http://localhost:8000/images/${path}`;
}

// Backend response shapes
export interface GarmentDict {
  id: string;
  style_number: string;
  series_code: string;
  season: string;
  collection_name?: string;
  description?: string;
  image_path?: string;
  fabric_composition?: string;
  design_team_city: string;
  is_co_ord_set: boolean;
  review_status: string;
  status: string;
  top_tags: Record<string, string>;
  created_at?: string;
}

export interface ReviewItem {
  id: string;
  garment_id: string;
  style_number?: string;
  image_path?: string;
  field_name: string;
  ai_value: string;
  ai_confidence: number;
  human_value?: string;
  status: 'pending' | 'approved' | 'corrected';
}

export interface NLResult {
  garment: GarmentDict;
  similarity_score: number;
  match_reason: string;
}

export interface SimilarItem {
  garment_id: string;
  style_number: string;
  series_code: string;
  season: string;
  description?: string;
  image_path?: string;
  similarity_score: number;
  top_tags: Record<string, string>;
  is_possible_duplicate: boolean;
}

// Garments
export async function listGarments(params?: Record<string, string>): Promise<GarmentDict[]> {
  const res = await api.get('/garments', { params: { ...params, limit: 100 } });
  return res.data?.data ?? res.data;
}

export async function getGarment(id: string): Promise<GarmentDict> {
  const res = await api.get(`/garments/${id}`);
  return res.data;
}

export async function getSimilar(id: string): Promise<{ similar: SimilarItem[]; possible_duplicates: SimilarItem[] }> {
  const res = await api.get(`/garments/${id}/similar`);
  return res.data;
}

export async function uploadGarment(formData: FormData): Promise<{
  garment_id: string;
  style_number: string;
  tags: { auto_saved: Record<string, { value: string; confidence: number }>; needs_review: Record<string, { value: string; confidence: number }>; rejected: Record<string, { value: string; confidence: number }> };
  tagging_notes: string[];
  possible_duplicates: SimilarItem[];
  similar: SimilarItem[];
}> {
  const res = await api.post('/garments/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

// Search
export async function nlSearch(query: string): Promise<NLResult[]> {
  const res = await api.post('/search/nl', { query, limit: 12 });
  return res.data?.results ?? [];
}

export async function filterSearch(params: Record<string, string>): Promise<GarmentDict[]> {
  const res = await api.get('/search/filter', { params });
  return res.data?.data ?? res.data;
}

// Review
export async function getReviewQueue(): Promise<ReviewItem[]> {
  const res = await api.get('/review/queue');
  return res.data?.data ?? res.data;
}

export async function approveReviewItem(itemId: string): Promise<void> {
  await api.put(`/review/${itemId}/approve`);
}

export async function correctReviewItem(itemId: string, humanValue: string): Promise<void> {
  await api.put(`/review/${itemId}/correct`, { human_value: humanValue });
}

export async function getReviewStats(): Promise<ReviewStats> {
  const res = await api.get('/review/stats');
  return res.data;
}

// Meta
export async function getStats(): Promise<Stats> {
  const res = await api.get('/stats');
  return res.data;
}

export async function getTaxonomy(): Promise<Taxonomy> {
  const res = await api.get('/taxonomy');
  return res.data;
}
