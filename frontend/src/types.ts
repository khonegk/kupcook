export interface User {
  id: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  cover_url: string;
  social_instagram: string;
  social_youtube: string;
  social_tiktok: string;
  social_telegram: string;
}
export interface Recipe {
  image_ratio?: number;
  image_zoom?: number;
  image_x?: number;
  image_y?: number;
  frame_style?: FrameStyle;
  id: string;
  user_id: string;
  category: string;
  title_ru: string;
  ingredients_ru: string;
  instructions_ru: string;
  title_en: string;
  ingredients_en: string;
  instructions_en: string;
  image_url: string;
  is_public: boolean | number;
  created_at: string;
  updated_at: string;
}
export type Lang = 'ru' | 'en';
export type FrameStyle = 'scallop' | 'double' | 'stripe' | 'corner' | 'plain';
