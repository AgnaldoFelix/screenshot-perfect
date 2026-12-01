export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      characters: {
        Row: {
          created_at: string
          description: string
          id: string
          is_public: boolean
          main_photo: string | null
          name: string
          nickname: string
          owner_id: string
          powers: string
          role: string
          traits: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string
          id?: string
          is_public?: boolean
          main_photo?: string | null
          name: string
          nickname?: string
          owner_id: string
          powers?: string
          role?: string
          traits?: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          is_public?: boolean
          main_photo?: string | null
          name?: string
          nickname?: string
          owner_id?: string
          powers?: string
          role?: string
          traits?: string
        }
        Relationships: []
      }
      episodes: {
        Row: {
          created_at: string
          id: string
          number: number
          owner_id: string
          release_at: string | null
          saga_id: string
          script: NonNullable<Json>
          status: string
          summary: string
          title: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          number: number
          owner_id: string
          release_at?: string | null
          saga_id: string
          script: NonNullable<Json>
          status?: string
          summary: string
          title: string
        }
        Update: {
          created_at?: string
          id?: string
          number?: number
          owner_id?: string
          release_at?: string | null
          saga_id?: string
          script?: NonNullable<Json>
          status?: string
          summary?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "episodes_saga_id_fkey"
            columns: ["saga_id"]
            isOneToOne: false
            referencedRelation: "sagas"
            referencedColumns: ["id"]
          },
        ]
      }
      generation_jobs: {
        Row: {
          created_at: string
          episode_number: number
          finished_at: string | null
          id: string
          message: string
          owner_id: string
          saga_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          episode_number: number
          finished_at?: string | null
          id?: string
          message?: string
          owner_id: string
          saga_id: string
          status?: string
        }
        Update: {
          created_at?: string
          episode_number?: number
          finished_at?: string | null
          id?: string
          message?: string
          owner_id?: string
          saga_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "generation_jobs_saga_id_fkey"
            columns: ["saga_id"]
            isOneToOne: false
            referencedRelation: "sagas"
            referencedColumns: ["id"]
          },
        ]
      }
      panels: {
        Row: {
          content: NonNullable<Json>
          episode_id: string
          id: string
          image_path: string
          number: number
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          content: NonNullable<Json>
          episode_id: string
          id?: string
          image_path: string
          number: number
          owner_id: string
        }
        Update: {
          content?: NonNullable<Json>
          episode_id?: string
          id?: string
          image_path?: string
          number?: number
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "panels_episode_id_fkey"
            columns: ["episode_id"]
            isOneToOne: false
            referencedRelation: "episodes"
            referencedColumns: ["id"]
          },
        ]
      }
      photos: {
        Row: {
          character_id: string
          created_at: string
          id: string
          owner_id: string
          path: string
        }
        ComputedFields: never
        Insert: {
          character_id: string
          created_at?: string
          id?: string
          owner_id: string
          path: string
        }
        Update: {
          character_id?: string
          created_at?: string
          id?: string
          owner_id?: string
          path?: string
        }
        Relationships: [
          {
            foreignKeyName: "photos_character_id_fkey"
            columns: ["character_id"]
            isOneToOne: false
            referencedRelation: "characters"
            referencedColumns: ["id"]
          },
        ]
      }
      sagas: {
        Row: {
          bible: NonNullable<Json>
          character_ids: string[]
          created_at: string
          generation_mode: string
          id: string
          is_public: boolean
          lease_token: string | null
          lease_until: string | null
          next_due: string
          owner_id: string
          pause_reason: string | null
          premise: string
          prepared_season: boolean
          status: string
          title: string
          tone: string
          visual_style: string
        }
        ComputedFields: never
        Insert: {
          bible: NonNullable<Json>
          character_ids?: string[]
          created_at?: string
          generation_mode?: string
          id?: string
          is_public?: boolean
          lease_token?: string | null
          lease_until?: string | null
          next_due?: string
          owner_id: string
          pause_reason?: string | null
          premise: string
          prepared_season?: boolean
          status?: string
          title: string
          tone?: string
          visual_style?: string
        }
        Update: {
          bible?: NonNullable<Json>
          character_ids?: string[]
          created_at?: string
          generation_mode?: string
          id?: string
          is_public?: boolean
          lease_token?: string | null
          lease_until?: string | null
          next_due?: string
          owner_id?: string
          pause_reason?: string | null
          premise?: string
          prepared_season?: boolean
          status?: string
          title?: string
          tone?: string
          visual_style?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_saga: {
        Args: { p_id: string; p_manual?: boolean; p_owner: string }
        Returns: Json
      }
      finish_saga_episode: {
        Args: {
          p_id: string
          p_number: number
          p_owner: string
          p_panels: Json
          p_script: Json
          p_summary: string
          p_title: string
          p_token: string
        }
        Returns: string
      }
      publish_daily_comics: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
