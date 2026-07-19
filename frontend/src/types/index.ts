/** 类型定义 */
export interface UserInfo {
  id: number;
  username: string;
  role: string;
  is_active: boolean;
  nickname?: string;
  avatar_url?: string;
  bio?: string;
}

export interface ConversationItem {
  id: number;
  title: string;
  notes?: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export interface SourceItem {
  doc_name: string;
  content: string;
  score: number;
}

export interface MessageItem {
  id: number;
  conversation_id: number;
  role: 'user' | 'assistant';
  content: string;
  sources?: SourceItem[] | null;
  feedback: number;
  created_at: string;
}

export interface Pagination {
  page: number;
  page_size: number;
  total: number;
}

export interface ConversationPage {
  items: ConversationItem[];
  pagination: Pagination;
}

export interface MessagePage {
  items: MessageItem[];
  pagination: Pagination;
}

export interface DocumentItem {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  chunk_count: number;
  status: string;
  created_at: string;
}

export interface DocumentPage {
  items: DocumentItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface KBStats {
  total_documents: number;
  total_chunks: number;
  ready_count: number;
  processing_count: number;
  failed_count: number;
  total_size: number;
}

export interface SSEEvent {
  type: 'sources' | 'token' | 'done' | 'error';
  sources?: SourceItem[];
  content?: string;
  full_content?: string;
  message?: string;
}
