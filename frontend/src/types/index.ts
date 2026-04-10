export interface TagData {
  value: string;
  confidence: number;
  confidence_label: 'high' | 'medium' | 'low';
  source: string;
}

export interface Garment {
  id: string;
  style_number: string;
  series_code: string;
  season: string;
  collection_name?: string;
  description?: string;
  fabric_composition?: string;
  design_team_city: string;
  is_co_ord_set: boolean;
  linked_piece_ids: string[];
  review_status: string;
  status: string;
  image_path?: string;
  image_url?: string;
  created_at: string;
  updated_at: string;
  tags: TagData[];
  // Flattened tag values for convenience
  garment_type?: string;
  garment_subtype?: string;
  sleeve_type?: string;
  neckline?: string;
  closure_type?: string;
  print_pattern?: string;
  embellishment?: string;
  silhouette_fit?: string;
  length?: string;
  hem_style?: string;
  color_family?: string;
  fabric_visual_texture?: string;
  design_dna?: string;
  occasion_signal?: string;
}

export interface SimilarGarment {
  garment_id: string;
  style_number: string;
  series_code: string;
  season: string;
  description?: string;
  image_url?: string;
  similarity_score: number;
  top_tags: Record<string, string>;
  is_possible_duplicate: boolean;
}

export interface ReviewQueueItem {
  id: string;
  garment_id: string;
  style_number?: string;
  image_url?: string;
  field_name: string;
  ai_value: string;
  ai_confidence: number;
  human_value?: string;
  status: 'pending' | 'approved' | 'corrected';
  created_at: string;
  reviewed_at?: string;
}

export interface ReviewStats {
  pending: number;
  approved: number;
  corrected: number;
  total: number;
}

export interface UploadResult {
  garment_id: string;
  style_number: string;
  auto_saved: Record<string, string>;
  needs_review: Record<string, string>;
  rejected: Record<string, string>;
  tagging_notes: string[];
  possible_duplicates: SimilarGarment[];
  similar: SimilarGarment[];
}

export interface SearchResult {
  garment_id: string;
  style_number: string;
  series_code: string;
  season: string;
  description?: string;
  image_url?: string;
  similarity_score: number;
  top_tags: Record<string, string>;
  design_dna?: string;
  color_family?: string;
  garment_type?: string;
  print_pattern?: string;
}

export interface Stats {
  total_garments: number;
  by_garment_type: Record<string, number>;
  by_design_dna: Record<string, number>;
  by_series: Record<string, number>;
  pending_review_items: number;
  ai_auto_tagged: number;
  human_verified: number;
}

export interface Taxonomy {
  garment_type: string[];
  garment_subtype: string[];
  sleeve_type: string[];
  neckline: string[];
  closure_type: string[];
  print_pattern: string[];
  embellishment: string[];
  silhouette_fit: string[];
  length: string[];
  hem_style: string[];
  color_family: string[];
  fabric_visual_texture: string[];
  design_dna: string[];
  season: string[];
  design_team_city: string[];
  occasion_signal: string[];
  status: string[];
}
